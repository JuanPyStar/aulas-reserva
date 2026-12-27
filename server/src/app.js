import express from "express";
import { registrarPeticion } from "./middleware/registro.js";
import { manejarErrores, rutaNoEncontrada } from "./middleware/errores.js";
import salud from "./rutas/salud.js";

const app = express();
app.disable("x-powered-by");

app.use(registrarPeticion);
app.use(express.json());

// Cada módulo agrega aquí su archivo de rutas.
app.use("/api/salud", salud);

// Siempre al final: lo que no respondió ninguna ruta y los errores.
app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;
