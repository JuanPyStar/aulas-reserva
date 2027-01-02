import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, test, vi } from "vitest";
import aulas from "../src/rutas/aulas.js";
import { manejarErrores } from "../src/middleware/errores.js";
import prisma from "../src/datos/prisma.js";

vi.mock("../src/datos/prisma.js", () => ({
  default: { aulas: { findMany: vi.fn() }, bloqueos: { findMany: vi.fn() } },
}));

const A103 = { id: 1, nombre: "A103", capacidad: 30, ubicacion: "Bloque A", activa: true };

beforeEach(() => {
  prisma.aulas.findMany.mockReset().mockResolvedValue([A103]);
  prisma.bloqueos.findMany.mockReset().mockResolvedValue([]);
});

function appCon(rol) {
  const app = express();
  app.use((req, res, next) => {
    if (rol) req.usuario = { rol };
    next();
  });
  app.use("/api/aulas", aulas);
  app.use(manejarErrores);
  return app;
}

describe("GET /api/aulas", () => {
  test("requiere sesión", async () => {
    const res = await request(appCon()).get("/api/aulas");

    expect(res.status).toBe(401);
    expect(prisma.aulas.findMany).not.toHaveBeenCalled();
  });

  test.each(["estudiante", "docente", "administrador"])("%s recibe las aulas ordenadas por nombre", async (rol) => {
    const res = await request(appCon(rol)).get("/api/aulas");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ ...A103, bloqueos: [] }]);
    expect(prisma.aulas.findMany).toHaveBeenCalledWith({
      select: { id: true, nombre: true, capacidad: true, ubicacion: true, activa: true },
      orderBy: { nombre: "asc" },
    });
  });
});
