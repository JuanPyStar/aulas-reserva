import { Router } from "express";
import { irAGoogle, salir, volverDeGoogle } from "../controladores/ingreso.js";

const rutas = Router();

rutas.get("/google", irAGoogle);
rutas.get("/google/callback", volverDeGoogle);
rutas.post("/salir", salir);

export default rutas;
