import request from "supertest";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import app from "../src/app.js";
import prisma from "../src/datos/prisma.js";
import { hoyEnColombia } from "../src/servicios/fechas.js";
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

  test("pendientes: las de todos, por fecha, con aula, solicitante y motivo", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const ruta = "/api/reservas?estado=pendiente";
    expect((await administrador.get(ruta)).body).toEqual([]);

    await pedir({ fecha: "2099-03-02", motivo: "Clase de refuerzo" });
    await pedir({ fecha: "2099-03-01", motivo: "Reunión" }, administrador);
    const { body: decidida } = await pedir({ fecha: "2099-03-03" });
    await prisma.reservas.update({ where: { id: decidida.id }, data: { estado: "aprobada" } });

    const { body } = await administrador.get(ruta);
    expect(body.map((r) => [r.fecha, r.aula.nombre, r.usuario, r.motivo])).toEqual([
      ["2099-03-01", "A103", { nombre: "administrador", correo: "administrador@fesc.edu.co" }, "Reunión"],
      ["2099-03-02", "A103", { nombre: "estudiante", correo: "estudiante@fesc.edu.co" }, "Clase de refuerzo"],
    ]);
    for (const consulta of ["", "?estado=otro", "?estado=pendiente&estado=aprobada"]) {
      expect((await administrador.get(`/api/reservas${consulta}`)).status).toBe(400);
    }
  });

  const decidir = (quien, id, estado) => quien.patch(`/api/reservas/${id}/decision`).send({ estado });

  test.each(["aprobada", "rechazada"])("RN-05: %s guarda quién y cuándo, y el solicitante lo ve", async (estado) => {
    const { agente: administrador, usuario: admin } = await sesionDe("administrador");
    const { body } = await pedir();
    const antes = Date.now();
    expect((await decidir(administrador, body.id, estado)).status).toBe(200);

    const guardada = await prisma.reservas.findFirst();
    expect(guardada).toMatchObject({ estado, decidida_por: admin.id, usuario_id: usuario.id });
    expect(guardada.decidida_en.getTime()).toBeGreaterThanOrEqual(antes);
    expect(guardada.decidida_en.getTime()).toBeLessThanOrEqual(Date.now());
    expect((await agente.get("/api/reservas/mias")).body[0].estado).toBe(estado);
  });

  test("novedades: cada quien ve las suyas hasta que marca la lista como vista", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const contar = async (quien) => (await quien.get("/api/reservas/novedades")).body;
    const nuevas = async (quien, ruta) => (await quien.get(ruta)).body.filter((r) => r.nueva).map((r) => r.id);
    const marcar = (quien, lista) => quien.patch("/api/reservas/novedades").send({ lista });
    const PENDIENTES = "/api/reservas?estado=pendiente";

    const { body: reserva } = await pedir();
    const { body: cancelada } = await pedir({ franja: "F10_12" });
    await agente.patch(`/api/reservas/${cancelada.id}/cancelar`);
    // Lo que hace uno mismo no es novedad; quien no es administrador no cuenta las pendientes.
    expect(await contar(agente)).toEqual({ mias: 0, pendientes: 0 });
    expect(await contar(administrador)).toEqual({ mias: 0, pendientes: 1 });
    expect(await nuevas(administrador, PENDIENTES)).toEqual([reserva.id]);
    expect((await marcar(administrador, "pendientes")).body).toEqual({ mias: 0, pendientes: 0 });
    expect(await nuevas(administrador, PENDIENTES)).toEqual([]);

    await decidir(administrador, reserva.id, "aprobada");
    expect(await contar(agente)).toEqual({ mias: 1, pendientes: 0 });
    expect(await nuevas(agente, "/api/reservas/mias")).toEqual([reserva.id]);
    expect((await marcar(agente, "mias")).body).toEqual({ mias: 0, pendientes: 0 });
    expect(await nuevas(agente, "/api/reservas/mias")).toEqual([]);
    expect((await marcar(agente, "otra")).status).toBe(400);
  });

  test.each(["aprobada", "rechazada", "cancelada"])("RN-05: una reserva %s ya no se decide", async (estado) => {
    const { agente: administrador } = await sesionDe("administrador");
    const { body } = await pedir();
    await prisma.reservas.updateMany({ data: { estado } });
    for (const decision of ["aprobada", "rechazada"]) {
      expect((await decidir(administrador, body.id, decision)).status).toBe(409);
    }
    expect(await prisma.reservas.findFirst()).toMatchObject({ estado, decidida_por: null, decidida_en: null });
  });

  test("RN-05: de dos decisiones simultáneas vale una sola", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const { body } = await pedir();
    const respuestas = await Promise.all([
      decidir(administrador, body.id, "aprobada"), decidir(administrador, body.id, "rechazada"),
    ]);
    expect(respuestas.map((r) => r.status).sort()).toEqual([200, 409]);
    const valida = respuestas.find((r) => r.status === 200);
    expect((await prisma.reservas.findFirst()).estado).toBe(valida.body.estado);
  });

  test("RN-05: una de un día que ya pasó no se aprueba, pero se puede rechazar; la de hoy sí se aprueba", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const hoy = new Date(hoyEnColombia());
    const { body: pasada } = await pedir();
    await prisma.reservas.update({ where: { id: pasada.id }, data: { fecha: new Date(hoy.getTime() - 86400000) } });
    const res = await decidir(administrador, pasada.id, "aprobada");
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch("ya pasó");
    expect((await decidir(administrador, pasada.id, "rechazada")).status).toBe(200);

    const { body: deHoy } = await pedir();
    await prisma.reservas.update({ where: { id: deHoy.id }, data: { fecha: hoy } });
    expect((await decidir(administrador, deHoy.id, "aprobada")).status).toBe(200);
  });

  test("RN-07: la de un aula desactivada no se aprueba y sigue pendiente, pero se puede rechazar", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const { body } = await pedir();
    await prisma.aulas.update({ where: { id: aula.id }, data: { activa: false } });
    const res = await decidir(administrador, body.id, "aprobada");
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/desactivada/);
    expect(await prisma.reservas.findFirst()).toMatchObject({ estado: "pendiente", decidida_por: null });
    expect(await prisma.cambios_reserva.count()).toBe(1);
    expect((await decidir(administrador, body.id, "rechazada")).status).toBe(200);
  });

  test("RN-04 y RN-07: la solicitud espera a un cambio del aula y usa los datos nuevos", async () => {
    for (const cambio of [{ capacidad: 10 }, { activa: false }]) {
      let respuesta;
      await prisma.$transaction(async (tx) => {
        await tx.aulas.update({ where: { id: aula.id }, data: cambio });
        respuesta = pedir().then((res) => res);
        await new Promise((listo) => setTimeout(listo, 300));
      });
      expect((await respuesta).status).toBe(400);
    }
    expect(await prisma.reservas.count()).toBe(0);
  });

  const conPendientes = (cantidad, fecha) => prisma.reservas.createMany({
    data: Array.from({ length: cantidad }, (_, i) => ({
      usuario_id: usuario.id, aula_id: aula.id, fecha: new Date(Date.parse(fecha) + i * 86400000), franja: "F06_08", personas: 1, motivo: "Clase",
    })),
  });

  test("máximo 20 pendientes por persona: no cuentan las vencidas, y al cancelar una se puede pedir otra", async () => {
    await conPendientes(3, "2020-01-01");
    await conPendientes(19, "2099-01-01");
    const { status, body } = await pedir();
    expect(status).toBe(201);
    const res = await pedir({ franja: "F10_12" });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/20 reservas pendientes/);
    const { agente: docente } = await sesionDe("docente");
    expect((await pedir({ franja: "F10_12" }, docente)).status).toBe(201);
    await agente.patch(`/api/reservas/${body.id}/cancelar`);
    expect((await pedir()).status).toBe(201);
  });

  test("máximo 20 pendientes: con 19, de dos solicitudes simultáneas entra una", async () => {
    await conPendientes(19, "2099-01-01");
    const respuestas = await Promise.all([pedir(), pedir({ franja: "F10_12" })]);
    expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  test("un motivo con el carácter nulo da 400", async () => {
    expect((await pedir({ motivo: "Cla\0se" })).status).toBe(400);
    expect(await prisma.reservas.count()).toBe(0);
  });

  test("RN-05: solo decide un administrador, y solo aprobada o rechazada", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const { body } = await pedir();
    expect((await decidir(agente, body.id, "aprobada")).status).toBe(403);
    for (const estado of ["pendiente", "cancelada", "otro", undefined]) {
      expect((await decidir(administrador, body.id, estado)).status).toBe(400);
    }
    expect((await decidir(administrador, 999999, "aprobada")).status).toBe(404);
    expect((await prisma.reservas.findFirst()).estado).toBe("pendiente");
  });

  const cancelar = (id, quien = agente) => quien.patch(`/api/reservas/${id}/cancelar`);

  test("RN-06: al cancelar, la franja se puede volver a reservar", async () => {
    const { body } = await pedir();
    const res = await cancelar(body.id);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...body, estado: "cancelada" });
    expect((await pedir()).status).toBe(201);
  });

  test("RN-06: cancelar una aprobada conserva quién la decidió y cuándo", async () => {
    const { body } = await pedir();
    const decision = { decidida_por: usuario.id, decidida_en: new Date("2026-12-01T15:00:00Z") };
    await prisma.reservas.update({ where: { id: body.id }, data: { estado: "aprobada", ...decision } });
    expect((await cancelar(body.id)).status).toBe(200);
    expect(await prisma.reservas.findFirst()).toMatchObject({ estado: "cancelada", ...decision });
  });

  test.each(["rechazada", "cancelada"])("RN-06: una reserva %s no se puede cancelar", async (estado) => {
    const { body } = await pedir();
    await prisma.reservas.updateMany({ data: { estado } });
    expect((await cancelar(body.id)).status).toBe(409);
    expect((await prisma.reservas.findFirst()).estado).toBe(estado);
  });

  test("RN-06: el mismo día se puede; si la fecha ya pasó, no", async () => {
    const { body } = await pedir();
    const hoy = new Date(hoyEnColombia());
    await prisma.reservas.updateMany({ data: { fecha: new Date(hoy.getTime() - 86400000) } });
    expect((await cancelar(body.id)).status).toBe(409);
    await prisma.reservas.updateMany({ data: { fecha: hoy } });
    expect((await cancelar(body.id)).status).toBe(200);
  });

  test("RN-06: solo la cancela quien la solicitó, ni siquiera un administrador", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const { body } = await pedir();
    expect((await cancelar(body.id, administrador)).status).toBe(404);
    expect((await cancelar(999999)).status).toBe(404);
    expect((await prisma.reservas.findFirst()).estado).toBe("pendiente");
  });

  const historial = async (quien, id) =>
    (await quien.get(`/api/reservas/${id}/historial`)).body.map((c) => [c.estado, c.usuario.nombre]);

  test("HU-16: cada cambio queda con fecha y responsable, en orden", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const antes = Date.now();
    const { body } = await pedir();
    await decidir(administrador, body.id, "aprobada");
    await cancelar(body.id);

    const { body: cambios } = await administrador.get(`/api/reservas/${body.id}/historial`);
    expect(cambios.map((c) => [c.estado, c.usuario])).toEqual([
      ["pendiente", { nombre: "estudiante" }], ["aprobada", { nombre: "administrador" }], ["cancelada", { nombre: "estudiante" }],
    ]);
    const fechas = cambios.map((c) => Date.parse(c.creado_en));
    expect(fechas).toEqual(fechas.toSorted((a, b) => a - b));
    expect(fechas[0]).toBeGreaterThanOrEqual(antes);
    expect(fechas[2]).toBeLessThanOrEqual(Date.now());

    expect((await agente.get(`/api/reservas/${body.id}/historial`)).status).toBe(403);
    expect((await administrador.get("/api/reservas/999999/historial")).status).toBe(404);
  });

  test("HU-16: un cambio rechazado no deja rastro, tampoco con dos a la vez", async () => {
    const { agente: administrador } = await sesionDe("administrador");
    const { body } = await pedir();
    expect((await pedir()).status).toBe(409);
    await Promise.all([
      decidir(administrador, body.id, "aprobada"), decidir(administrador, body.id, "rechazada"),
    ]);
    await decidir(administrador, body.id, "rechazada");
    const { estado } = await prisma.reservas.findFirst();
    expect(await historial(administrador, body.id)).toEqual([["pendiente", "estudiante"], [estado, "administrador"]]);
    expect(await prisma.cambios_reserva.count()).toBe(2);
  });

  test("RN-02: un aula ocupada da 409, y otra franja no", async () => {
    expect((await pedir()).status).toBe(201);
    expect((await pedir()).status).toBe(409);
    expect((await pedir({ franja: "F10_12" })).status).toBe(201);
  });

  test("HU-10: las siete franjas de un aula en una fecha, libres u ocupadas", async () => {
    const consultar = (cambios) => agente.get(`/api/aulas/${cambios?.id ?? aula.id}/franjas`).query({ fecha: "2099-03-01", ...cambios });
    const { agente: docente } = await sesionDe("docente");
    const otra = await prisma.aulas.create({ data: { nombre: "B201", capacidad: 30, ubicacion: "Bloque B" } });
    await pedir({}, docente);
    await pedir({ franja: "F10_12" });
    await prisma.reservas.updateMany({ where: { franja: "F10_12" }, data: { estado: "aprobada" } });
    for (const [franja, estado] of [["F14_16", "rechazada"], ["F16_18", "cancelada"]]) {
      await pedir({ franja });
      await prisma.reservas.updateMany({ where: { franja }, data: { estado } });
    }
    await pedir({ franja: "F18_20", fecha: "2099-03-02" });
    await pedir({ franja: "F20_22", aula_id: otra.id });

    const { status, body } = await consultar();
    expect(status).toBe(200);
    expect(body).toEqual([
      { franja: "F06_08", estado: "libre" }, { franja: "F08_10", estado: "ocupada" }, { franja: "F10_12", estado: "ocupada" },
      { franja: "F14_16", estado: "libre" }, { franja: "F16_18", estado: "libre" }, { franja: "F18_20", estado: "libre" },
      { franja: "F20_22", estado: "libre" },
    ]);
    expect((await consultar({ fecha: "2099-02-30" })).status).toBe(400);
    expect((await consultar({ fecha: undefined })).status).toBe(400);
    expect((await consultar({ fecha: "0000-01-01" })).status).toBe(400);
    expect((await consultar({ fecha: "0001-01-01" })).status).toBe(200);
    expect((await consultar({ id: 999999 })).status).toBe(404);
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
    const { sid, sess } = await prisma.sesiones.findFirst();
    await prisma.sesiones.update({
      where: { sid }, data: { expire: new Date("2099-12-31"), sess: { ...sess, ingreso: ahora.getTime() } },
    });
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
