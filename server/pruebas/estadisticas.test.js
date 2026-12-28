import express from "express";
import request from "supertest";
import { describe, expect, test, vi } from "vitest";
import estadisticas from "../src/rutas/estadisticas.js";
import openapi from "../src/rutas/openapi.js";
import { manejarErrores } from "../src/middleware/errores.js";

vi.mock("../src/datos/prisma.js", () => ({
  default: {
    reservas: {
      findMany: vi.fn(async () => []),
    },
  },
}));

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

  test("solo administrador consulta aprobación y top", async () => {
    const app = appCon("administrador");
    expect((await request(app).get("/api/estadisticas/aprobacion?desde=2027-01-01&hasta=2027-01-31")).status).toBe(200);
    expect((await request(app).get("/api/estadisticas/top?desde=2027-01-01&hasta=2027-01-31")).status).toBe(200);
  });

  test("OpenAPI está disponible", async () => {
    const res = await request(appCon()).get("/api/docs/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe("3.0.3");
  });
});
