import { Router } from "express";

const rutas = Router();

const documento = {
  openapi: "3.0.3",
  info: { title: "ReservaFESC API", version: "1.0.0" },
  servers: [{ url: "/api" }],
  paths: {
    "/salud": { get: { summary: "Estado del servidor", responses: { 200: { description: "Servidor disponible" } } } },
    "/estadisticas/ocupacion": { get: { summary: "Ocupación por aula y franja", parameters: [{ name: "desde", in: "query", required: true, schema: { type: "string", format: "date" } }, { name: "hasta", in: "query", required: true, schema: { type: "string", format: "date" } }], responses: { 200: { description: "Estadísticas de ocupación" }, 400: { description: "Rango inválido" }, 401: { description: "Sesión requerida" }, 403: { description: "Rol insuficiente" } } } },
    "/estadisticas/por-dia": { get: { summary: "Reservas aprobadas por día de uso", parameters: [{ name: "desde", in: "query", required: true, schema: { type: "string", format: "date" } }, { name: "hasta", in: "query", required: true, schema: { type: "string", format: "date" } }], responses: { 200: { description: "Conteo diario" } } } },
    "/estadisticas/aprobacion": { get: { summary: "Tasa de aprobación", parameters: [{ name: "desde", in: "query", required: true, schema: { type: "string", format: "date" } }, { name: "hasta", in: "query", required: true, schema: { type: "string", format: "date" } }], responses: { 200: { description: "Tasa de aprobación" }, 403: { description: "Solo administrador" } } } },
    "/estadisticas/top": { get: { summary: "Cinco personas y aulas con más reservas", parameters: [{ name: "desde", in: "query", required: true, schema: { type: "string", format: "date" } }, { name: "hasta", in: "query", required: true, schema: { type: "string", format: "date" } }], responses: { 200: { description: "Listas principales" } } } },
    "/estadisticas/exportar.csv": { get: { summary: "Exportar reservas aprobadas a CSV", parameters: [{ name: "desde", in: "query", required: true, schema: { type: "string", format: "date" } }, { name: "hasta", in: "query", required: true, schema: { type: "string", format: "date" } }], responses: { 200: { description: "Archivo CSV", content: { "text/csv": {} } } } } },
  },
};

rutas.get("/openapi.json", (req, res) => res.json(documento));
rutas.get("/", (req, res) => res.type("html").send(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>ReservaFESC API</title><link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"></head><body><div id="swagger-ui"></div><script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script><script>SwaggerUIBundle({url:"/api/docs/openapi.json",dom_id:"#swagger-ui"});</script></body></html>`));

export default rutas;
