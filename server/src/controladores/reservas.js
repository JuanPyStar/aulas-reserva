import {
  cancelarReserva, decidirReserva, historialDeReserva, listarReservas, marcarVistas, misReservas, novedades, solicitarReserva,
} from "../servicios/reservas.js";

// El solicitante sale de la sesión: un usuario_id enviado en el cuerpo se ignora.
export async function crear(req, res) {
  res.status(201).json(await solicitarReserva(req.usuario.id, req.body));
}

export async function listar(req, res) {
  res.json(await listarReservas(req.usuario, req.query.estado));
}

export async function listarMias(req, res) {
  res.json(await misReservas(req.usuario));
}

export async function verNovedades(req, res) {
  res.json(await novedades(req.usuario));
}

export async function verLista(req, res) {
  res.json(await marcarVistas(req.usuario, req.body?.lista));
}

export async function historial(req, res) {
  res.json(await historialDeReserva(Number(req.params.id)));
}

export async function decidir(req, res) {
  res.json(await decidirReserva(req.usuario.id, Number(req.params.id), req.body?.estado));
}

export async function cancelar(req, res) {
  res.json(await cancelarReserva(req.usuario.id, Number(req.params.id)));
}
