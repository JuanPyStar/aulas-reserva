import { ErrorApi } from "../middleware/errores.js";

export function validarReserva({ fecha, hoy, personas, capacidad, motivo, aulaActiva }) {
  if (!aulaActiva) throw new ErrorApi(400, "El aula está desactivada.");
  if (typeof fecha !== "string" || fecha <= hoy) {
    throw new ErrorApi(400, "La fecha debe ser posterior a hoy.");
  }
  if (!Number.isInteger(personas) || personas <= 0) {
    throw new ErrorApi(400, "Las personas deben ser un número entero mayor que 0.");
  }
  if (personas > capacidad) {
    throw new ErrorApi(400, "Las personas superan la capacidad del aula.");
  }
  if (typeof motivo !== "string" || !motivo.trim()) {
    throw new ErrorApi(400, "Debe indicar el motivo.");
  }
}

export function validarOcupacionActiva(reservaActiva) {
  if (reservaActiva) throw new ErrorApi(409, "El aula ya está reservada en esa franja.");
}

export function decidirReserva(estadoActual, decision) {
  if (estadoActual !== "pendiente") {
    throw new ErrorApi(409, "La reserva ya fue decidida.");
  }
  if (!["aprobada", "rechazada"].includes(decision)) {
    throw new ErrorApi(400, "La decisión debe ser aprobada o rechazada.");
  }
  return { estado: decision, decidida_en: new Date() };
}

export function cancelarReserva({ estadoActual, fecha, hoy }) {
  if (!["pendiente", "aprobada"].includes(estadoActual)) {
    throw new ErrorApi(409, "La reserva no se puede cancelar.");
  }
  if (fecha < hoy) throw new ErrorApi(400, "No se puede cancelar una reserva cuya fecha ya pasó.");
  return { estado: "cancelada" };
}
