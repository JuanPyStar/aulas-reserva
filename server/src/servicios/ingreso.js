import { OAuth2Client } from "google-auth-library";
import { guardarIngreso } from "../datos/usuarios.js";

// Motivo por el que una cuenta no entra. La pantalla de ingreso tiene un mensaje para cada código.
export class IngresoRechazado extends Error {
  constructor(codigo) {
    super(`Ingreso rechazado: ${codigo}`);
    this.codigo = codigo;
  }
}

function clienteGoogle() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, URL_PUBLICA } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !URL_PUBLICA) {
    throw new Error("Faltan GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET o URL_PUBLICA en server/.env.");
  }
  return new OAuth2Client({
    clientId: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    redirectUri: new URL("/auth/google/callback", URL_PUBLICA).href,
  });
}

export function direccionDeGoogle(estado) {
  return clienteGoogle().generateAuthUrl({
    scope: ["openid", "email", "profile"],
    state: estado,
    // En un computador compartido, Google siempre pregunta con qué cuenta entrar.
    prompt: "select_account",
  });
}

// RN-09: correo verificado y dominio exacto. Devuelve el correo en minúsculas.
export function validarCuenta({ email, email_verified: verificado }) {
  const correo = String(email ?? "").toLowerCase();
  const dominio = (process.env.DOMINIO_PERMITIDO || "fesc.edu.co").toLowerCase();
  const partes = correo.split("@");
  if (verificado !== true || partes.length !== 2 || !partes[0] || partes[1] !== dominio) {
    throw new IngresoRechazado("dominio");
  }
  return correo;
}

// Cambia el código de Google por los datos de la cuenta y devuelve el usuario de la base.
export async function ingresarConGoogle(codigo) {
  const google = clienteGoogle();
  const { tokens } = await google.getToken(codigo);
  const ticket = await google.verifyIdToken({
    idToken: tokens.id_token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const cuenta = ticket.getPayload();
  const correo = validarCuenta(cuenta);
  const usuario = await guardarIngreso(correo, cuenta.name || correo);
  if (!usuario.activo) throw new IngresoRechazado("inactivo");
  return usuario;
}
