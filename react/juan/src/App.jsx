import { useState } from "react";
import { aulas } from "./datos";
import TarjetaAula from "./TarjetaAula";
import FormularioReserva from "./FormularioReserva";

function App() {
  const [texto, setTexto] = useState("");

  const filtradas = aulas.filter((a) =>
    a.nombre.toLowerCase().includes(texto.toLowerCase())
  );

  // El contador sale de filtradas: no necesita un estado aparte.
  const cantidad = filtradas.length;

  return (
    <main>
      <h1>Aulas disponibles</h1>
      <label htmlFor="buscador">Buscar aula</label>
      <input
        type="search"
        id="buscador"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      <p role="status">
        {cantidad === 0
          ? "No hay aulas que coincidan."
          : `${cantidad} ${cantidad === 1 ? "aula" : "aulas"}`}
      </p>
      <section className="aulas">
        {filtradas.map((aula) => (
          <TarjetaAula key={aula.nombre} aula={aula} />
        ))}
      </section>
      <FormularioReserva />
    </main>
  );
}

export default App;
