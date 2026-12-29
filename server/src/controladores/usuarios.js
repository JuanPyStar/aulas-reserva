import { listarUsuarios } from "../datos/usuarios.js";
import { cambiarRol } from "../servicios/usuarios.js";

export async function listar(req, res) {
  res.json(await listarUsuarios());
}

export async function actualizarRol(req, res) {
  res.json(await cambiarRol(Number(req.params.id), req.body?.rol));
}
