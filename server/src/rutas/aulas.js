import { Router } from "express";
import { actualizar, crear, listar } from "../controladores/aulas.js";
import { exigirRol, exigirSesion } from "../middleware/permisos.js";

const rutas = Router();

rutas.get("/", exigirSesion, listar);
rutas.post("/", exigirRol("administrador"), crear);
rutas.patch("/:id", exigirRol("administrador"), actualizar);

export default rutas;
