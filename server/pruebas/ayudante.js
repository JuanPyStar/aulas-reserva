import { OAuth2Client } from "google-auth-library";
import request from "supertest";
import { vi } from "vitest";
import app from "../src/app.js";
import prisma from "../src/datos/prisma.js";

export const hayBase = Boolean(process.env.DATABASE_URL_PRUEBAS);

export async function limpiarBase() {
  await prisma.reservas.deleteMany();
  await prisma.bloqueos.deleteMany();
  await prisma.usuarios.deleteMany();
  await prisma.sesiones.deleteMany();
}

// Lo único simulado es Google: devuelve la cuenta que se le indique.
export function simularGoogle(cuenta) {
  vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValue({ tokens: { id_token: "token" } });
  vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValue({ getPayload: () => cuenta });
}

// Hace el ingreso completo, como el navegador. No existe ninguna ruta que se lo salte.
export async function ingresar(cuenta) {
  simularGoogle(cuenta);
  const agente = request.agent(app);
  const ida = await agente.get("/auth/google");
  const estado = new URL(ida.headers.location).searchParams.get("state");
  const vuelta = await agente.get("/auth/google/callback").query({ code: "codigo", state: estado });
  return { agente, ida, vuelta, estado };
}

// Un usuario ya guardado con ese rol, y su sesión abierta.
export async function sesionDe(rol) {
  const correo = `${rol}@fesc.edu.co`;
  const usuario = await prisma.usuarios.create({ data: { correo, nombre: rol, rol } });
  const { agente, vuelta } = await ingresar({ email: correo, email_verified: true, name: rol });
  return { agente, usuario, cookie: vuelta.headers["set-cookie"][0].split(";")[0] };
}
