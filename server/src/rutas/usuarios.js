import { Router } from "express";
import { actualizarRol, listar } from "../controladores/usuarios.js";
import { exigirRol } from "../middleware/permisos.js";

const rutas = Router();

rutas.use(exigirRol("administrador"));
rutas.get("/", listar);
rutas.patch("/:id/rol", actualizarRol);

export default rutas;
