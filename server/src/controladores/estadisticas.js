import { aprobacion, csvDeReservas, excelDeReservas, ocupacion, porDia, top } from "../servicios/estadisticas.js";

export async function verOcupacion(req, res) {
  res.json(await ocupacion(req.query));
}

export async function verPorDia(req, res) {
  res.json(await porDia(req.query));
}

export async function verAprobacion(req, res) {
  res.json(await aprobacion(req.query));
}

export async function verTop(req, res) {
  res.json(await top(req.query));
}

export async function exportarExcel(req, res) {
  const libro = await excelDeReservas(req.query);
  res.type("xlsx").set("Content-Disposition", `attachment; filename="estadisticas_${req.query.desde}_a_${req.query.hasta}.xlsx"`).send(libro);
}

export async function exportar(req, res) {
  const csv = await csvDeReservas(req.query);
  res.type("text/csv").set("Content-Disposition", `attachment; filename="estadisticas_${req.query.desde}_a_${req.query.hasta}.csv"`).send(csv);
}
