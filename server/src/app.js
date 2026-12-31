import express from "express";
import { registrarPeticion } from "./middleware/registro.js";
import { manejarErrores, rutaNoEncontrada } from "./middleware/errores.js";
import aulas from "./rutas/aulas.js";
import bloqueos from "./rutas/bloqueos.js";
import reservas from "./rutas/reservas.js";
import { cargarUsuario, sesion } from "./middleware/sesion.js";
import { exigirSesion } from "./middleware/permisos.js";
import { yo } from "./controladores/ingreso.js";
import ingreso from "./rutas/ingreso.js";
import salud from "./rutas/salud.js";
import estadisticas from "./rutas/estadisticas.js";
import usuarios from "./rutas/usuarios.js";
import openapi from "./rutas/openapi.js";

const app = express();
app.disable("x-powered-by");

app.use(registrarPeticion);
app.use((req, res, next) => {
  // Ni adivinar el tipo de un archivo, ni mostrar estas páginas dentro de otro sitio.
  res.set({ "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "frame-ancestors 'none'" });
  next();
});
// PostgreSQL no guarda el carácter nulo en un texto. Lanzar aquí responde 400.
const sinCaracterNulo = (clave, valor) => {
  if (typeof valor === "string" && valor.includes("\0")) throw new SyntaxError("Carácter nulo en el texto.");
  return valor;
};
app.use(express.json({ reviver: sinCaracterNulo }));

// Cada módulo agrega aquí su archivo de rutas.
app.use("/api/salud", salud);

// Desde aquí, req.usuario es quien tiene la sesión abierta, si la hay.
app.use(sesion, cargarUsuario);
app.use("/auth", ingreso);
app.get("/api/yo", exigirSesion, yo);
app.use("/api/usuarios", usuarios);
app.use("/api/aulas", aulas);
app.use("/api/reservas", reservas);
app.use("/api/bloqueos", bloqueos);
app.use("/api/estadisticas", estadisticas);
app.use("/api/docs", openapi);

// Siempre al final: lo que no respondió ninguna ruta y los errores.
app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;
