import { Router } from "express";

const rutas = Router();

// Pública: sirve para comprobar que el servidor está encendido.
rutas.get("/", (req, res) => {
  res.json({ estado: "ok" });
});

export default rutas;
