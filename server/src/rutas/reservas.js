import { Router } from "express";
import { cancelar, crear, decidir, historial, listar, listarMias } from "../controladores/reservas.js";
import { exigirRol, exigirSesion } from "../middleware/permisos.js";

const rutas = Router();

rutas.get("/", exigirRol("administrador"), listar);
rutas.get("/mias", exigirSesion, listarMias);
rutas.get("/:id/historial", exigirRol("administrador"), historial);
rutas.post("/", exigirSesion, crear);
rutas.patch("/:id/decision", exigirRol("administrador"), decidir);
rutas.patch("/:id/cancelar", exigirSesion, cancelar);

export default rutas;
