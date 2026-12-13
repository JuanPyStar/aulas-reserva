// HU3: formulario de reserva (aula, fecha y franja horaria).
const form = document.getElementById("form-reserva");
const selectAula = document.getElementById("aula");
const inputFecha = document.getElementById("fecha");
const selectFranja = document.getElementById("franja");

// Horario de servicio: 6:00 a. m. a 10:00 p. m., en bloques de 2 horas.
const franjas = ["06:00 - 08:00", "08:00 - 10:00", "10:00 - 12:00", "12:00 - 14:00", "14:00 - 16:00", "16:00 - 18:00", "18:00 - 20:00", "20:00 - 22:00"];

// Fecha local en formato AAAA-MM-DD (toISOString usaría UTC y en la noche daría mañana).
function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Domingo no hay servicio; para hoy solo se ofrecen las franjas que aún no han empezado.
function mostrarFranjas() {
  const fecha = inputFecha.value;
  const esDomingo = fecha && new Date(`${fecha}T00:00`).getDay() === 0;
  const esHoy = fecha === hoyLocal();
  const horaActual = new Date().getHours();
  const elegida = selectFranja.value;
  const disponibles = esDomingo ? [] : franjas.filter((f) => !esHoy || parseInt(f, 10) > horaActual);
  selectFranja.replaceChildren(
    new Option(esDomingo ? "Los domingos no hay servicio" : disponibles.length ? "Selecciona una franja" : "No quedan franjas para esta fecha", ""),
    ...disponibles.map((f) => new Option(f, f))
  );
  if (disponibles.includes(elegida)) selectFranja.value = elegida;
}

selectAula.append(...aulas.map((a) => new Option(`${a.id} · ${a.nombre}`, a.id)));
inputFecha.min = hoyLocal();

// El aula llega preseleccionada desde la tarjeta del listado (?aula=<id>).
const aulaUrl = new URLSearchParams(location.search).get("aula");
if (aulas.some((a) => a.id === aulaUrl)) selectAula.value = aulaUrl;

function mostrarAulaElegida() {
  document.getElementById("aula-elegida").textContent = selectAula.value || "ninguna";
}

selectAula.addEventListener("change", mostrarAulaElegida);
inputFecha.addEventListener("change", mostrarFranjas);
mostrarAulaElegida();
mostrarFranjas();
