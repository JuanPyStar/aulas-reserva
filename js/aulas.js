// HU1: listado de aulas en tarjetas.
// Los datos vienen de js/datos-aulas.js.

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

// HU5: filtro por nombre (sin distinguir mayúsculas ni tildes) y capacidad mínima.
const normalizar = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function filtrarAulas(lista, texto, capacidadMinima) {
  const buscado = normalizar(texto);
  return lista.filter((a) => normalizar(a.nombre).includes(buscado) && a.capacidad >= capacidadMinima);
}

function aplicarFiltros() {
  const capacidad = Number(document.getElementById("filtro-capacidad").value) || 0;
  const resultado = filtrarAulas(aulas, document.getElementById("filtro-nombre").value, capacidad);
  mostrarAulas(resultado);
  document.getElementById("sin-resultados").textContent = resultado.length ? "" : "No se encontraron aulas";
}

const formFiltros = document.getElementById("filtros");
formFiltros.addEventListener("input", aplicarFiltros);
formFiltros.addEventListener("submit", (e) => { e.preventDefault(); aplicarFiltros(); });

mostrarAulas(aulas);
mostrarResumen(aulas);
