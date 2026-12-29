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
