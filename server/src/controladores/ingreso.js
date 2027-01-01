import { randomBytes } from "node:crypto";
import { promisify } from "node:util";
import { IngresoRechazado, direccionDeGoogle, ingresarConGoogle } from "../servicios/ingreso.js";

// Estas dos rutas las abre el navegador, no la aplicación: un error vuelve a la pantalla de ingreso.
function volverAlIngreso(res, codigo) {
  res.redirect(`/ingresar?error=${codigo}`);
}

export async function irAGoogle(req, res) {
  try {
    const estado = randomBytes(32).toString("hex");
    const direccion = direccionDeGoogle(estado);
    req.session.estado = estado;
    // Se guarda antes de salir: Google puede responder antes que la base de datos.
    await promisify(req.session.save).call(req.session);
    res.redirect(direccion);
  } catch (error) {
    console.error(error);
    volverAlIngreso(res, "google");
  }
}

export async function volverDeGoogle(req, res) {
  const { code, state, error } = req.query;
  const estado = req.session.estado;
  // Sirve una sola vez, también si el ingreso falla.
  delete req.session.estado;

  if (!estado || state !== estado) return volverAlIngreso(res, "google");
  if (error === "access_denied") return volverAlIngreso(res, "cancelado");
  if (typeof code !== "string") return volverAlIngreso(res, "google");

  try {
    const usuario = await ingresarConGoogle(code);
    // Identificador nuevo: uno conocido antes del ingreso deja de servir (RNF-04).
    await promisify(req.session.regenerate).call(req.session);
    req.session.usuario_id = usuario.id;
    req.session.ingreso = Date.now();
    await promisify(req.session.save).call(req.session);
    res.redirect("/");
  } catch (fallo) {
    if (fallo instanceof IngresoRechazado) return volverAlIngreso(res, fallo.codigo);
    // Solo el mensaje: el error de Google trae dentro el secreto del cliente.
    console.error(`Falló el ingreso con Google: ${fallo.message}`);
    volverAlIngreso(res, "google");
  }
}

export async function salir(req, res) {
  await promisify(req.session.destroy).call(req.session);
  res.clearCookie("sesion").status(204).end();
}

export function yo(req, res) {
  const { id, nombre, correo, rol } = req.usuario;
  res.json({ id, nombre, correo, rol });
}
