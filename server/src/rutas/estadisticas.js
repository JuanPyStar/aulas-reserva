import { Router } from "express";
import { exportar, verAprobacion, verOcupacion, verPorDia, verTop } from "../controladores/estadisticas.js";
import { exigirRol } from "../middleware/permisos.js";

const rutas = Router();

rutas.get("/ocupacion", exigirRol("docente", "administrador"), verOcupacion);
rutas.get("/por-dia", exigirRol("docente", "administrador"), verPorDia);
rutas.get("/aprobacion", exigirRol("administrador"), verAprobacion);
rutas.get("/top", exigirRol("administrador"), verTop);
rutas.get("/exportar.csv", exigirRol("administrador"), exportar);

export default rutas;
