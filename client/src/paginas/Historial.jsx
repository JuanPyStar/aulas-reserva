import { useState } from 'react'
import { useApi } from '../api.js'
import { textoCuando } from '../franjas.js'
import MensajeError from '../MensajeError.jsx'

const ESTADOS = { pendiente: 'Pendientes', aprobada: 'Aprobadas', rechazada: 'Rechazadas', cancelada: 'Canceladas' }
const ACCIONES = { pendiente: 'Solicitada', aprobada: 'Aprobada', rechazada: 'Rechazada', cancelada: 'Cancelada' }
const momento = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Bogota' })

function Cambios({ reserva }) {
  const { datos, error, cargando } = useApi(`/reservas/${reserva.id}/historial`)

  if (cargando) return <p role="status">Cargando historial...</p>
  if (error) return <MensajeError>{error}</MensajeError>
  return (
    <>
      <ol>
        {datos.map(({ id, estado, motivo, creado_en, usuario }) => (
          <li key={id}><strong>{ACCIONES[estado]}</strong> por {usuario.nombre}, {momento.format(new Date(creado_en))}{motivo && `. ${motivo}`}</li>
        ))}
      </ol>
      {/* Solo puede faltar una cancelación anterior a HU-16. Si difiere otro estado, cambió con la lista ya abierta. */}
      {reserva.estado === 'cancelada' && datos.at(-1)?.estado !== 'cancelada' && <p>El último cambio es anterior a este registro y no tiene fecha guardada.</p>}
    </>
  )
}

function Historial() {
  const [estado, setEstado] = useState('aprobada')
  const { datos, error, cargando } = useApi(`/reservas?estado=${estado}`)
  const [abierta, setAbierta] = useState(null)

  return (
    <>
      <title>ReservaFESC · Historial de reservas</title>
      <h1>Historial de reservas</h1>
      <div className="filtros">
        <label>
          Estado
          <select value={estado} onChange={(evento) => { setEstado(evento.target.value); setAbierta(null) }}>
            {Object.entries(ESTADOS).map(([codigo, nombre]) => <option key={codigo} value={codigo}>{nombre}</option>)}
          </select>
        </label>
      </div>
      <p role="status">{cargando ? 'Cargando reservas...' : datos && `Reservas: ${datos.length}`}</p>
      <MensajeError>{error}</MensajeError>
      <ul className="usuarios">
        {datos?.map((reserva) => {
          const { id, aula, usuario, fecha, franja } = reserva
          const cuando = textoCuando(fecha, franja)
          return (
            <li key={id} className="tarjeta">
              <div>
                <strong>Aula {aula.nombre}</strong>
                <br />
                {cuando}
                <br />
                Solicita: {usuario.nombre} ({usuario.correo})
              </div>
              <div className="acciones">
                <button className="boton secundario" type="button" aria-expanded={abierta === id} aria-label={`${abierta === id ? 'Ocultar' : 'Ver'} historial del aula ${aula.nombre}, ${cuando}`} onClick={() => setAbierta(abierta === id ? null : id)}>
                  {abierta === id ? 'Ocultar' : 'Ver historial'}
                </button>
              </div>
              {abierta === id && <div className="cambios"><Cambios reserva={reserva} /></div>}
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default Historial
