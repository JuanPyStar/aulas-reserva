import { Franja } from "@prisma/client";
import prisma from "./prisma.js";

export const FRANJAS = Object.values(Franja);

const CAMPOS = { id: true, aula_id: true, fecha: true, franja: true, personas: true, motivo: true, estado: true };

export function insertarReserva(datos) {
  return prisma.reservas.create({ data: datos, select: CAMPOS });
}

export function buscarReservasDe(usuarioId) {
  return prisma.reservas.findMany({
    where: { usuario_id: usuarioId },
    select: { ...CAMPOS, aula: { select: { nombre: true } } },
    orderBy: [{ fecha: "asc" }, { franja: "asc" }, { id: "asc" }],
  });
}
