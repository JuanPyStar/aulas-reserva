// HU3: formulario de reserva (aula, fecha y franja).
// Todavía no hay backend: la solicitud se confirma solo en pantalla.
const form = document.getElementById("form-reserva");
const selectAula = document.getElementById("aula");
const inputFecha = document.getElementById("fecha");
const selectFranja = document.getElementById("franja");
const detalleAula = document.getElementById("detalle-aula");

const resumen = document.getElementById("resumen");
const resumenTitulo = document.getElementById("resumen-titulo");
const resumenTexto = document.getElementById("resumen-texto");
const resumenAula = document.getElementById("resumen-aula");
const resumenFecha = document.getElementById("resumen-fecha");
const resumenFranja = document.getElementById("resumen-franja");
const resumenEstado = document.getElementById("resumen-estado");

// ---------- Utilidades de fecha (en hora local) ----------
function hoyISO() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

function fechaDesdeISO(iso) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function fechaLarga(iso) {
  return fechaDesdeISO(iso).toLocaleDateString("es-CO", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

// ---------- Llenar los selectores ----------
for (const aula of aulas) {
  selectAula.add(new Option(`${aula.id} · ${aula.nombre}`, aula.id));
}
for (const franja of franjas) {
  selectFranja.add(new Option(franja.texto, franja.id));
}

// La fecha no puede ser anterior a hoy (CA1).
inputFecha.min = hoyISO();

// Si se llega desde una tarjeta del listado, el aula viene preseleccionada.
const aulaDeLaUrl = new URLSearchParams(location.search).get("aula");
if (aulas.some((a) => a.id === aulaDeLaUrl)) selectAula.value = aulaDeLaUrl;

// ---------- Franjas disponibles ----------
// Si la fecha es hoy, las franjas que ya empezaron no se pueden escoger.
function actualizarFranjas() {
  const esHoy = inputFecha.value === hoyISO();
  const horaActual = new Date().getHours();

  for (const opcion of selectFranja.options) {
    const franja = franjas.find((f) => f.id === opcion.value);
    if (!franja) continue;
    const pasada = esHoy && franja.inicio <= horaActual;
    opcion.disabled = pasada;
    opcion.textContent = pasada ? `${franja.texto} (no disponible)` : franja.texto;
  }

  if (selectFranja.selectedOptions[0]?.disabled) selectFranja.value = "";
}

// ---------- Validación ----------
function marcarError(campo, texto) {
  document.getElementById(`error-${campo.id}`).textContent = texto;
  campo.setAttribute("aria-invalid", texto ? "true" : "false");
  return !texto;
}

function validarAula() {
  return marcarError(selectAula, selectAula.value ? "" : "Selecciona un aula.");
}

function validarFecha() {
  const valor = inputFecha.value;
  if (!valor) return marcarError(inputFecha, "Selecciona una fecha.");
  if (valor < hoyISO()) return marcarError(inputFecha, "La fecha no puede ser anterior a hoy.");
  if (fechaDesdeISO(valor).getDay() === 0) return marcarError(inputFecha, "Los domingos no hay servicio. Elige otro día.");
  return marcarError(inputFecha, "");
}

function validarFranja() {
  return marcarError(selectFranja, selectFranja.value ? "" : "Selecciona una franja horaria.");
}

const validadores = new Map([
  [selectAula, validarAula],
  [inputFecha, validarFecha],
  [selectFranja, validarFranja],
]);

// ---------- Resumen ----------
function mostrarDetalleAula() {
  const aula = aulas.find((a) => a.id === selectAula.value);
  detalleAula.textContent = aula ? `${aula.tipo} · ${aula.capacidad} personas · ${aula.ubicacion}` : "";
}

function actualizarResumen() {
  const aula = aulas.find((a) => a.id === selectAula.value);
  const franja = franjas.find((f) => f.id === selectFranja.value);

  resumenAula.textContent = aula ? `${aula.id} · ${aula.nombre}` : "—";
  resumenFecha.textContent = inputFecha.value ? fechaLarga(inputFecha.value) : "—";
  resumenFranja.textContent = franja ? franja.texto : "—";
}

function reiniciarConfirmacion() {
  delete resumen.dataset.estado;
  resumenTitulo.textContent = "Tu solicitud";
  resumenTexto.textContent = "Completa los tres campos para enviar la solicitud.";
  resumenEstado.hidden = true;
}

// ---------- Eventos ----------
function alCambiar(evento) {
  const campo = evento.target;
  if (campo === inputFecha) actualizarFranjas();
  if (campo === selectAula) mostrarDetalleAula();
  // Si el campo ya tenía un error, se vuelve a validar mientras se corrige.
  if (campo.getAttribute("aria-invalid") === "true") validadores.get(campo)?.();
  actualizarResumen();
  reiniciarConfirmacion();
}
form.addEventListener("change", alCambiar);
form.addEventListener("input", alCambiar);

form.addEventListener("submit", (evento) => {
  // Sin backend todavía: nunca se envía al servidor.
  evento.preventDefault();

  const resultados = [...validadores].map(([campo, validar]) => [campo, validar()]);
  const primerError = resultados.find(([, ok]) => !ok);
  if (primerError) {
    primerError[0].focus();
    return;
  }

  // CA2: confirmación con el aula, la fecha y la franja elegidas.
  actualizarResumen();
  resumen.dataset.estado = "confirmada";
  resumenTitulo.textContent = "¡Solicitud enviada!";
  resumenTexto.textContent = "Tu reserva quedó registrada con estos datos:";
  resumenEstado.textContent = "Estado: pendiente de aprobación.";
  resumenEstado.hidden = false;
  resumen.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// Estado inicial
actualizarFranjas();
mostrarDetalleAula();
actualizarResumen();
