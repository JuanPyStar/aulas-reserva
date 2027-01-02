import request from "supertest";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import app from "../src/app.js";
import prisma from "../src/datos/prisma.js";
import { validarCuenta } from "../src/servicios/ingreso.js";
import { hayBase, ingresar, limpiarBase, simularGoogle } from "./ayudante.js";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

const ana = { email: "ana@fesc.edu.co", email_verified: true, name: "Ana" };

describe("RN-09: qué cuentas entran", () => {
  test("acepta el dominio exacto y pasa el correo a minúsculas", () => {
    expect(validarCuenta({ email: "Ana@FESC.edu.co", email_verified: true })).toBe("ana@fesc.edu.co");
  });

  test.each([
    ["otro dominio", { email: "ana@gmail.com", email_verified: true }],
    ["correo sin verificar", { email: "ana@fesc.edu.co", email_verified: false }],
    ["verificado como texto", { email: "ana@fesc.edu.co", email_verified: "true" }],
    ["dominio parecido al final", { email: "ana@fesc.edu.co.otro.com", email_verified: true }],
    ["dominio parecido al inicio", { email: "ana@otrofesc.edu.co", email_verified: true }],
    ["subdominio", { email: "ana@x.fesc.edu.co", email_verified: true }],
    ["dos arrobas", { email: "ana@otro.com@fesc.edu.co", email_verified: true }],
    ["sin nombre", { email: "@fesc.edu.co", email_verified: true }],
    ["sin correo", {}],
  ])("rechaza: %s", (_caso, cuenta) => {
    expect(() => validarCuenta(cuenta)).toThrow("dominio");
  });
});

test("sin sesión, /api/yo responde 401", async () => {
  expect((await request(app).get("/api/yo")).status).toBe(401);
});

describe.skipIf(!hayBase)("ingreso con Google", () => {
  beforeEach(limpiarBase);

  test("lleva a Google con state y con la dirección de regreso", async () => {
    const res = await request(app).get("/auth/google");
    const url = new URL(res.headers.location);
    expect(url.host).toBe("accounts.google.com");
    expect(url.searchParams.get("state")).toHaveLength(64);
    expect(url.searchParams.get("redirect_uri")).toBe("http://localhost:5173/auth/google/callback");
  });

  test("detrás de un proxy con HTTPS, la cookie sale Secure", async () => {
    const res = await request(app).get("/auth/google").set("X-Forwarded-Proto", "https");
    expect(res.headers["set-cookie"][0]).toMatch(/Secure/);
  });

  test("el primer ingreso crea un estudiante, abre la sesión y renueva el identificador", async () => {
    const { agente, ida, vuelta } = await ingresar(ana);
    expect(vuelta.headers.location).toBe("/");

    const cookie = vuelta.headers["set-cookie"][0];
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie.split(";")[0]).not.toBe(ida.headers["set-cookie"][0].split(";")[0]);

    const yo = await agente.get("/api/yo");
    expect(yo.body).toEqual({ id: expect.any(Number), nombre: "Ana", correo: "ana@fesc.edu.co", rol: "estudiante" });
  });

  test("el segundo ingreso no crea otro usuario ni cambia el rol", async () => {
    await prisma.usuarios.create({ data: { correo: ana.email, nombre: "Provisional", rol: "administrador" } });
    const { agente } = await ingresar(ana);
    expect((await agente.get("/api/yo")).body).toMatchObject({ nombre: "Ana", rol: "administrador" });
    expect(await prisma.usuarios.count()).toBe(1);
  });

  test.each([
    ["otro dominio", { ...ana, email: "ana@gmail.com" }],
    ["correo sin verificar", { ...ana, email_verified: false }],
    ["dominio parecido", { ...ana, email: "ana@fesc.edu.co.otro.com" }],
  ])("no entra ni se crea el usuario: %s", async (_caso, cuenta) => {
    const { agente, vuelta } = await ingresar(cuenta);
    expect(vuelta.headers.location).toBe("/ingresar?error=dominio");
    expect(await prisma.usuarios.count()).toBe(0);
    expect((await agente.get("/api/yo")).status).toBe(401);
  });

  test("un usuario inactivo no entra", async () => {
    await prisma.usuarios.create({ data: { correo: ana.email, nombre: "Ana", activo: false } });
    const { agente, vuelta } = await ingresar(ana);
    expect(vuelta.headers.location).toBe("/ingresar?error=inactivo");
    expect((await agente.get("/api/yo")).status).toBe(401);
  });

  test("si lo desactivan con la sesión abierta, deja de tener acceso", async () => {
    const { agente } = await ingresar(ana);
    await prisma.usuarios.updateMany({ data: { activo: false } });
    expect((await agente.get("/api/yo")).status).toBe(401);
  });

  test("RNF-04: a las 8 horas del ingreso la sesión vence, aunque se haya usado", async () => {
    const { agente } = await ingresar(ana);
    const { sid, sess } = await prisma.sesiones.findFirst();
    const hace = async (ms) => {
      await prisma.sesiones.update({ where: { sid }, data: { sess: { ...sess, ingreso: Date.now() - ms } } });
      return (await agente.get("/api/yo")).status;
    };
    expect(await hace(7.9 * 3600000)).toBe(200);
    expect(await hace(8 * 3600000)).toBe(401);
  });

  test("rechaza un state distinto, y uno que ya se usó", async () => {
    simularGoogle(ana);
    const ajeno = await request(app).get("/auth/google/callback?code=codigo&state=inventado");
    expect(ajeno.headers.location).toBe("/ingresar?error=google");

    const { agente, estado } = await ingresar({ ...ana, email: "ana@gmail.com" });
    simularGoogle(ana);
    const repetido = await agente.get("/auth/google/callback").query({ code: "codigo", state: estado });
    expect(repetido.headers.location).toBe("/ingresar?error=google");
    expect(await prisma.usuarios.count()).toBe(0);
  });

  test("cancelar en Google vuelve al ingreso con su mensaje", async () => {
    const agente = request.agent(app);
    const ida = await agente.get("/auth/google");
    const state = new URL(ida.headers.location).searchParams.get("state");
    const res = await agente.get("/auth/google/callback").query({ error: "access_denied", state });
    expect(res.headers.location).toBe("/ingresar?error=cancelado");
  });
});
