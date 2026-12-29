import express from "express";
import { registrarPeticion } from "./middleware/registro.js";
import { manejarErrores, rutaNoEncontrada } from "./middleware/errores.js";
import aulas from "./rutas/aulas.js";
import salud from "./rutas/salud.js";
import estadisticas from "./rutas/estadisticas.js";
import openapi from "./rutas/openapi.js";

const app = express();
app.disable("x-powered-by");

app.use(registrarPeticion);
app.use(express.json());

// Cada módulo agrega aquí su archivo de rutas.
app.use("/api/salud", salud);
app.use("/api/aulas", aulas);
app.use("/api/estadisticas", estadisticas);
app.use("/api/docs", openapi);

// Siempre al final: lo que no respondió ninguna ruta y los errores.
app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;
