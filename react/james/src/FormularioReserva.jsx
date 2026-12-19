import { useState } from "react";
import { aulas } from "./datos";

function FormularioReserva() {
  const [nombre, setNombre] = useState(aulas[0].nombre);
  const [personas, setPersonas] = useState("");
  const [mensaje, setMensaje] = useState("");

  function enviar(e) {
    e.preventDefault();
    const aula = aulas.find((a) => a.nombre === nombre);
    if (!aula.libre) setMensaje("Aula ocupada");
    else if (Number(personas) > aula.capacidad) setMensaje("Sin cupo");
    else setMensaje("Reserva enviada");
  }

  return (
    <form onSubmit={enviar}>
      <h2>Reservar</h2>
      <label htmlFor="aula">Aula</label>
      <select id="aula" value={nombre} onChange={(e) => { setNombre(e.target.value); setMensaje(""); }}>
        {aulas.map((a) => <option key={a.nombre} value={a.nombre}>{a.nombre}</option>)}
      </select>
      <label htmlFor="personas">Personas</label>
      <input type="number" id="personas" min="1" step="1" required value={personas}
        onChange={(e) => { setPersonas(e.target.value); setMensaje(""); }} />
      <button type="submit">Reservar</button>
      <p role="status">{mensaje}</p>
    </form>
  );
}

export default FormularioReserva;
