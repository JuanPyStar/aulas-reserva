import conectarPg from "connect-pg-simple";
import session from "express-session";
import { buscarUsuario } from "../datos/usuarios.js";

const AlmacenPg = conectarPg(session);

export const sesion = session({
  name: "sesion",
  secret: process.env.SESSION_SECRET,
  store: new AlmacenPg({ conString: process.env.DATABASE_URL, tableName: "sesiones" }),
  resave: false,
  saveUninitialized: false,
  // httpOnly: JavaScript no la lee. lax: otro sitio no la puede usar para enviar cambios.
  cookie: { httpOnly: true, sameSite: "lax", secure: "auto", maxAge: 8 * 60 * 60 * 1000 },
});

// La sesión solo guarda el id: el rol y si está activo se leen de la base en cada petición (HU-04).
export async function cargarUsuario(req, res, next) {
  const id = req.session.usuario_id;
  if (id) {
    const usuario = await buscarUsuario(id);
    if (usuario?.activo) req.usuario = usuario;
  }
  next();
}
