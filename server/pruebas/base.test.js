import express from "express";
import request from "supertest";
import { afterEach, expect, test, vi } from "vitest";
import app from "../src/app.js";
import { ErrorApi, manejarErrores } from "../src/middleware/errores.js";
import { exigirRol, exigirSesion } from "../src/middleware/permisos.js";

afterEach(() => vi.restoreAllMocks());

// App mínima con un usuario puesto a mano: no existe ninguna ruta así en la aplicación.
function appCon(usuario) {
  const prueba = express();
  prueba.use((req, res, next) => {
    req.usuario = usuario;
    next();
  });
  prueba.get("/sesion", exigirSesion, (req, res) => res.json({}));
  prueba.get("/estadisticas", exigirRol("docente", "administrador"), (req, res) => res.json({}));
  prueba.get("/choque", async () => {
    throw new ErrorApi(409, "El aula ya está reservada en esa franja.");
  });
  prueba.get("/falla", async () => {
    throw new Error("clave secreta de la base");
  });
  prueba.use(manejarErrores);
  return prueba;
}

test("el servidor responde y registra la petición sin los parámetros", async () => {
  const consola = vi.spyOn(console, "log").mockImplementation(() => {});
  const res = await request(app).get("/api/salud?code=secreto");
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ estado: "ok" });
  expect(consola).toHaveBeenCalledWith("GET /api/salud 200");
});

test("una dirección que no existe da 404 con un mensaje", async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  const res = await request(app).get("/api/nada");
  expect(res.status).toBe(404);
  expect(res.body).toEqual({ error: "La dirección no existe." });
});

test("un JSON mal escrito da 400", async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  const res = await request(app).post("/api/salud").type("json").send("{mal");
  expect(res.status).toBe(400);
  expect(res.body).toEqual({ error: "Los datos enviados no son válidos." });
});

test.each([
  ["sin sesión", undefined, 401, 401],
  ["estudiante", { rol: "estudiante" }, 200, 403],
  ["docente", { rol: "docente" }, 200, 200],
  ["administrador", { rol: "administrador" }, 200, 200],
])("permisos: %s", async (_nombre, usuario, sesion, estadisticas) => {
  const prueba = appCon(usuario);
  expect((await request(prueba).get("/sesion")).status).toBe(sesion);
  expect((await request(prueba).get("/estadisticas")).status).toBe(estadisticas);
});

test("un error de regla conserva su código y su mensaje", async () => {
  const res = await request(appCon()).get("/choque");
  expect(res.status).toBe(409);
  expect(res.body).toEqual({ error: "El aula ya está reservada en esa franja." });
});

test("un error inesperado da 500 sin mostrar el detalle", async () => {
  const consola = vi.spyOn(console, "error").mockImplementation(() => {});
  const res = await request(appCon()).get("/falla");
  expect(res.status).toBe(500);
  expect(res.text).not.toContain("secreta");
  expect(consola).toHaveBeenCalled();
});
