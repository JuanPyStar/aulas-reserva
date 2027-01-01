import { consultarFranjas, crearAula, editarAula, listarAulas } from "../servicios/aulas.js";

// Express 5 lleva al manejador de errores lo que falle en una función async.
export async function listar(req, res) {
  res.json(await listarAulas());
}

export async function franjas(req, res) {
  res.json(await consultarFranjas(Number(req.params.id), req.query.fecha));
}

export async function crear(req, res) {
  res.status(201).json(await crearAula(req.body));
}

export async function actualizar(req, res) {
  res.json(await editarAula(Number(req.params.id), req.body));
}
