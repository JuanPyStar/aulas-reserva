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

const activasDe = ({ aula_id, desde, hasta }) => ({
  aula_id, fecha: { gte: desde, lte: hasta }, estado: { in: ["pendiente", "aprobada"] },
});

// Las reservas pendientes o aprobadas que quedan dentro de un bloqueo.
export function buscarAfectadas(bloqueo, tx = prisma) {
  return tx.reservas.findMany({
    where: activasDe(bloqueo),
    select: { id: true, fecha: true, franja: true, estado: true, usuario: { select: { nombre: true, correo: true } } },
    orderBy: [{ fecha: "asc" }, { franja: "asc" }],
  });
}

// Guarda el bloqueo y devuelve las reservas activas que quedan dentro.
// FOR UPDATE espera a las reservas del aula que se estén guardando (ver insertarReserva): ninguna queda sin contar.
export function insertarBloqueo(datos) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM aulas WHERE id = ${datos.aula_id} FOR UPDATE`;
    const bloqueo = await tx.bloqueos.create({ data: datos, select: CAMPOS });
    return { ...bloqueo, afectadas: await buscarAfectadas(bloqueo, tx) };
  });
}

// Cancela las afectadas desde esa fecha y lo anota en su historial. Devuelve null si el bloqueo no existe.
// decidida_por y decidida_en no se tocan, igual que al cancelar una propia (HU-19).
export function cancelarAfectadas(id, administradorId, desde) {
  return prisma.$transaction(async (tx) => {
    const bloqueo = await tx.bloqueos.findUnique({ where: { id }, select: CAMPOS });
    if (!bloqueo) return null;
    const canceladas = await tx.reservas.updateManyAndReturn({
      where: { AND: [activasDe(bloqueo), { fecha: { gte: desde } }] },
      data: { estado: "cancelada" },
      select: { id: true },
    });
    await tx.cambios_reserva.createMany({
      data: canceladas.map((reserva) => ({
        reserva_id: reserva.id, estado: "cancelada", usuario_id: administradorId, motivo: `Mantenimiento: ${bloqueo.motivo}`,
      })),
    });
    return canceladas.length;
  });
}

export function borrarBloqueo(id) {
  return prisma.bloqueos.delete({ where: { id }, select: { id: true } });
}
