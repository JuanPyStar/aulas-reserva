import { buscarAula } from "../datos/aulas.js";
import { buscarReservasDe, FRANJAS, insertarReserva } from "../datos/reservas.js";
import { ErrorApi } from "../middleware/errores.js";
import { esEnteroPositivo } from "./aulas.js";
import { fechaValida, hoyEnColombia } from "./fechas.js";

export async function misReservas(usuarioId) {
  const reservas = await buscarReservasDe(usuarioId);
  return reservas.map((reserva) => ({ ...reserva, fecha: reserva.fecha.toISOString().slice(0, 10) }));
}

export async function solicitarReserva(usuarioId, cuerpo) {
  const { aula_id, fecha, franja, personas } = cuerpo ?? {};
  const motivo = typeof cuerpo?.motivo === "string" ? cuerpo.motivo.trim() : "";

  if (!esEnteroPositivo(aula_id)) throw new ErrorApi(400, "Escoja un aula.");
  if (!fechaValida(fecha)) throw new ErrorApi(400, "Escoja una fecha válida.");
  if (fecha <= hoyEnColombia()) throw new ErrorApi(400, "La fecha debe ser posterior a hoy.");
  if (!FRANJAS.includes(franja)) throw new ErrorApi(400, "Escoja una franja válida.");
  if (!esEnteroPositivo(personas)) {
    throw new ErrorApi(400, "El número de personas debe ser un número entero mayor que 0.");
  }
  if (!motivo || motivo.length > 200) throw new ErrorApi(400, "Escriba el motivo (máximo 200 caracteres).");

  const aula = await buscarAula(aula_id);
  if (!aula) throw new ErrorApi(400, "El aula no existe.");
  if (!aula.activa) throw new ErrorApi(400, "El aula está desactivada y no se puede reservar.");
  if (personas > aula.capacidad) {
    throw new ErrorApi(400, `El aula ${aula.nombre} tiene capacidad para ${aula.capacidad} personas.`);
  }

  try {
    const reserva = await insertarReserva({
      usuario_id: usuarioId, aula_id, fecha: new Date(fecha), franja, personas, motivo,
    });
    return { ...reserva, fecha };
  } catch (error) {
    // RN-02 la decide el índice único: consultar antes no sirve si dos personas la piden a la vez.
    if (error.code === "P2002") throw new ErrorApi(409, "El aula ya está reservada en esa fecha y franja.");
    throw error;
  }
}
