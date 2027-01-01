import { Router } from "express";
import { crear, listar, quitar } from "../controladores/bloqueos.js";
import { exigirRol } from "../middleware/permisos.js";

const rutas = Router();

rutas.use(exigirRol("administrador"));
rutas.get("/", listar);
rutas.post("/", crear);
rutas.delete("/:id", quitar);

export default rutas;
