import prisma from "./prisma.js";

const CAMPOS = { id: true, nombre: true, capacidad: true, ubicacion: true, activa: true };

export function buscarAulas() {
  return prisma.aulas.findMany({ select: CAMPOS, orderBy: { nombre: "asc" } });
}

export function buscarAula(id) {
  return prisma.aulas.findUnique({ where: { id }, select: CAMPOS });
}

// Lee el aula y no deja que cambie ni que se bloquee hasta el final de la transacción.
// FOR SHARE hace esperar a esos cambios (ver insertarBloqueo), pero no a otras reservas.
export async function fijarAula(tx, id) {
  const [aula] = await tx.$queryRaw`SELECT nombre, capacidad, activa FROM aulas WHERE id = ${id} FOR SHARE`;
  return aula;
}

// El índice único distingue mayúsculas; para el usuario «a103» y «A103» son la misma aula.
// Prisma compara con ILIKE: sin la barra, «_» y «%» valdrían por cualquier texto.
export function buscarPorNombre(nombre, excepto) {
  const literal = nombre.replace(/[\\%_]/g, "\\$&");
  return prisma.aulas.findFirst({
    where: { nombre: { equals: literal, mode: "insensitive" }, NOT: excepto ? { id: excepto } : undefined },
    select: { id: true },
  });
}

export function insertarAula(datos) {
  return prisma.aulas.create({ data: datos, select: CAMPOS });
}

export function guardarAula(id, datos) {
  return prisma.aulas.update({ where: { id }, data: datos, select: CAMPOS });
}
