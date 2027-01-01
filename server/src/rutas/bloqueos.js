import { Router } from "express";
import { cancelarReservas, crear, listar, quitar } from "../controladores/bloqueos.js";
import { exigirRol } from "../middleware/permisos.js";

const rutas = Router();

rutas.use(exigirRol("administrador"));
rutas.get("/", listar);
rutas.post("/", crear);
rutas.patch("/:id/cancelar-reservas", cancelarReservas);
rutas.delete("/:id", quitar);

export default rutas;
