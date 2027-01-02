import request from "supertest";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import app from "../src/app.js";
import prisma from "../src/datos/prisma.js";
import { hayBase, limpiarBase, sesionDe } from "./ayudante.js";

const RANGO = "?desde=2027-01-01&hasta=2027-01-31";

// Tabla de permisos de la especificación, con las rutas que ya existen.
// Cada historia agrega aquí las suyas: [acción, método, ruta, roles que pueden, respuesta si no es 200].
const PERMISOS = [
  ["Ver las aulas", "get", "/api/aulas", ["estudiante", "docente", "administrador"]],
  // Con un id que no es número: 400 para quien tiene permiso.
  ["Ver las franjas de un aula", "get", "/api/aulas/abc/franjas", ["estudiante", "docente", "administrador"], 400],
  // Sin cuerpo, como el cambio de rol: 400 para quien tiene permiso.
  ["Crear un aula", "post", "/api/aulas", ["administrador"], 400],
  ["Editar un aula", "patch", "/api/aulas/1", ["administrador"], 400],
  ["Solicitar una reserva", "post", "/api/reservas", ["estudiante", "docente", "administrador"], 400],
  ["Ver mis reservas", "get", "/api/reservas/mias", ["estudiante", "docente", "administrador"]],
  ["Contar las reservas sin ver", "get", "/api/reservas/novedades", ["estudiante", "docente", "administrador"]],
  ["Marcar una lista como vista", "patch", "/api/reservas/novedades", ["estudiante", "docente", "administrador"], 400],
  ["Cancelar una reserva", "patch", "/api/reservas/abc/cancelar", ["estudiante", "docente", "administrador"], 400],
  ["Ver las reservas pendientes", "get", "/api/reservas?estado=pendiente", ["administrador"]],
  ["Aprobar o rechazar una reserva", "patch", "/api/reservas/abc/decision", ["administrador"], 400],
  ["Ver el historial de una reserva", "get", "/api/reservas/abc/historial", ["administrador"], 400],
  ["Ver los bloqueos", "get", "/api/bloqueos", ["administrador"]],
  ["Bloquear un aula", "post", "/api/bloqueos", ["administrador"], 400],
  ["Cancelar las reservas de un bloqueo", "patch", "/api/bloqueos/abc/cancelar-reservas", ["administrador"], 400],
  ["Quitar un bloqueo", "delete", "/api/bloqueos/abc", ["administrador"], 400],
  ["Consultar quién soy", "get", "/api/yo", ["estudiante", "docente", "administrador"]],
  ["Ver los usuarios", "get", "/api/usuarios", ["administrador"]],
  // Sin cuerpo: quien tiene permiso llega a la validación y recibe 400, sin cambiar nada.
  ["Cambiar un rol", "patch", "/api/usuarios/1/rol", ["administrador"], 400],
  ["Ver la ocupación", "get", `/api/estadisticas/ocupacion${RANGO}`, ["docente", "administrador"]],
  ["Ver las reservas por día", "get", `/api/estadisticas/por-dia${RANGO}`, ["docente", "administrador"]],
  ["Ver la tasa de aprobación", "get", `/api/estadisticas/aprobacion${RANGO}`, ["administrador"]],
  ["Ver el top de uso", "get", `/api/estadisticas/top${RANGO}`, ["administrador"]],
  ["Exportar a CSV", "get", `/api/estadisticas/exportar.csv${RANGO}`, ["administrador"]],
  ["Exportar a Excel", "get", `/api/estadisticas/exportar.xlsx${RANGO}`, ["administrador"]],
];

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

test.each(PERMISOS)("sin sesión da 401: %s", async (_accion, metodo, ruta) => {
  expect((await request(app)[metodo](ruta)).status).toBe(401);
});

describe.skipIf(!hayBase)("con sesión", () => {
  beforeEach(limpiarBase);

  test.each(["estudiante", "docente", "administrador"])("permisos del rol %s", async (rol) => {
    const { agente } = await sesionDe(rol);
    for (const [accion, metodo, ruta, roles, exito = 200] of PERMISOS) {
      const { status } = await agente[metodo](ruta);
      expect({ accion, status }).toEqual({ accion, status: roles.includes(rol) ? exito : 403 });
    }
  });

  test("el rol se lee de la base: un cambio vale desde la petición siguiente", async () => {
    const { agente, usuario } = await sesionDe("docente");
    const ruta = `/api/estadisticas/ocupacion${RANGO}`;
    expect((await agente.get(ruta)).status).toBe(200);
    await prisma.usuarios.update({ where: { id: usuario.id }, data: { rol: "estudiante" } });
    expect((await agente.get(ruta)).status).toBe(403);
  });

  test("cerrar sesión la borra en el servidor: la cookie copiada tampoco sirve", async () => {
    const { agente, cookie } = await sesionDe("estudiante");
    expect((await request(app).get("/api/yo").set("Cookie", cookie)).status).toBe(200);

    const salida = await agente.post("/auth/salir");
    expect(salida.status).toBe(204);
    expect(salida.headers["set-cookie"][0]).toMatch(/^sesion=;.*Expires=Thu, 01 Jan 1970/);
    expect(await prisma.sesiones.count()).toBe(0);
    expect((await agente.get("/api/yo")).status).toBe(401);
    expect((await request(app).get("/api/yo").set("Cookie", cookie)).status).toBe(401);
  });

  test("cerrar sin sesión no falla", async () => {
    expect((await request(app).post("/auth/salir")).status).toBe(204);
  });
});
