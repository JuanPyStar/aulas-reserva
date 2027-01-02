import { fijarAula } from "../datos/aulas.js";
import { buscarBloqueo } from "../datos/bloqueos.js";
import {
  buscarCambios, buscarReserva, buscarReservasDe, buscarReservasPorEstado, contarCambiadas, contarPendientes, contarSolicitadas,
  ESTADOS, FRANJAS, guardarDecision, insertarReserva, marcarCancelada,
} from "../datos/reservas.js";
import { enTransaccion, guardarVistas } from "../datos/usuarios.js";
import { ErrorApi } from "../middleware/errores.js";
import { esEnteroPositivo } from "./aulas.js";
import { fechaValida, hoyEnColombia } from "./fechas.js";

// Para que una persona no aparte todas las franjas (decisión 11).
const MAXIMO_PENDIENTES = 20;

// La fecha se envía como AAAA-MM-DD, sin hora.
const conFecha = (reserva) => ({ ...reserva, fecha: reserva.fecha.toISOString().slice(0, 10) });

// `nueva`: otra persona la cambió después de la última vez que se vio esta lista.
export async function misReservas(usuario) {
  return (await buscarReservasDe(usuario.id)).map(({ cambios, ...reserva }) => ({
    ...conFecha(reserva),
    motivo_cancelacion: cambios.find(({ motivo }) => motivo)?.motivo ?? null,
    nueva: cambios.some(({ usuario_id, creado_en }) => usuario_id !== usuario.id && creado_en > usuario.mias_vistas_en),
  }));
}

// `nueva`: está pendiente y llegó después de la última vez que este administrador vio las pendientes.
export async function listarReservas(usuario, estado) {
  if (!ESTADOS.includes(estado)) throw new ErrorApi(400, "Indique un estado válido.");
  return (await buscarReservasPorEstado(estado)).map((reserva) => ({
    ...conFecha(reserva), nueva: estado === "pendiente" && reserva.creado_en > usuario.pendientes_vistas_en,
  }));
}

// Cuántas reservas sin ver tiene cada pantalla, para el punto del menú.
export async function novedades(usuario) {
  const [mias, pendientes] = await Promise.all([
    contarCambiadas(usuario.id, usuario.mias_vistas_en),
    usuario.rol === "administrador" ? contarSolicitadas(usuario.pendientes_vistas_en) : 0,
  ]);
  return { mias, pendientes };
}

export async function marcarVistas(usuario, lista) {
  if (lista !== "mias" && lista !== "pendientes") throw new ErrorApi(400, "Indique una lista válida.");
  return novedades(await guardarVistas(usuario.id, `${lista}_vistas_en`));
}

// HU-16. Del cambio más antiguo al más reciente.
export async function historialDeReserva(id) {
  if (!esEnteroPositivo(id)) throw new ErrorApi(400, "La reserva indicada no es válida.");
  if (!(await buscarReserva({ id }))) throw new ErrorApi(404, "La reserva no existe.");
  return buscarCambios(id);
}

// RN-05: queda registrado quién decidió y cuándo. Una de un día que ya pasó, o de un aula que no se puede usar, solo se puede rechazar.
export async function decidirReserva(administradorId, id, estado) {
  if (!esEnteroPositivo(id)) throw new ErrorApi(400, "La reserva indicada no es válida.");
  if (estado !== "aprobada" && estado !== "rechazada") {
    throw new ErrorApi(400, "La decisión debe ser aprobada o rechazada.");
  }
  const desde = estado === "aprobada" ? new Date(hoyEnColombia()) : undefined;
  try {
    return conFecha(await enTransaccion(async (tx) => {
      const reserva = estado === "aprobada" && (await buscarReserva({ id }, tx));
      // El aula se fija antes de tocar la reserva: un bloqueo que llegue a la vez espera.
      const aula = reserva && (await fijarAula(tx, reserva.aula_id));
      const decidida = await guardarDecision(tx, id, estado, administradorId, desde);
      // Un error aquí deshace también la decisión.
      if (aula && !aula.activa) throw new ErrorApi(409, "El aula está desactivada: la reserva solo se puede rechazar.");
      if (aula && (await buscarBloqueo(reserva.aula_id, reserva.fecha, tx))) {
        throw new ErrorApi(409, "El aula está bloqueada por mantenimiento en esa fecha: la reserva solo se puede rechazar.");
      }
      return decidida;
    }));
  } catch (error) {
    if (error.code !== "P2025") throw error;
    const reserva = await buscarReserva({ id });
    if (!reserva) throw new ErrorApi(404, "La reserva no existe.");
    if (reserva.estado === "pendiente") throw new ErrorApi(409, "La fecha de la reserva ya pasó: solo se puede rechazar.");
    throw new ErrorApi(409, "La reserva ya no está pendiente.");
  }
}

// RN-06. El mismo día todavía se puede cancelar.
export async function cancelarReserva(usuarioId, id) {
  if (!esEnteroPositivo(id)) throw new ErrorApi(400, "La reserva indicada no es válida.");
  try {
    return conFecha(await marcarCancelada(usuarioId, id, new Date(hoyEnColombia())));
  } catch (error) {
    if (error.code !== "P2025") throw error;
    // Una reserva ajena responde igual que una que no existe.
    if (!(await buscarReserva({ id, usuario_id: usuarioId }))) throw new ErrorApi(404, "La reserva no existe.");
    throw new ErrorApi(409, "Solo se puede cancelar una reserva pendiente o aprobada cuya fecha no haya pasado.");
  }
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

  try {
    return conFecha(await enTransaccion(async (tx) => {
      const aula = await fijarAula(tx, aula_id);
      if (!aula) throw new ErrorApi(400, "El aula no existe.");
      if (!aula.activa) throw new ErrorApi(400, "El aula está desactivada y no se puede reservar.");
      if (personas > aula.capacidad) {
        throw new ErrorApi(400, `El aula ${aula.nombre} tiene capacidad para ${aula.capacidad} personas.`);
      }
      if (await buscarBloqueo(aula_id, new Date(fecha), tx)) {
        throw new ErrorApi(409, "El aula está bloqueada por mantenimiento en esa fecha.");
      }
      if ((await contarPendientes(tx, usuarioId, new Date(hoyEnColombia()))) >= MAXIMO_PENDIENTES) {
        throw new ErrorApi(409, `Ya tiene ${MAXIMO_PENDIENTES} reservas pendientes. Espere a que se decidan o cancele alguna.`);
      }
      return insertarReserva(tx, { usuario_id: usuarioId, aula_id, fecha: new Date(fecha), franja, personas, motivo });
    }));
  } catch (error) {
    // RN-02 la decide el índice único: consultar antes no sirve si dos personas la piden a la vez.
    if (error.code === "P2002") throw new ErrorApi(409, "El aula ya está reservada en esa fecha y franja.");
    throw error;
  }
}
