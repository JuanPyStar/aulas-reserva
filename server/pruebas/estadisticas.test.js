import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, test, vi } from "vitest";
import estadisticas from "../src/rutas/estadisticas.js";
import openapi from "../src/rutas/openapi.js";
import { manejarErrores } from "../src/middleware/errores.js";
import prisma from "../src/datos/prisma.js";

vi.mock("../src/datos/prisma.js", () => ({
  default: {
    reservas: {
      findMany: vi.fn(async () => []),
    },
    aulas: {
      findMany: vi.fn(async () => []),
    },
  },
}));

beforeEach(() => {
  prisma.reservas.findMany.mockReset().mockResolvedValue([]);
  prisma.aulas.findMany.mockReset().mockResolvedValue([]);
});

function appCon(rol) {
  const app = express();
  app.use((req, res, next) => {
    if (rol) req.usuario = { rol };
    next();
  });
  app.use("/api/estadisticas", estadisticas);
  app.use("/api/docs", openapi);
  app.use(manejarErrores);
  return app;
}

describe("endpoints de estadísticas", () => {
  test("requiere sesión", async () => {
    const res = await request(appCon()).get("/api/estadisticas/ocupacion?desde=2027-01-01&hasta=2027-01-31");
    expect(res.status).toBe(401);
  });

  test("docente puede consultar ocupación y por día", async () => {
    const app = appCon("docente");
    expect((await request(app).get("/api/estadisticas/ocupacion?desde=2027-01-01&hasta=2027-01-31")).status).toBe(200);
    expect((await request(app).get("/api/estadisticas/por-dia?desde=2027-01-01&hasta=2027-01-31")).status).toBe(200);
  });

  test("estudiante no puede consultar estadísticas", async () => {
    const res = await request(appCon("estudiante")).get("/api/estadisticas/ocupacion?desde=2027-01-01&hasta=2027-01-31");
    expect(res.status).toBe(403);
  });

  test("rechaza rangos inválidos", async () => {
    const res = await request(appCon("docente")).get("/api/estadisticas/ocupacion?desde=2027-02-20&hasta=2027-02-01");
    expect(res.status).toBe(400);
  });

  test.each(["ocupacion", "por-dia", "aprobacion", "top", "exportar.csv"])("%s acepta 366 días y rechaza 367", async (ruta) => {
    const pedir = (hasta) => request(appCon("administrador")).get(`/api/estadisticas/${ruta}?desde=2028-01-01&hasta=${hasta}`);
    expect((await pedir("2028-12-31")).status).toBe(200);
    const res = await pedir("2029-01-01");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("El rango no puede pasar de 366 días.");
  });

  test.each(["2027-99-99", "2027-02-31"])("rechaza una fecha inexistente: %s", async (fecha) => {
    const res = await request(appCon("docente")).get(`/api/estadisticas/ocupacion?desde=${fecha}&hasta=${fecha}`);
    expect(res.status).toBe(400);
  });

  test("un día completo de reservas ocupa el 100 % y las aulas vacías el 0 %", async () => {
    prisma.aulas.findMany.mockResolvedValue([
      { id: 1, nombre: "A103" },
      { id: 2, nombre: "B201" },
    ]);
    prisma.reservas.findMany.mockResolvedValue([
      "F06_08", "F08_10", "F10_12", "F14_16", "F16_18", "F18_20", "F20_22",
    ].map((franja, indice) => ({
      id: indice + 1,
      aula_id: 1,
      fecha: new Date("2027-01-01T00:00:00.000Z"),
      franja,
      aula: { id: 1, nombre: "A103" },
    })));

    const res = await request(appCon("docente")).get("/api/estadisticas/ocupacion?desde=2027-01-01&hasta=2027-01-01");

    expect(res.status).toBe(200);
    expect(res.body.dias).toBe(1);
    expect(res.body.aulas).toEqual(expect.arrayContaining([
      expect.objectContaining({ nombre: "A103", porcentaje: 100 }),
      expect.objectContaining({ nombre: "B201", porcentaje: 0 }),
    ]));
  });

  test("solo administrador consulta aprobación y top", async () => {
    const app = appCon("administrador");
    expect((await request(app).get("/api/estadisticas/aprobacion?desde=2027-01-01&hasta=2027-01-31")).status).toBe(200);
    expect((await request(app).get("/api/estadisticas/top?desde=2027-01-01&hasta=2027-01-31")).status).toBe(200);
  });

  test("el rango de aprobación usa los límites del día en Colombia", async () => {
    await request(appCon("administrador")).get("/api/estadisticas/aprobacion?desde=2027-01-01&hasta=2027-01-01");

    expect(prisma.reservas.findMany).toHaveBeenCalledWith({
      where: {
        decidida_en: {
          gte: new Date("2027-01-01T05:00:00.000Z"),
          lte: new Date("2027-01-02T04:59:59.999Z"),
        },
      },
      select: { estado: true },
    });
  });

  test("cuenta como aprobada una reserva cancelada que conserva su decisión", async () => {
    prisma.reservas.findMany.mockResolvedValue([
      { estado: "aprobada" },
      { estado: "cancelada" },
      { estado: "rechazada" },
    ]);

    const res = await request(appCon("administrador")).get("/api/estadisticas/aprobacion?desde=2027-01-01&hasta=2027-01-01");

    expect(res.body).toMatchObject({ decididas: 3, aprobadas: 2, porcentaje: 66.7 });
  });

  test("una reserva aprobada y luego cancelada sigue contando como decidida y aprobada", async () => {
    prisma.reservas.findMany.mockResolvedValueOnce([{ estado: "aprobada" }]);
    const aprobada = await request(appCon("administrador")).get("/api/estadisticas/aprobacion?desde=2027-01-01&hasta=2027-01-01");

    prisma.reservas.findMany.mockResolvedValueOnce([{ estado: "cancelada" }]);
    const cancelada = await request(appCon("administrador")).get("/api/estadisticas/aprobacion?desde=2027-01-01&hasta=2027-01-01");

    expect(aprobada.body).toMatchObject({ decididas: 1, aprobadas: 1, porcentaje: 100 });
    expect(cancelada.body).toMatchObject({ decididas: 1, aprobadas: 1, porcentaje: 100 });
  });

  test("sin reservas decididas devuelve Sin datos sin porcentaje cero", async () => {
    const res = await request(appCon("administrador")).get("/api/estadisticas/aprobacion?desde=2027-01-01&hasta=2027-01-01");

    expect(res.body).toMatchObject({ decididas: 0, aprobadas: 0, porcentaje: null, mensaje: "Sin datos" });
  });

  test("OpenAPI está disponible", async () => {
    const res = await request(appCon()).get("/api/docs/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe("3.0.3");
    expect(Object.keys(res.body.paths)).toEqual(expect.arrayContaining([
      "/estadisticas/ocupacion",
      "/estadisticas/por-dia",
      "/estadisticas/aprobacion",
      "/estadisticas/top",
      "/estadisticas/exportar.csv",
      "/salud",
      "/docs",
      "/docs/openapi.json",
    ]));
  });
});
