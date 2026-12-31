import {
  buscarAprobadasConAula, buscarAprobadasConPersona, buscarDecididas, buscarFechasAprobadas, buscarNombresDeAulas,
} from "../datos/estadisticas.js";
import { FRANJAS } from "../datos/reservas.js";
import { ErrorApi } from "../middleware/errores.js";
import { fechaValida } from "./fechas.js";

const DIA_MS = 86400000;
// Un año bisiesto. Sin límite, un rango de siglos ocupa el servidor varios segundos.
const DIAS_MAXIMOS = 366;

function rango(query) {
  const desde = query.desde;
  const hasta = query.hasta;
  if (!desde || !hasta || !fechaValida(desde) || !fechaValida(hasta)) {
    throw new ErrorApi(400, "Debe indicar desde y hasta con formato AAAA-MM-DD.");
  }
  if (desde > hasta) throw new ErrorApi(400, "Desde no puede ser mayor que hasta.");
  const inicio = new Date(`${desde}T00:00:00.000Z`);
  const diaSiguiente = new Date(`${hasta}T00:00:00.000Z`);
  diaSiguiente.setUTCDate(diaSiguiente.getUTCDate() + 1);
  const dias = Math.round((diaSiguiente.getTime() - inicio.getTime()) / DIA_MS);
  if (dias > DIAS_MAXIMOS) throw new ErrorApi(400, `El rango no puede pasar de ${DIAS_MAXIMOS} días.`);
  return { desde: inicio, hasta: new Date(diaSiguiente.getTime() - 1), dias };
}

function rangoColombia(desde, hasta) {
  const inicio = new Date(`${desde}T05:00:00.000Z`);
  const diaSiguiente = new Date(`${hasta}T05:00:00.000Z`);
  diaSiguiente.setUTCDate(diaSiguiente.getUTCDate() + 1);
  return { gte: inicio, lte: new Date(diaSiguiente.getTime() - 1) };
}

function fechaIso(valor) {
  return valor instanceof Date ? valor.toISOString().slice(0, 10) : String(valor).slice(0, 10);
}

export async function ocupacion(query) {
  const { desde, hasta, dias } = rango(query);
  const reservas = await buscarAprobadasConAula(desde, hasta);
  const aulasRegistradas = await buscarNombresDeAulas();

  const aulas = new Map(aulasRegistradas.map((aula) => [
    aula.id,
    { id: aula.id, nombre: aula.nombre, total: 0, franjas: new Map() },
  ]));
  for (const reserva of reservas) {
    if (!aulas.has(reserva.aula_id)) {
      aulas.set(reserva.aula_id, { id: reserva.aula_id, nombre: reserva.aula.nombre, total: 0, franjas: new Map() });
    }
    const aula = aulas.get(reserva.aula_id);
    aula.total += 1;
    aula.franjas.set(reserva.franja, (aula.franjas.get(reserva.franja) || 0) + 1);
  }

  const datos = [...aulas.values()].map((aula) => ({
    id: aula.id,
    nombre: aula.nombre,
    porcentaje: dias * 7 ? Math.round((aula.total / (dias * 7)) * 1000) / 10 : 0,
    franjas: FRANJAS.map((franja) => ({
      franja,
      reservas: aula.franjas.get(franja) || 0,
      porcentaje: Math.round((((aula.franjas.get(franja) || 0) / dias) * 100) * 10) / 10,
    })),
  })).sort((a, b) => b.porcentaje - a.porcentaje);

  return { desde: fechaIso(desde), hasta: fechaIso(hasta), dias, aulas: datos };
}

export async function porDia(query) {
  const { desde, hasta } = rango(query);
  const reservas = await buscarFechasAprobadas(desde, hasta);
  const conteos = new Map();
  for (const reserva of reservas) {
    const dia = fechaIso(reserva.fecha);
    conteos.set(dia, (conteos.get(dia) || 0) + 1);
  }

  const dias = [];
  for (let fecha = new Date(desde); fecha <= hasta; fecha = new Date(fecha.getTime() + DIA_MS)) {
    const dia = fecha.toISOString().slice(0, 10);
    dias.push({ fecha: dia, reservas: conteos.get(dia) || 0 });
  }
  return { desde: fechaIso(desde), hasta: fechaIso(hasta), dias };
}

// Una cancelada con decisión fue aprobada antes (HU-19).
export async function aprobacion(query) {
  const { desde, hasta } = rango(query);
  const reservas = await buscarDecididas(rangoColombia(query.desde, query.hasta));
  const decididas = reservas.length;
  const fechas = { desde: fechaIso(desde), hasta: fechaIso(hasta) };
  if (!decididas) return { ...fechas, decididas: 0, aprobadas: 0, porcentaje: null, mensaje: "Sin datos" };
  const aprobadas = reservas.filter((reserva) => reserva.estado === "aprobada" || reserva.estado === "cancelada").length;
  return { ...fechas, decididas, aprobadas, porcentaje: Math.round((aprobadas / decididas) * 1000) / 10 };
}

export async function top(query) {
  const { desde, hasta } = rango(query);
  const reservas = await buscarAprobadasConPersona(desde, hasta);

  const contar = (campo) => {
    const conteos = new Map();
    for (const reserva of reservas) {
      const item = reserva[campo];
      const anterior = conteos.get(item.id) || { id: item.id, nombre: item.nombre, cantidad: 0 };
      anterior.cantidad += 1;
      conteos.set(item.id, anterior);
    }
    return [...conteos.values()].sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre)).slice(0, 5);
  };

  return { desde: fechaIso(desde), hasta: fechaIso(hasta), personas: contar("usuario"), aulas: contar("aula") };
}

function protegerCsv(valor) {
  const texto = String(valor ?? "");
  return /^[=+@-]/.test(texto) ? `'${texto}` : texto;
}

function celdaCsv(valor) {
  const texto = protegerCsv(valor).replaceAll('"', '""');
  return `"${texto}"`;
}

// Con la marca \uFEFF, Excel reconoce las tildes.
export async function csvDeReservas(query) {
  const { desde, hasta } = rango(query);
  const reservas = await buscarAprobadasConPersona(desde, hasta);
  const filas = [
    ["fecha", "aula", "franja", "persona", "personas", "estado"].map(celdaCsv).join(","),
    ...reservas.map((reserva) => [
      fechaIso(reserva.fecha), reserva.aula.nombre, reserva.franja,
      reserva.usuario.nombre, reserva.personas, reserva.estado,
    ].map(celdaCsv).join(",")),
  ];
  return `\uFEFF${filas.join("\r\n")}`;
}
