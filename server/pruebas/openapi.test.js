import request from "supertest";
import { afterEach, describe, expect, test, vi } from "vitest";
import app from "../src/app.js";

const operacionesReales = [
  ["get", "/salud"],
  ["get", "/aulas"],
  ["post", "/aulas"],
  ["patch", "/aulas/{id}"],
  ["get", "/aulas/{id}/franjas"],
  ["get", "/reservas"],
  ["get", "/reservas/mias"],
  ["get", "/reservas/novedades"],
  ["patch", "/reservas/novedades"],
  ["get", "/reservas/{id}/historial"],
  ["post", "/reservas"],
  ["patch", "/reservas/{id}/decision"],
  ["patch", "/reservas/{id}/cancelar"],
  ["get", "/bloqueos"],
  ["post", "/bloqueos"],
  ["delete", "/bloqueos/{id}"],
  ["patch", "/bloqueos/{id}/cancelar-reservas"],
  ["get", "/yo"],
  ["get", "/usuarios"],
  ["patch", "/usuarios/{id}/rol"],
  ["get", "/estadisticas/ocupacion"],
  ["get", "/estadisticas/por-dia"],
  ["get", "/estadisticas/aprobacion"],
  ["get", "/estadisticas/top"],
  ["get", "/estadisticas/exportar.csv"],
  ["get", "/estadisticas/exportar.xlsx"],
];

describe("documentacion OpenAPI", () => {
  afterEach(() => vi.restoreAllMocks());

  test("Swagger UI esta disponible en el servidor", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const res = await request(app).get("/api/docs");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/html/);
    expect(res.text).toContain("SwaggerUIBundle");
    // Lo que viene del CDN lleva versión exacta y huella.
    expect(res.text.match(/swagger-ui-dist@\d+\.\d+\.\d+\/\S+ integrity="sha384-/g)).toHaveLength(2);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["content-security-policy"]).toBe("frame-ancestors 'none'");
  });

  test("documenta todas las rutas reales bajo /api", async () => {
    const res = await request(app).get("/api/docs/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe("3.0.3");
    expect(res.body.servers).toEqual([{ url: "/api" }]);

    for (const [metodo, ruta] of operacionesReales) {
      expect(res.body.paths[ruta], `${metodo.toUpperCase()} ${ruta}`).toBeDefined();
      expect(res.body.paths[ruta][metodo], `${metodo.toUpperCase()} ${ruta}`).toBeDefined();
      expect(res.body.paths[ruta][metodo].responses, `${metodo.toUpperCase()} ${ruta}`).toBeDefined();
    }
  });

  test("documenta el flujo de ingreso y cierre de sesion", async () => {
    const res = await request(app).get("/api/docs/openapi.json");

    expect(res.body.paths["/auth/google"]?.get).toBeDefined();
    expect(res.body.paths["/auth/google/callback"]?.get).toBeDefined();
    expect(res.body.paths["/auth/salir"]?.post).toBeDefined();
  });

  test("cada operacion tiene resumen, descripcion y respuestas", async () => {
    const res = await request(app).get("/api/docs/openapi.json");

    for (const [ruta, item] of Object.entries(res.body.paths)) {
      for (const [metodo, operacion] of Object.entries(item)) {
        if (!["get", "post", "patch", "put", "delete"].includes(metodo)) continue;
        expect(operacion.summary, `${metodo.toUpperCase()} ${ruta} necesita summary`).toBeTruthy();
        expect(operacion.description, `${metodo.toUpperCase()} ${ruta} necesita description`).toBeTruthy();
        expect(Object.keys(operacion.responses).length, `${metodo.toUpperCase()} ${ruta} necesita responses`).toBeGreaterThan(0);
      }
    }
  });
});
