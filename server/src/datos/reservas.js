import { Estado, Franja } from "@prisma/client";
import prisma from "./prisma.js";

export const FRANJAS = Object.values(Franja);
export const ESTADOS = Object.values(Estado);

const CAMPOS = { id: true, aula_id: true, fecha: true, franja: true, personas: true, motivo: true, estado: true };
const POR_FECHA = [{ fecha: "asc" }, { franja: "asc" }, { id: "asc" }];

// Anota en el historial el estado con que quedó la reserva (HU-16), en la misma transacción que la cambia.
async function anotarCambio(tx, reserva, usuarioId) {
  await tx.cambios_reserva.create({ data: { reserva_id: reserva.id, estado: reserva.estado, usuario_id: usuarioId } });
  return reserva;
}

export function buscarCambios(reservaId) {
  return prisma.cambios_reserva.findMany({
    where: { reserva_id: reservaId },
    select: { id: true, estado: true, motivo: true, creado_en: true, usuario: { select: { nombre: true } } },
    orderBy: { id: "asc" },
  });
}

// Las reservas de esa persona que esperan decisión, desde esa fecha.
// Bloquea su fila: dos solicitudes suyas a la vez se cuentan una después de la otra.
export async function contarPendientes(tx, usuarioId, desde) {
  await tx.$queryRaw`SELECT id FROM usuarios WHERE id = ${usuarioId} FOR NO KEY UPDATE`;
  return tx.reservas.count({ where: { usuario_id: usuarioId, estado: "pendiente", fecha: { gte: desde } } });
}

export async function insertarReserva(tx, datos) {
  return anotarCambio(tx, await tx.reservas.create({ data: datos, select: CAMPOS }), datos.usuario_id);
}

export function buscarReservasDe(usuarioId) {
  return prisma.reservas.findMany({
    where: { usuario_id: usuarioId },
    // Un cambio con motivo es el que hizo un administrador por un bloqueo (HU-15).
    select: { ...CAMPOS, aula: { select: { nombre: true } }, cambios: { select: { usuario_id: true, motivo: true, creado_en: true } } },
    orderBy: POR_FECHA,
  });
}

// Las de esa persona que otra cambió después de ese momento.
export function contarCambiadas(usuarioId, desde) {
  return prisma.reservas.count({
    where: { usuario_id: usuarioId, cambios: { some: { usuario_id: { not: usuarioId }, creado_en: { gt: desde } } } },
  });
}

export function contarSolicitadas(desde) {
  return prisma.reservas.count({ where: { estado: "pendiente", creado_en: { gt: desde } } });
}

export function buscarReservasPorEstado(estado) {
  return prisma.reservas.findMany({
    where: { estado },
    select: { ...CAMPOS, creado_en: true, aula: { select: { nombre: true } }, usuario: { select: { nombre: true, correo: true } } },
    orderBy: POR_FECHA,
  });
}

// Las franjas que RN-02 no deja reservar: las que tienen una reserva pendiente o aprobada.
export async function buscarOcupadas(aulaId, fecha) {
  const reservas = await prisma.reservas.findMany({
    where: { aula_id: aulaId, fecha, estado: { in: ["pendiente", "aprobada"] } },
    select: { franja: true },
  });
  return reservas.map(({ franja }) => franja);
}

export function buscarReserva(filtro, tx = prisma) {
  return tx.reservas.findFirst({ where: filtro, select: { id: true, estado: true, aula_id: true, fecha: true } });
}

// Solo si sigue pendiente, en el mismo UPDATE: de dos decisiones a la vez, vale la primera.
// `desde` es la fecha mínima de la reserva; sin ella, cualquiera.
export async function guardarDecision(tx, id, estado, administradorId, desde) {
  return anotarCambio(tx, await tx.reservas.update({
    where: { id, estado: "pendiente", fecha: { gte: desde } },
    data: { estado, decidida_por: administradorId, decidida_en: new Date() },
    select: { ...CAMPOS, decidida_por: true, decidida_en: true },
  }), administradorId);
}

// Las condiciones van en el mismo UPDATE: si otra petición la decide a la vez, no se pisan.
// decidida_por y decidida_en no se tocan: los usa la tasa de aprobación (HU-19).
export function marcarCancelada(usuarioId, id, desde) {
  return prisma.$transaction(async (tx) => anotarCambio(tx, await tx.reservas.update({
    where: { id, usuario_id: usuarioId, estado: { in: ["pendiente", "aprobada"] }, fecha: { gte: desde } },
    data: { estado: "cancelada" },
    select: CAMPOS,
  }), usuarioId));
}
