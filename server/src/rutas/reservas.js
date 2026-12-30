import { Router } from "express";
import { cancelar, crear, listarMias } from "../controladores/reservas.js";
import { exigirSesion } from "../middleware/permisos.js";

const rutas = Router();

rutas.get("/mias", exigirSesion, listarMias);
rutas.post("/", exigirSesion, crear);
rutas.patch("/:id/cancelar", exigirSesion, cancelar);

export default rutas;
