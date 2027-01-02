// HU3: validación del formulario de reserva.
// La regla de cupo y disponibilidad después vivirá en el backend.
const form = document.querySelector("form");
const mensaje = document.querySelector("#mensaje");

form.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nombreAula = document.querySelector("#aula").value;
  const fecha = document.querySelector("#fecha").value;
  const personas = Number(document.querySelector("#personas").value);

  // Campos vacíos: el form tiene novalidate, así que se revisan aquí.
  if (fecha === "") {
    mensaje.textContent = "Elija una fecha";
    return;
  }

  // Number("") da 0, por eso un campo vacío también entra aquí.
  if (!Number.isInteger(personas) || personas < 1) {
    mensaje.textContent = "Indique cuántas personas (un número entero mayor que 0)";
    return;
  }

  const aula = aulas.find((aula) => aula.nombre === nombreAula);

  if (aula.libre === false) {
    mensaje.textContent = "Aula ocupada";
  } else if (personas > aula.capacidad) {
    mensaje.textContent = "Sin cupo";
  } else {
    mensaje.textContent = "Reserva enviada";
  }
});
