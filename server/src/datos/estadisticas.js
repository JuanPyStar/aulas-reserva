import prisma from "./prisma.js";

const aprobadas = (desde, hasta) => ({ estado: "aprobada", fecha: { gte: desde, lte: hasta } });

export function buscarAprobadasConAula(desde, hasta) {
  return prisma.reservas.findMany({
    where: aprobadas(desde, hasta),
    include: { aula: { select: { id: true, nombre: true } } },
  });
}

export function buscarNombresDeAulas() {
  return prisma.aulas.findMany({ select: { id: true, nombre: true }, orderBy: { nombre: "asc" } });
}

export function buscarFechasAprobadas(desde, hasta) {
  return prisma.reservas.findMany({ where: aprobadas(desde, hasta), select: { fecha: true } });
}

export function buscarDecididas(rango) {
  return prisma.reservas.findMany({ where: { decidida_en: rango }, select: { estado: true } });
}

// Todas las del rango, en cualquier estado, para el detalle del CSV.
export function buscarReservasDelRango(desde, hasta) {
  return prisma.reservas.findMany({
    where: { fecha: { gte: desde, lte: hasta } },
    include: { usuario: { select: { nombre: true, correo: true } }, aula: { select: { nombre: true } } },
    orderBy: [{ fecha: "asc" }, { franja: "asc" }, { id: "asc" }],
  });
}

export function buscarAprobadasConPersona(desde, hasta) {
  return prisma.reservas.findMany({
    where: aprobadas(desde, hasta),
    include: { usuario: { select: { id: true, nombre: true } }, aula: { select: { id: true, nombre: true } } },
    orderBy: [{ fecha: "asc" }, { franja: "asc" }],
  });
}
