import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import prisma from "../src/datos/prisma.js";
import { hoyEnColombia } from "../src/servicios/fechas.js";
import { hayBase, limpiarBase, sesionDe } from "./ayudante.js";

describe.skipIf(!hayBase)("HU-15: bloqueos por mantenimiento", () => {
  let admin, estudiante, aula;
  beforeEach(async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    await limpiarBase();
    await prisma.aulas.deleteMany();
    aula = await prisma.aulas.create({ data: { nombre: "A103", capacidad: 30, ubicacion: "Bloque A" } });
    ({ agente: admin } = await sesionDe("administrador"));
    ({ agente: estudiante } = await sesionDe("estudiante"));
  });
  afterEach(() => vi.restoreAllMocks());

  const bloquear = (cambios) =>
    admin.post("/api/bloqueos").send({ aula_id: aula.id, desde: "2099-03-02", hasta: "2099-03-04", motivo: "Pintura", ...cambios });
  const pedir = (cambios) =>
    estudiante.post("/api/reservas").send({
      aula_id: aula.id, fecha: "2099-03-02", franja: "F08_10", personas: 5, motivo: "Clase", ...cambios,
    });

  test("impide reservar en el rango, con los dos extremos, y no fuera de él", async () => {
    expect((await bloquear()).status).toBe(201);
    for (const fecha of ["2099-03-02", "2099-03-03", "2099-03-04"]) {
      const res = await pedir({ fecha });
      expect([fecha, res.status]).toEqual([fecha, 409]);
      expect(res.body.error).toMatch(/mantenimiento/);
    }
    expect((await pedir({ fecha: "2099-03-01" })).status).toBe(201);
    expect((await pedir({ fecha: "2099-03-05" })).status).toBe(201);
    const otra = await prisma.aulas.create({ data: { nombre: "B201", capacidad: 30, ubicacion: "Bloque B" } });
    expect((await pedir({ aula_id: otra.id })).status).toBe(201);
  });

  test("informa las reservas activas afectadas y no las cambia", async () => {
    await pedir({ fecha: "2099-03-04" });
    await pedir({ fecha: "2099-03-02" });
    await prisma.reservas.updateMany({ where: { fecha: new Date("2099-03-02") }, data: { estado: "aprobada" } });
    await pedir({ fecha: "2099-03-03" });
    await prisma.reservas.updateMany({ where: { fecha: new Date("2099-03-03") }, data: { estado: "cancelada" } });
    await pedir({ fecha: "2099-03-05" });

    const { body } = await bloquear();
    expect(body).toMatchObject({ desde: "2099-03-02", hasta: "2099-03-04", motivo: "Pintura", aula: { nombre: "A103" } });
    expect(body.afectadas.map((r) => [r.fecha, r.estado, r.usuario.correo])).toEqual([
      ["2099-03-02", "aprobada", "estudiante@fesc.edu.co"], ["2099-03-04", "pendiente", "estudiante@fesc.edu.co"],
    ]);
    expect(await prisma.reservas.count({ where: { estado: "aprobada" } })).toBe(1);
    expect((await bloquear({ desde: "2099-04-01", hasta: "2099-04-01" })).body.afectadas).toEqual([]);
  });

  test("cancelar las afectadas: solo las del bloqueo, con responsable y motivo", async () => {
    const { body: dentro } = await pedir();
    const { body: decidida } = await pedir({ fecha: "2099-03-04" });
    await admin.patch(`/api/reservas/${decidida.id}/decision`).send({ estado: "aprobada" });
    const { body: fuera } = await pedir({ fecha: "2099-03-05" });
    const { body: bloqueo } = await bloquear();
    const ruta = `/api/bloqueos/${bloqueo.id}/cancelar-reservas`;
    const afectadas = async () => (await admin.get("/api/bloqueos")).body[0].afectadas.map((r) => r.id);
    expect(await afectadas()).toEqual([dentro.id, decidida.id]);

    expect((await admin.patch(ruta)).body).toEqual({ canceladas: 2 });
    expect((await admin.patch(ruta)).body).toEqual({ canceladas: 0 });
    expect(await afectadas()).toEqual([]);

    const mias = (await estudiante.get("/api/reservas/mias")).body.map((r) => [r.id, r.estado, r.motivo_cancelacion]);
    expect(mias).toEqual([
      [dentro.id, "cancelada", "Mantenimiento: Pintura"],
      [decidida.id, "cancelada", "Mantenimiento: Pintura"],
      [fuera.id, "pendiente", null],
    ]);
    const { body: cambios } = await admin.get(`/api/reservas/${decidida.id}/historial`);
    expect(cambios.map((c) => [c.estado, c.usuario.nombre, c.motivo])).toEqual([
      ["pendiente", "estudiante", null], ["aprobada", "administrador", null], ["cancelada", "administrador", "Mantenimiento: Pintura"],
    ]);
    // La decisión se conserva para la tasa de aprobación (HU-19).
    expect((await prisma.reservas.findUnique({ where: { id: decidida.id } })).decidida_en).not.toBeNull();
    expect((await admin.patch("/api/bloqueos/999999/cancelar-reservas")).status).toBe(404);
  });

  test("una pendiente dentro del bloqueo no se aprueba, pero se puede rechazar", async () => {
    const { body } = await pedir();
    await bloquear();
    const decidir = (estado) => admin.patch(`/api/reservas/${body.id}/decision`).send({ estado });
    const res = await decidir("aprobada");
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/mantenimiento/);
    expect((await prisma.reservas.findFirst()).estado).toBe("pendiente");
    expect((await decidir("rechazada")).status).toBe(200);
  });

  test("no cancela las de días que ya pasaron", async () => {
    const { body: reserva } = await pedir();
    const { body: bloqueo } = await bloquear();
    const ayer = new Date(Date.parse(hoyEnColombia()) - 86400000);
    await prisma.reservas.update({ where: { id: reserva.id }, data: { fecha: ayer } });
    await prisma.bloqueos.update({ where: { id: bloqueo.id }, data: { desde: ayer } });
    expect((await admin.get("/api/bloqueos")).body[0].afectadas).toEqual([]);
    expect((await admin.patch(`/api/bloqueos/${bloqueo.id}/cancelar-reservas`)).body).toEqual({ canceladas: 0 });
    expect((await prisma.reservas.findFirst()).estado).toBe("pendiente");
  });

  test("las franjas del día bloqueado salen bloqueadas", async () => {
    await bloquear();
    const franjas = async (fecha) => (await estudiante.get(`/api/aulas/${aula.id}/franjas?fecha=${fecha}`)).body;
    expect(new Set((await franjas("2099-03-03")).map((f) => f.estado))).toEqual(new Set(["bloqueada"]));
    expect(new Set((await franjas("2099-03-05")).map((f) => f.estado))).toEqual(new Set(["libre"]));
  });

  test("el listado de aulas dice cuándo no está disponible y por qué", async () => {
    await prisma.aulas.create({ data: { nombre: "B201", capacidad: 30, ubicacion: "Bloque B" } });
    await bloquear();
    const { body: pasado } = await bloquear();
    await prisma.bloqueos.update({ where: { id: pasado.id }, data: { desde: new Date("2020-01-01"), hasta: new Date("2020-01-02") } });
    const { body } = await estudiante.get("/api/aulas");
    expect(body.map((a) => [a.nombre, a.bloqueos])).toEqual([
      ["A103", [{ desde: "2099-03-02", hasta: "2099-03-04", motivo: "Pintura" }]], ["B201", []],
    ]);
  });

  test("al quitarlo se puede reservar otra vez", async () => {
    const { body } = await bloquear();
    expect((await admin.delete(`/api/bloqueos/${body.id}`)).status).toBe(204);
    expect((await pedir()).status).toBe(201);
    expect((await admin.delete(`/api/bloqueos/${body.id}`)).status).toBe(404);
  });

  test("la lista muestra los que no han terminado, por fecha", async () => {
    const { body: segundo } = await bloquear({ desde: "2099-05-01", hasta: "2099-05-01" });
    const { body: primero } = await bloquear();
    const { body: pasado } = await bloquear();
    await prisma.bloqueos.update({ where: { id: pasado.id }, data: { desde: new Date("2020-01-01"), hasta: new Date("2020-01-02") } });
    expect((await admin.get("/api/bloqueos")).body.map((b) => b.id)).toEqual([primero.id, segundo.id]);
  });

  test("una reserva y un bloqueo simultáneos: o se rechaza la reserva o el bloqueo la informa", async () => {
    for (let dia = 10; dia < 20; dia++) {
      const fecha = `2099-06-${dia}`;
      const [reserva, bloqueo] = await Promise.all([pedir({ fecha }), bloquear({ desde: fecha, hasta: fecha })]);
      expect(bloqueo.status).toBe(201);
      expect([fecha, reserva.status, bloqueo.body.afectadas.length]).toEqual(
        reserva.status === 201 ? [fecha, 201, 1] : [fecha, 409, 0],
      );
    }
  });

  test.each([
    { aula_id: 999999 }, { aula_id: "1" }, { desde: undefined }, { hasta: "2099-02-30" },
    { desde: "2099-03-05" }, { desde: "2020-01-01" }, { motivo: "  " }, { motivo: "a".repeat(201) },
  ])("datos no válidos dan 400 y no guardan nada: %o", async (cambios) => {
    expect((await bloquear(cambios)).status).toBe(400);
    expect(await prisma.bloqueos.count()).toBe(0);
  });

  test("puede empezar hoy", async () => {
    expect((await bloquear({ desde: hoyEnColombia() })).status).toBe(201);
  });
});
