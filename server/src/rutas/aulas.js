import { Router } from "express";
import { listar } from "../controladores/aulas.js";
import { exigirSesion } from "../middleware/permisos.js";

const rutas = Router();

rutas.get("/", exigirSesion, listar);

export default rutas;
