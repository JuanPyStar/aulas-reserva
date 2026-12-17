// HU1: listado de aulas generado desde js/datos.js.
const listaAulas = document.getElementById("lista-aulas");

function mostrar(listaDeAulas) {
  listaAulas.textContent = "";
  for (const aula of listaDeAulas) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    const titulo = document.createElement("h3");
    titulo.textContent = "Aula " + aula.nombre;

    const detalle = document.createElement("p");
    detalle.textContent = "Capacidad: " + aula.capacidad + " puestos · " + (aula.libre ? "Libre" : "Ocupada");

    const enlace = document.createElement("a");
    enlace.className = "boton";
    enlace.href = "reserva.html";
    enlace.textContent = "Reservar";

    tarjeta.append(titulo, detalle, enlace);
    listaAulas.appendChild(tarjeta);
  }
}

mostrar(aulas);
