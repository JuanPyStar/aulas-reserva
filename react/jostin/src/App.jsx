import { useState } from "react";
import { aulas } from "./datos";
import TarjetaAula from "./TarjetaAula";

function App() {
  const [texto, setTexto] = useState("");

  const filtradas = aulas.filter((a) =>
    a.nombre.toLowerCase().includes(texto.toLowerCase())
  );

  // Se cuenta desde filtradas para que el número siempre coincida con la lista.
  const total = filtradas.length;

  return (
    <main>
      <h1>Aulas de ReservaFESC</h1>
      <label htmlFor="buscador">Buscar aula</label>
      <input
        type="search"
        id="buscador"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      <p role="status">
        {total === 0
          ? "No hay aulas que coincidan."
          : `${total} ${total === 1 ? "aula" : "aulas"}`}
      </p>
      <section className="aulas">
        {filtradas.map((aula) => (
          <TarjetaAula key={aula.nombre} aula={aula} />
        ))}
      </section>
    </main>
  );
}

export default App;
