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

mostrarAulas(aulas);
mostrarResumen(aulas);
