import { useState } from 'react'
import { Link } from 'react-router'
import { useApi } from '../api.js'
import { filtrarAulas, textoContador } from '../filtroAulas.js'
import { textoFecha } from '../franjas.js'
import Icono from '../Icono.jsx'
import MensajeError from '../MensajeError.jsx'
import { enRango, hoyEnColombia } from '../semanas.js'

const ESTADOS = { activa: 'Activa', inactiva: 'Inactiva', bloqueada: 'No disponible' }

function textoBloqueo({ desde, hasta, motivo }, hoy) {
  if (desde <= hoy) return `${motivo}. Hasta el ${textoFecha(hasta)}.`
  return `${motivo}. ${desde === hasta ? `El ${textoFecha(desde)}` : `Del ${textoFecha(desde)} al ${textoFecha(hasta)}`}.`
}

function TarjetaAula({ aula, hoy }) {
  const estado = !aula.activa ? 'inactiva' : aula.bloqueos.some((bloqueo) => enRango(hoy, bloqueo)) ? 'bloqueada' : 'activa'
  return (
    <article className={`tarjeta aula ${estado}`}>
      <div className="cabecera">
        <h2><Icono nombre="aula" />{aula.nombre}</h2>
        <span className={`estado ${estado}`}>{ESTADOS[estado]}</span>
      </div>
      <ul className="datos">
        <li><Icono nombre="personas" /><span>Capacidad: <strong>{aula.capacidad}</strong> personas</span></li>
        <li><Icono nombre="lugar" />{aula.ubicacion}</li>
      </ul>
      {estado === 'inactiva' && <p className="aviso">No disponible: el aula está desactivada.</p>}
      {aula.activa && aula.bloqueos.map((bloqueo) => (
        <p className="aviso" key={`${bloqueo.desde} ${bloqueo.hasta} ${bloqueo.motivo}`}>
          <strong>No disponible:</strong> {textoBloqueo(bloqueo, hoy)}
        </p>
      ))}
      {estado === 'activa' && <Link className="boton secundario" to={`/reservar?aula=${aula.id}`} aria-label={`Reservar ${aula.nombre}`}>Reservar</Link>}
    </article>
  )
}

function Aulas() {
  const { datos, error, cargando } = useApi('/aulas')
  const [nombre, setNombre] = useState('')
  const [minima, setMinima] = useState('')
  const [hoy] = useState(() => hoyEnColombia())
  const visibles = filtrarAulas(datos ?? [], nombre, minima)

  return (
    <>
      <title>ReservaFESC · Aulas</title>
      <h1>Aulas</h1>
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
          {visibles.map((aula) => <TarjetaAula key={aula.id} aula={aula} hoy={hoy} />)}
        </section>
      )}
    </>
  )
}

export default Aulas
