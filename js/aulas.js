// HU1: listado de aulas en tarjetas.
// Por ahora los datos son locales; más adelante vendrán del backend.
const aulas = [
  { id: "A101", nombre: "Aula Magna", tipo: "Auditorio", capacidad: 120, ubicacion: "Bloque A, piso 1", recursos: ["Proyector", "Sonido", "Aire acondicionado"] },
  { id: "A204", nombre: "Aula de Clases 204", tipo: "Salón", capacidad: 40, ubicacion: "Bloque A, piso 2", recursos: ["Proyector", "Tablero"] },
  { id: "B105", nombre: "Laboratorio de Sistemas", tipo: "Laboratorio", capacidad: 30, ubicacion: "Bloque B, piso 1", recursos: ["30 computadores", "Proyector"] },
  { id: "B210", nombre: "Laboratorio de Redes", tipo: "Laboratorio", capacidad: 24, ubicacion: "Bloque B, piso 2", recursos: ["Switches", "Routers", "Proyector"] },
  { id: "C102", nombre: "Sala de Reuniones", tipo: "Sala", capacidad: 12, ubicacion: "Bloque C, piso 1", recursos: ["Televisor", "Videoconferencia"] },
  { id: "C301", nombre: "Aula de Diseño", tipo: "Salón", capacidad: 28, ubicacion: "Bloque C, piso 3", recursos: ["Mesas de dibujo", "Proyector"] },
  { id: "D201", nombre: "Sala de Estudio", tipo: "Sala", capacidad: 20, ubicacion: "Bloque D, piso 2", recursos: ["Wi-Fi", "Tomas eléctricas"] },
  { id: "D305", nombre: "Aula de Idiomas", tipo: "Salón", capacidad: 35, ubicacion: "Bloque D, piso 3", recursos: ["Audio", "Proyector", "Tablero"] },
];

function crearTarjeta(aula) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  tarjeta.innerHTML = `
    <div class="tarjeta-meta">
      <span class="tarjeta-codigo">${aula.id}</span>
      <span>${aula.tipo}</span>
    </div>
    <h3>${aula.nombre}</h3>
    <dl class="tarjeta-datos">
      <div><dt>Capacidad</dt><dd>${aula.capacidad} personas</dd></div>
      <div><dt>Ubicación</dt><dd>${aula.ubicacion}</dd></div>
    </dl>
    <p class="recursos">${aula.recursos.join(" · ")}</p>
    <a class="boton boton-borde" href="reservar.html?aula=${encodeURIComponent(aula.id)}">Reservar</a>
  `;
  return tarjeta;
}

function mostrarAulas(lista) {
  const grilla = document.getElementById("grilla-aulas");
  grilla.replaceChildren(...lista.map(crearTarjeta));
}

function mostrarResumen(lista) {
  document.getElementById("total-aulas").textContent = lista.length;
  document.getElementById("total-cupos").textContent = lista.reduce((suma, a) => suma + a.capacidad, 0);
}

mostrarAulas(aulas);
mostrarResumen(aulas);
