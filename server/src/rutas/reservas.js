import { Router } from "express";
import { crear } from "../controladores/reservas.js";
import { exigirSesion } from "../middleware/permisos.js";

const rutas = Router();

rutas.post("/", exigirSesion, crear);

export default rutas;
