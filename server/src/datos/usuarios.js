import prisma from "./prisma.js";

export function buscarUsuario(id) {
  return prisma.usuarios.findUnique({ where: { id } });
}

// Crea al usuario en su primer ingreso, con el rol por defecto (estudiante). Si ya existe, solo actualiza el nombre.
export function guardarIngreso(correo, nombre) {
  return prisma.usuarios.upsert({
    where: { correo },
    create: { correo, nombre },
    update: { nombre },
  });
}

// campo: mias_vistas_en o pendientes_vistas_en.
export function guardarVistas(id, campo) {
  return prisma.usuarios.update({ where: { id }, data: { [campo]: new Date() } });
}

const CAMPOS = { id: true, correo: true, nombre: true, rol: true, activo: true };

export function listarUsuarios() {
  return prisma.usuarios.findMany({ select: CAMPOS, orderBy: [{ nombre: "asc" }, { id: "asc" }] });
}

// Ejecuta una operación completa o nada. Las funciones de abajo reciben la transacción.
export function enTransaccion(operacion) {
  return prisma.$transaction(operacion);
}

// Bloquea a los administradores activos hasta el final de la transacción:
// si llegan dos cambios a la vez, el segundo espera y cuenta con el primero ya guardado.
export async function bloquearAdministradores(tx) {
  const filas = await tx.$queryRaw`SELECT id FROM usuarios WHERE rol = 'administrador' AND activo ORDER BY id FOR UPDATE`;
  return filas.map((fila) => fila.id);
}

export function existeUsuario(tx, id) {
  return tx.usuarios.findUnique({ where: { id }, select: { id: true } });
}

export function guardarRol(tx, id, rol) {
  return tx.usuarios.update({ where: { id }, data: { rol }, select: CAMPOS });
}
