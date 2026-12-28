import { ErrorApi } from "./errores.js";

// req.usuario lo pone el inicio de sesión (HU-01), con el rol leído de la base de datos.
export function exigirSesion(req, res, next) {
  if (!req.usuario) throw new ErrorApi(401, "Debe iniciar sesión.");
  next();
}

// Uso: rutas.post("/", exigirRol("administrador"), crearAula)
export function exigirRol(...roles) {
  return (req, res, next) => {
    if (!req.usuario) throw new ErrorApi(401, "Debe iniciar sesión.");
    if (!roles.includes(req.usuario.rol)) {
      throw new ErrorApi(403, "No tiene permiso para hacer esto.");
    }
    next();
  };
}
