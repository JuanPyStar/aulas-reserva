import { bloquearAula, cancelarPorBloqueo, listarBloqueos, quitarBloqueo } from "../servicios/bloqueos.js";

export async function listar(req, res) {
  res.json(await listarBloqueos());
}

export async function crear(req, res) {
  res.status(201).json(await bloquearAula(req.usuario.id, req.body));
}

export async function cancelarReservas(req, res) {
  res.json(await cancelarPorBloqueo(req.usuario.id, Number(req.params.id)));
}

export async function quitar(req, res) {
  await quitarBloqueo(Number(req.params.id));
  res.status(204).end();
}
