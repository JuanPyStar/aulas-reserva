import { misReservas, solicitarReserva } from "../servicios/reservas.js";

// El solicitante sale de la sesión: un usuario_id enviado en el cuerpo se ignora.
export async function crear(req, res) {
  res.status(201).json(await solicitarReserva(req.usuario.id, req.body));
}

export async function listarMias(req, res) {
  res.json(await misReservas(req.usuario.id));
}
