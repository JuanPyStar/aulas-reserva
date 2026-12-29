import { Router } from "express";
import prisma from "../datos/prisma.js";
import { ErrorApi } from "../middleware/errores.js";
import { exigirRol } from "../middleware/permisos.js";

const rutas = Router();
const FRANJAS = ["F06_08", "F08_10", "F10_12", "F14_16", "F16_18", "F18_20", "F20_22"];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const DIA_MS = 86400000;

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
  return {
    desde: inicio,
    hasta: new Date(diaSiguiente.getTime() - 1),
    dias: Math.round((diaSiguiente.getTime() - inicio.getTime()) / DIA_MS),
  };
}

function fechaValida(valor) {
  if (!FECHA.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00.000Z`);
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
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

rutas.get("/ocupacion", exigirRol("docente", "administrador"), async (req, res) => {
  const { desde, hasta, dias } = rango(req.query);
  const reservas = await prisma.reservas.findMany({
    where: { estado: "aprobada", fecha: { gte: desde, lte: hasta } },
    include: { aula: { select: { id: true, nombre: true } } },
  });
  const aulasRegistradas = await prisma.aulas.findMany({
    select: { id: true, nombre: true },
    orderBy: { nombre: "asc" },
  });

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

  res.json({ desde: fechaIso(desde), hasta: fechaIso(hasta), dias, aulas: datos });
});

rutas.get("/por-dia", exigirRol("docente", "administrador"), async (req, res) => {
  const { desde, hasta } = rango(req.query);
  const reservas = await prisma.reservas.findMany({
    where: { estado: "aprobada", fecha: { gte: desde, lte: hasta } },
    select: { fecha: true },
  });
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
  res.json({ desde: fechaIso(desde), hasta: fechaIso(hasta), dias });
});

rutas.get("/aprobacion", exigirRol("administrador"), async (req, res) => {
  const { desde, hasta } = rango(req.query);
  const reservas = await prisma.reservas.findMany({
    where: { decidida_en: rangoColombia(req.query.desde, req.query.hasta) },
    select: { estado: true },
  });
  const decididas = reservas.length;
  if (!decididas) return res.json({ desde: fechaIso(desde), hasta: fechaIso(hasta), decididas: 0, aprobadas: 0, porcentaje: null, mensaje: "Sin datos" });
  const aprobadas = reservas.filter((reserva) => reserva.estado === "aprobada" || reserva.estado === "cancelada").length;
  res.json({
    desde: fechaIso(desde),
    hasta: fechaIso(hasta),
    decididas,
    aprobadas,
    porcentaje: Math.round((aprobadas / decididas) * 1000) / 10,
  });
});

rutas.get("/top", exigirRol("administrador"), async (req, res) => {
  const { desde, hasta } = rango(req.query);
  const reservas = await prisma.reservas.findMany({
    where: { estado: "aprobada", fecha: { gte: desde, lte: hasta } },
    include: {
      usuario: { select: { id: true, nombre: true } },
      aula: { select: { id: true, nombre: true } },
    },
  });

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

  res.json({ desde: fechaIso(desde), hasta: fechaIso(hasta), personas: contar("usuario"), aulas: contar("aula") });
});

function protegerCsv(valor) {
  const texto = String(valor ?? "");
  return /^[=+@-]/.test(texto) ? `'${texto}` : texto;
}

function celdaCsv(valor) {
  const texto = protegerCsv(valor).replaceAll('"', '""');
  return `"${texto}"`;
}

rutas.get("/exportar.csv", exigirRol("administrador"), async (req, res) => {
  const { desde, hasta } = rango(req.query);
  const reservas = await prisma.reservas.findMany({
    where: { estado: "aprobada", fecha: { gte: desde, lte: hasta } },
    include: { usuario: { select: { nombre: true } }, aula: { select: { nombre: true } } },
    orderBy: [{ fecha: "asc" }, { franja: "asc" }],
  });
  const filas = [
    ["fecha", "aula", "franja", "persona", "personas", "estado"].map(celdaCsv).join(","),
    ...reservas.map((reserva) => [
      fechaIso(reserva.fecha), reserva.aula.nombre, reserva.franja,
      reserva.usuario.nombre, reserva.personas, reserva.estado,
    ].map(celdaCsv).join(",")),
  ];
  res.type("text/csv").set("Content-Disposition", 'attachment; filename="estadisticas.csv"').send(`\uFEFF${filas.join("\r\n")}`);
});

export default rutas;
