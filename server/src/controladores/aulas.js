import { listarAulas } from "../servicios/aulas.js";

// Express 5 lleva al manejador de errores lo que falle en una función async.
export async function listar(req, res) {
  res.json(await listarAulas());
}
