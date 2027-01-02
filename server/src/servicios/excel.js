import writeExcelFile from "write-excel-file/node";
import { convertDateToSerialNumber } from "write-excel-file/utility";
import { conGraficos } from "./graficos.js";

// Los mismos colores de la aplicación, en claro (client/src/estilos.css).
const TEXTO = "#3c3c3b";
const SUAVE = "#626260";
const FONDO = "#f5f5f4";
const ROJO = "#b8040f";
const ESTADOS = {
  aprobada: { textColor: "#17663a", backgroundColor: "#e8f5ec" },
  pendiente: { textColor: "#7a4b00", backgroundColor: "#fff4dc" },
  rechazada: { textColor: "#a4000c", backgroundColor: "#fdecec" },
  cancelada: { textColor: SUAVE, backgroundColor: FONDO },
};
const LINEA = { bottomBorderColor: "#e5e5e3", bottomBorderStyle: "thin" };
// Deja un espacio blanco entre las casillas, como en la pantalla.
const SEPARADA = { borderColor: "#ffffff", borderStyle: "thick" };
const COLUMNAS = 9;
const ALTO_GRAFICO = 12;

const fechaLarga = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "UTC" });
const decimal = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });

const celda = (value, estilo) => ({ value, textColor: TEXTO, alignVertical: "center", ...estilo });
// Una celda que ocupa varias columnas. Excel ignora las siguientes, pero deben existir.
const ancha = (value, columnas, estilo) => [celda(value, { columnSpan: columnas, ...estilo }), ...Array(columnas - 1).fill(null)];
const fila = (...celdas) => [null, ...celdas.flat()];
const titulo = (value, columnas = COLUMNAS) => ancha(value, columnas, { fontSize: 14, fontWeight: "bold", height: 26 });
const nota = (value) => ancha(value, COLUMNAS, { textColor: SUAVE, height: 20 });
const encabezado = (value) => celda(value, { fontWeight: "bold", textColor: "#ffffff", backgroundColor: ROJO, height: 26, indent: 1 });
const dato = (value, estilo) => celda(value, { height: 21, ...LINEA, ...estilo });
const texto = (value) => dato(value, { indent: 1 });
const numero = (value) => dato(value, { align: "center" });
const fecha = (value) => dato(new Date(value), { format: "dd/mm/yyyy", align: "center" });

// Más rojo, más reservas, como en la pantalla: de 12 % a 45 %.
function tono(nivel) {
  const mezcla = 0.12 + 0.33 * nivel;
  return `#${[0xe3, 0x05, 0x13].map((color) => Math.round(255 + (color - 255) * mezcla).toString(16).padStart(2, "0")).join("")}`;
}

function tarjetas({ uso, decisiones, total, posibles }) {
  const lista = [
    ["Reservas aprobadas", String(total), `en ${uso.dias} ${uso.dias === 1 ? "día" : "días"}`],
    ["Ocupación general", posibles ? `${decimal.format((total / posibles) * 100)} %` : "Sin datos", `${total} de ${posibles} franjas posibles`],
    ["Tasa de aprobación", decisiones.porcentaje === null ? decisiones.mensaje : `${decimal.format(decisiones.porcentaje)} %`, `${decisiones.aprobadas} de ${decisiones.decididas} solicitudes decididas`],
  ];
  const renglon = (i, estilo) => fila(...lista.map((tarjeta) => ancha(tarjeta[i], 3, { backgroundColor: FONDO, indent: 1, leftBorderColor: "#ffffff", leftBorderStyle: "thick", ...estilo })));
  return [
    renglon(0, { textColor: SUAVE, fontWeight: "bold", height: 26, alignVertical: "bottom" }),
    renglon(1, { fontSize: 22, fontWeight: "bold", height: 36 }),
    renglon(2, { textColor: SUAVE, height: 24, alignVertical: "top" }),
  ];
}

function mapaDeCalor(uso, franjas) {
  if (uso.aulas.length === 0) return [fila(nota("Sin datos"))];
  const maximo = Math.max(1, ...uso.aulas.flatMap((aula) => aula.franjas.map((franja) => franja.reservas)));
  const cabeza = (value, estilo) => celda(value, { fontWeight: "bold", textColor: SUAVE, align: "center", height: 24, ...estilo });
  return [
    fila(nota("Cada casilla dice cuántas reservas aprobadas tuvo el aula en ese horario: más rojo, más reservas.")),
    fila(cabeza("Aula", { align: "left" }), ...franjas.map((franja) => cabeza(`${franja.replaceAll(":00", "").replace(" a ", "–")} h`)), cabeza("Ocupación")),
    ...uso.aulas.map((aula) => fila(
      celda(aula.nombre, { fontWeight: "bold", height: 26 }),
      ...aula.franjas.map(({ reservas }) => celda(reservas, {
        align: "center", ...SEPARADA,
        ...(reservas ? { fontWeight: "bold", backgroundColor: tono(reservas / maximo) } : { textColor: SUAVE, backgroundColor: FONDO }),
      })),
      celda(aula.porcentaje / 100, { format: "0.0%", align: "center", fontWeight: "bold" }),
    )),
  ];
}

// Tres hojas: la pantalla de estadísticas con sus gráficos, los números de los gráficos y el detalle de las reservas.
// Los textos van como texto: Excel no los ejecuta como fórmulas.
export function crearExcel({ uso, diario, decisiones, primeros, reservas, total, posibles, franjas }) {
  const graficos = [];
  const datosDe = (columnaNombre, columnaValor, nombres, valores) => ({
    categorias: { rango: `'Datos'!$${columnaNombre}$2:$${columnaNombre}$${nombres.length + 1}`, datos: nombres },
    valores: { rango: `'Datos'!$${columnaValor}$2:$${columnaValor}$${valores.length + 1}`, datos: valores },
  });

  const panel = [
    fila(ancha("ReservaFESC", COLUMNAS, { backgroundColor: ROJO, textColor: "#ffffff", fontSize: 12, fontWeight: "bold", indent: 1, height: 30 })),
    fila(ancha("Estadísticas", COLUMNAS, { fontSize: 20, fontWeight: "bold", height: 40, alignVertical: "bottom" })),
    fila(ancha(`Del ${fechaLarga.format(new Date(uso.desde))} al ${fechaLarga.format(new Date(uso.hasta))}`, COLUMNAS, { textColor: SUAVE, height: 22 })),
    [],
    ...tarjetas({ uso, decisiones, total, posibles }),
    [],
    fila(titulo("Ocupación por aula y franja")),
    ...mapaDeCalor(uso, franjas),
    [],
    fila(titulo("Reservas por día")),
  ];
  if (total === 0) {
    panel.push(fila(nota("No hay reservas aprobadas en estas fechas.")));
  } else {
    graficos.push({
      ...datosDe("A", "B", diario.dias.map((dia) => convertDateToSerialNumber(new Date(dia.fecha))), diario.dias.map((dia) => dia.reservas)),
      fechas: true, desde: [1, panel.length], hasta: [1 + COLUMNAS, panel.length + ALTO_GRAFICO], descripcion: "Reservas aprobadas por día",
    });
    panel.push(...Array.from({ length: ALTO_GRAFICO }, () => []));
  }
  panel.push([], fila(titulo("Las 5 personas con más reservas", 4), titulo("Las 5 aulas con más reservas", 5)));
  if (primeros.personas.length === 0) {
    panel.push(fila(ancha("Sin datos", 4, { textColor: SUAVE, height: 20 }), ancha("Sin datos", 5, { textColor: SUAVE })));
  } else {
    for (const [lista, nombre, valor, desde, hasta, descripcion] of [
      [primeros.personas, "D", "E", 1, 5, "Las 5 personas con más reservas"],
      [primeros.aulas, "G", "H", 5, 1 + COLUMNAS, "Las 5 aulas con más reservas"],
    ]) {
      graficos.push({
        ...datosDe(nombre, valor, lista.map((uno) => uno.nombre), lista.map((uno) => uno.cantidad)),
        horizontal: true, desde: [desde, panel.length], hasta: [hasta, panel.length + ALTO_GRAFICO], descripcion,
      });
    }
    panel.push(...Array.from({ length: ALTO_GRAFICO }, () => []));
  }

  const datos = Array.from({ length: Math.max(diario.dias.length, 5) }, (_, i) => {
    const dia = diario.dias[i];
    const puesto = (uno) => (uno ? [texto(uno.nombre), numero(uno.cantidad)] : [null, null]);
    return [...(dia ? [fecha(dia.fecha), numero(dia.reservas)] : [null, null]), null, ...puesto(primeros.personas[i]), null, ...puesto(primeros.aulas[i])];
  });

  return writeExcelFile([
    { sheet: "Estadísticas", orientation: "portrait", showGridLines: false, columns: [2, 16, 13, 13, 13, 13, 13, 13, 13, 14].map((width) => ({ width })), data: panel },
    {
      sheet: "Reservas",
      orientation: "landscape",
      showGridLines: false,
      stickyRowsCount: 1,
      autoFilter: { from: { row: 1, column: 1 }, to: { row: reservas.length + 1, column: 8 } },
      columns: [14, 17, 12, 28, 36, 12, 42, 14].map((width) => ({ width })),
      data: [
        ["Fecha", "Franja", "Aula", "Solicitante", "Correo", "Personas", "Motivo", "Estado"].map(encabezado),
        ...reservas.map((reserva) => [
          fecha(reserva.fecha), texto(reserva.franja), texto(reserva.aula), texto(reserva.solicitante), texto(reserva.correo), numero(reserva.personas),
          // Sin alto fijo: un motivo largo ocupa varias líneas.
          dato(reserva.motivo, { wrap: true, indent: 1, height: undefined }),
          dato(reserva.estado[0].toUpperCase() + reserva.estado.slice(1), { align: "center", fontWeight: "bold", ...ESTADOS[reserva.estado] }),
        ]),
      ],
    },
    {
      sheet: "Datos",
      orientation: "portrait",
      showGridLines: false,
      stickyRowsCount: 1,
      columns: [14, 12, 3, 30, 12, 3, 16, 12].map((width) => ({ width })),
      data: [[encabezado("Fecha"), encabezado("Reservas"), null, encabezado("Persona"), encabezado("Reservas"), null, encabezado("Aula"), encabezado("Reservas")], ...datos],
    },
  ], { fontFamily: "Arial", fontSize: 10, features: [conGraficos(graficos)] }).toBuffer();
}
