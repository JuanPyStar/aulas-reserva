import { Estado, Franja } from "@prisma/client";
import prisma from "./prisma.js";

export const FRANJAS = Object.values(Franja);
export const ESTADOS = Object.values(Estado);

const CAMPOS = { id: true, aula_id: true, fecha: true, franja: true, personas: true, motivo: true, estado: true };
const POR_FECHA = [{ fecha: "asc" }, { franja: "asc" }, { id: "asc" }];

export function insertarReserva(datos) {
  return prisma.reservas.create({ data: datos, select: CAMPOS });
}

export function buscarReservasDe(usuarioId) {
  return prisma.reservas.findMany({
    where: { usuario_id: usuarioId },
    select: { ...CAMPOS, aula: { select: { nombre: true } } },
    orderBy: POR_FECHA,
  });
}

export function buscarReservasPorEstado(estado) {
  return prisma.reservas.findMany({
    where: { estado },
    select: { ...CAMPOS, aula: { select: { nombre: true } }, usuario: { select: { nombre: true, correo: true } } },
    orderBy: POR_FECHA,
  });
}

export function buscarReservaDe(usuarioId, id) {
  return prisma.reservas.findFirst({ where: { id, usuario_id: usuarioId }, select: { id: true } });
}

// Las condiciones van en el mismo UPDATE: si otra petición la decide a la vez, no se pisan.
// decidida_por y decidida_en no se tocan: los usa la tasa de aprobación (HU-19).
export function marcarCancelada(usuarioId, id, desde) {
  return prisma.reservas.update({
    where: { id, usuario_id: usuarioId, estado: { in: ["pendiente", "aprobada"] }, fecha: { gte: desde } },
    data: { estado: "cancelada" },
    select: CAMPOS,
  });
}
