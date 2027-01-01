import { buscarAula } from "../datos/aulas.js";
import { borrarBloqueo, buscarAfectadas, buscarBloqueosDesde, cancelarAfectadas, insertarBloqueo } from "../datos/bloqueos.js";
import { ErrorApi } from "../middleware/errores.js";
import { esEnteroPositivo } from "./aulas.js";
import { fechaValida, hoyEnColombia } from "./fechas.js";

const soloFecha = (fecha) => fecha.toISOString().slice(0, 10);
const conFechas = (bloqueo) => ({
  ...bloqueo,
  desde: soloFecha(bloqueo.desde),
  hasta: soloFecha(bloqueo.hasta),
  afectadas: bloqueo.afectadas.map((reserva) => ({ ...reserva, fecha: soloFecha(reserva.fecha) })),
});

export async function listarBloqueos() {
  const hoy = new Date(hoyEnColombia());
  const bloqueos = await buscarBloqueosDesde(hoy);
  // Sin las de días que ya pasaron: esas ya no se cancelan.
  return Promise.all(bloqueos.map(async (bloqueo) => conFechas({
    ...bloqueo, afectadas: await buscarAfectadas({ ...bloqueo, desde: bloqueo.desde > hoy ? bloqueo.desde : hoy }),
  })));
}

// HU-15. Las reservas que ya existían se informan. Cancelarlas es otro paso, para que el administrador las vea antes.
export async function bloquearAula(administradorId, cuerpo) {
  const { aula_id, desde, hasta } = cuerpo ?? {};
  const motivo = typeof cuerpo?.motivo === "string" ? cuerpo.motivo.trim() : "";

  if (!esEnteroPositivo(aula_id)) throw new ErrorApi(400, "Escoja un aula.");
  if (!fechaValida(desde) || !fechaValida(hasta)) throw new ErrorApi(400, "Escoja las dos fechas.");
  if (desde > hasta) throw new ErrorApi(400, "La fecha inicial no puede ser posterior a la final.");
  if (desde < hoyEnColombia()) throw new ErrorApi(400, "El bloqueo no puede empezar antes de hoy.");
  if (!motivo || motivo.length > 200) throw new ErrorApi(400, "Escriba el motivo (máximo 200 caracteres).");
  if (!(await buscarAula(aula_id))) throw new ErrorApi(400, "El aula no existe.");

  return conFechas(await insertarBloqueo({
    aula_id, desde: new Date(desde), hasta: new Date(hasta), motivo, creado_por: administradorId,
  }));
}

export async function cancelarPorBloqueo(administradorId, id) {
  if (!esEnteroPositivo(id)) throw new ErrorApi(400, "El bloqueo indicado no es válido.");
  const canceladas = await cancelarAfectadas(id, administradorId, new Date(hoyEnColombia()));
  if (canceladas === null) throw new ErrorApi(404, "El bloqueo no existe.");
  return { canceladas };
}

export async function quitarBloqueo(id) {
  if (!esEnteroPositivo(id)) throw new ErrorApi(400, "El bloqueo indicado no es válido.");
  try {
    await borrarBloqueo(id);
  } catch (error) {
    if (error.code === "P2025") throw new ErrorApi(404, "El bloqueo no existe.");
    throw error;
  }
}
