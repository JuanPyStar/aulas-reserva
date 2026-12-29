import { bloquearAdministradores, enTransaccion, existeUsuario, guardarRol } from "../datos/usuarios.js";
import { ErrorApi } from "../middleware/errores.js";

const ROLES = ["estudiante", "docente", "administrador"];
const ID_MAXIMO = 2147483647; // integer de PostgreSQL

export async function cambiarRol(id, rol) {
  if (!Number.isInteger(id) || id < 1 || id > ID_MAXIMO) throw new ErrorApi(400, "El usuario indicado no es válido.");
  if (!ROLES.includes(rol)) throw new ErrorApi(400, "El rol debe ser estudiante, docente o administrador.");

  return enTransaccion(async (tx) => {
    const administradores = await bloquearAdministradores(tx);
    if (!(await existeUsuario(tx, id))) throw new ErrorApi(404, "El usuario no existe.");
    // RN-08. Solo cuentan los activos: uno desactivado no puede ingresar.
    if (rol !== "administrador" && administradores.length === 1 && administradores[0] === id) {
      throw new ErrorApi(409, "No se puede quitar el último administrador. Primero asigne ese rol a otra persona.");
    }
    return guardarRol(tx, id, rol);
  });
}
