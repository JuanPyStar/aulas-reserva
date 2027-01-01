import { useState } from 'react'
import { useApi } from '../api.js'
import { filtrarAulas, textoContador } from '../filtroAulas.js'
import MensajeError from '../MensajeError.jsx'

function Aulas() {
  const { datos, error, cargando } = useApi('/aulas')
  const [nombre, setNombre] = useState('')
  const [minima, setMinima] = useState('')
  const visibles = filtrarAulas(datos ?? [], nombre, minima)

  return (
    <>
      <title>ReservaFESC · Aulas</title>
      <h1>Aulas disponibles</h1>
      {cargando && <p role="status">Cargando aulas...</p>}
      <MensajeError>{error}</MensajeError>
      {datos?.length === 0 && <p>Todavía no hay aulas registradas.</p>}
      {datos?.length > 0 && (
        <>
          <div className="filtros" role="search">
            <label>
              Buscar por nombre
              <input type="search" value={nombre} onChange={(evento) => setNombre(evento.target.value)} />
            </label>
            <label>
              Capacidad mínima
              <input type="number" min="1" inputMode="numeric" value={minima} onChange={(evento) => setMinima(evento.target.value)} />
            </label>
          </div>
          <p><output>{textoContador(visibles.length)}</output></p>
          {visibles.length === 0 && <p>No se encontraron aulas con esos filtros.</p>}
        </>
      )}
      {visibles.length > 0 && (
        <section className="aulas" aria-label="Aulas">
          {visibles.map((aula) => (
            <article className="tarjeta" key={aula.id}>
              <h2>{aula.nombre}</h2>
              <p>Capacidad: {aula.capacidad} personas</p>
              <p><span className={`estado ${aula.activa ? 'activa' : 'inactiva'}`}>{aula.activa ? 'Activa' : 'Inactiva'}</span></p>
            </article>
          ))}
        </section>
      )}
    </>
  )
}

export default Aulas
