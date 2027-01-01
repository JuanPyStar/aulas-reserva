import { Router } from "express";
import { actualizar, crear, franjas, listar } from "../controladores/aulas.js";
import { exigirRol, exigirSesion } from "../middleware/permisos.js";

const rutas = Router();

rutas.get("/", exigirSesion, listar);
rutas.get("/:id/franjas", exigirSesion, franjas);
rutas.post("/", exigirRol("administrador"), crear);
rutas.patch("/:id", exigirRol("administrador"), actualizar);

export default rutas;
