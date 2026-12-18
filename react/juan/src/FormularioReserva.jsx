import { useState } from "react";
import { aulas } from "./datos";

function FormularioReserva() {
  const [nombreAula, setNombreAula] = useState(aulas[0].nombre);
  const [personas, setPersonas] = useState("");
  const [mensaje, setMensaje] = useState("");

  function enviar(e) {
    e.preventDefault();

    const cantidad = Number(personas);

    // Campo vacío o con decimales: en el Día 4 el formulario aceptaba 2,5.
    if (personas === "" || !Number.isInteger(cantidad) || cantidad < 1) {
      setMensaje("Indique cuántas personas (un número entero mayor que 0).");
      return;
    }

    const aula = aulas.find((a) => a.nombre === nombreAula);

    if (!aula.libre) {
      setMensaje("Aula ocupada");
    } else if (cantidad > aula.capacidad) {
      setMensaje("Sin cupo");
    } else {
      setMensaje("Reserva enviada");
    }
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <h2>Reservar un aula</h2>
      <label htmlFor="aula">Aula</label>
      <select
        id="aula"
        value={nombreAula}
        onChange={(e) => setNombreAula(e.target.value)}
      >
        {aulas.map((aula) => (
          <option key={aula.nombre} value={aula.nombre}>
            {aula.nombre}
          </option>
        ))}
      </select>
      <label htmlFor="personas">Personas</label>
      <input
        type="number"
        id="personas"
        min="1"
        step="1"
        value={personas}
        onChange={(e) => setPersonas(e.target.value)}
      />
      <button type="submit">Reservar</button>
      <p role="status">{mensaje}</p>
    </form>
  );
}

export default FormularioReserva;
