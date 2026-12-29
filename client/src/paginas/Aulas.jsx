import { useApi } from '../api.js'

function Aulas() {
  const { datos, error, cargando } = useApi('/aulas')

  return (
    <>
      <title>ReservaFESC · Aulas</title>
      <h1>Aulas disponibles</h1>
      {cargando && <p role="status">Cargando aulas...</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {datos?.length === 0 && <p>Todavía no hay aulas registradas.</p>}
      {datos?.length > 0 && (
        <section className="aulas" aria-label="Aulas">
          {datos.map((aula) => (
            <article className="tarjeta" key={aula.id}>
              <h2>{aula.nombre}</h2>
              <p>Capacidad: {aula.capacidad} personas</p>
              <p>{aula.activa ? 'Activa' : 'Inactiva'}</p>
            </article>
          ))}
        </section>
      )}
    </>
  )
}

export default Aulas
