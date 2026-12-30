import { Franja } from "@prisma/client";
import prisma from "./prisma.js";

export const FRANJAS = Object.values(Franja);

const CAMPOS = { id: true, aula_id: true, fecha: true, franja: true, personas: true, motivo: true, estado: true };

export function insertarReserva(datos) {
  return prisma.reservas.create({ data: datos, select: CAMPOS });
}
