import prisma from "./prisma.js";

const CAMPOS = { id: true, aula_id: true, desde: true, hasta: true, motivo: true, aula: { select: { nombre: true } } };

// Los que no han terminado en esa fecha.
export function buscarBloqueosDesde(fecha) {
  return prisma.bloqueos.findMany({
    where: { hasta: { gte: fecha } },
    select: CAMPOS,
    orderBy: [{ desde: "asc" }, { id: "asc" }],
  });
}

export function buscarBloqueo(aulaId, fecha, tx = prisma) {
  return tx.bloqueos.findFirst({
    where: { aula_id: aulaId, desde: { lte: fecha }, hasta: { gte: fecha } },
    select: { id: true },
  });
}

// Guarda el bloqueo y devuelve las reservas activas que quedan dentro.
// FOR UPDATE espera a las reservas del aula que se estén guardando (ver insertarReserva): ninguna queda sin contar.
export function insertarBloqueo(datos) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM aulas WHERE id = ${datos.aula_id} FOR UPDATE`;
    const bloqueo = await tx.bloqueos.create({ data: datos, select: CAMPOS });
    const afectadas = await tx.reservas.findMany({
      where: {
        aula_id: datos.aula_id,
        fecha: { gte: datos.desde, lte: datos.hasta },
        estado: { in: ["pendiente", "aprobada"] },
      },
      select: { id: true, fecha: true, franja: true, estado: true, usuario: { select: { nombre: true, correo: true } } },
      orderBy: [{ fecha: "asc" }, { franja: "asc" }],
    });
    return { bloqueo, afectadas };
  });
}

export function borrarBloqueo(id) {
  return prisma.bloqueos.delete({ where: { id }, select: { id: true } });
}
