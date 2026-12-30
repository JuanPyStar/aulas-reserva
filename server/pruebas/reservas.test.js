import request from "supertest";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import app from "../src/app.js";
import prisma from "../src/datos/prisma.js";
import { hayBase, limpiarBase, sesionDe } from "./ayudante.js";

describe.skipIf(!hayBase)("reservas", () => {
  let agente, usuario, cookie, aula;
  beforeEach(async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    await limpiarBase();
    await prisma.aulas.deleteMany();
    aula = await prisma.aulas.create({ data: { nombre: "A103", capacidad: 30, ubicacion: "Bloque A" } });
    ({ agente, usuario, cookie } = await sesionDe("estudiante"));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const pedir = (cambios, quien = agente) =>
    quien.post("/api/reservas").send({
      aula_id: aula.id, fecha: "2099-03-01", franja: "F08_10", personas: 30, motivo: "Clase", ...cambios,
    });

  test("queda pendiente y a nombre de quien tiene la sesión", async () => {
    const otro = await prisma.usuarios.create({ data: { correo: "otro@fesc.edu.co", nombre: "Otro" } });
    const res = await pedir({ usuario_id: otro.id, estado: "aprobada", decidida_por: otro.id });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ aula_id: aula.id, fecha: "2099-03-01", franja: "F08_10", estado: "pendiente" });
    expect(await prisma.reservas.findFirst()).toMatchObject({
      usuario_id: usuario.id, estado: "pendiente", decidida_por: null, fecha: new Date("2099-03-01"),
    });
  });

  test("mis reservas: solo las propias, por fecha y franja, con su estado", async () => {
    const { agente: docente } = await sesionDe("docente");
    await pedir({ fecha: "2099-03-02", franja: "F06_08" });
    await pedir({ fecha: "2099-03-01", franja: "F20_22" });
    await pedir({ fecha: "2099-03-01", franja: "F08_10" });
    await pedir({ fecha: "2099-03-05" }, docente);
    await prisma.reservas.updateMany({ where: { franja: "F20_22" }, data: { estado: "aprobada" } });

    const { body } = await agente.get("/api/reservas/mias");
    expect(body.map((r) => [r.aula.nombre, r.fecha, r.franja, r.estado])).toEqual([
      ["A103", "2099-03-01", "F08_10", "pendiente"],
      ["A103", "2099-03-01", "F20_22", "aprobada"],
      ["A103", "2099-03-02", "F06_08", "pendiente"],
    ]);
    expect((await docente.get("/api/reservas/mias")).body.map((r) => r.fecha)).toEqual(["2099-03-05"]);
  });

  test("RN-02: un aula ocupada da 409, y otra franja no", async () => {
    expect((await pedir()).status).toBe(201);
    expect((await pedir()).status).toBe(409);
    expect((await pedir({ franja: "F10_12" })).status).toBe(201);
  });

  test.each(["rechazada", "cancelada"])("RN-02: una reserva %s no ocupa la franja", async (estado) => {
    await pedir();
    await prisma.reservas.updateMany({ data: { estado } });
    expect((await pedir()).status).toBe(201);
  });

  test("RN-02: dos solicitudes simultáneas, una sola queda", async () => {
    const { agente: docente } = await sesionDe("docente");
    const respuestas = await Promise.all([pedir(), pedir({}, docente)]);
    expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await prisma.reservas.count()).toBe(1);
  });

  test("RN-03: posterior a hoy con la hora de Colombia, aunque en UTC ya sea mañana", async () => {
    // 28 de febrero a las 22:00 en Colombia: en UTC ya es 1 de marzo.
    const ahora = new Date("2099-03-01T03:00:00Z");
    await prisma.sesiones.updateMany({ data: { expire: new Date("2099-12-31") } });
    vi.useFakeTimers({ now: ahora, toFake: ["Date"] });
    // Con la cookie puesta a mano: el agente la descartaría por vencida.
    const quien = { post: (ruta) => request(app).post(ruta).set("Cookie", cookie) };
    expect((await pedir({ fecha: "2099-02-28" }, quien)).status).toBe(400);
    expect((await pedir({ fecha: "2099-03-01" }, quien)).status).toBe(201);
  });

  test("RN-07: un aula desactivada da 400", async () => {
    await prisma.aulas.update({ where: { id: aula.id }, data: { activa: false } });
    const res = await pedir();
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/desactivada/);
  });

  test.each([
    { personas: 31 }, { personas: 0 }, { personas: 2.5 }, { personas: "5" }, { personas: undefined },
    { fecha: "2020-01-01" }, { fecha: "2099-02-30" }, { fecha: undefined },
    { franja: "F12_14" }, { franja: undefined }, { motivo: "   " }, { motivo: undefined }, { motivo: "a".repeat(201) },
    { aula_id: 999999 }, { aula_id: undefined },
  ])("datos no válidos dan 400 y no guardan nada: %o", async (cambios) => {
    expect((await pedir(cambios)).status).toBe(400);
    expect(await prisma.reservas.count()).toBe(0);
  });
});
