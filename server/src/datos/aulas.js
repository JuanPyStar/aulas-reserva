import prisma from "./prisma.js";

export function buscarAulas() {
  return prisma.aulas.findMany({
    select: { id: true, nombre: true, capacidad: true, activa: true },
    orderBy: { nombre: "asc" },
  });
}
