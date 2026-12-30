import { Router } from "express";
import { crear, listarMias } from "../controladores/reservas.js";
import { exigirSesion } from "../middleware/permisos.js";

const rutas = Router();

rutas.get("/mias", exigirSesion, listarMias);
rutas.post("/", exigirSesion, crear);

export default rutas;
