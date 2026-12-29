import { Router } from "express";
import { irAGoogle, volverDeGoogle } from "../controladores/ingreso.js";

const rutas = Router();

rutas.get("/google", irAGoogle);
rutas.get("/google/callback", volverDeGoogle);

export default rutas;
