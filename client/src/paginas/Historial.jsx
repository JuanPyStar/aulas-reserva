import { useState } from 'react'
import { useApi } from '../api.js'
import { textoCuando } from '../franjas.js'
import FiltroFechas from '../FiltroFechas.jsx'
import MensajeError from '../MensajeError.jsx'
import { enRango, hoyEnColombia, textoRango } from '../semanas.js'
import TarjetaReserva from '../TarjetaReserva.jsx'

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
  const [rango, setRango] = useState(null)
  // De la más reciente a la más antigua.
  const visibles = datos?.filter(({ fecha }) => enRango(fecha, rango)).reverse()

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
      <FiltroFechas rango={rango} alCambiar={(nuevo) => { setRango(nuevo); setAbierta(null) }} conTodas />
      <h2>{textoRango(rango, hoyEnColombia())}</h2>
      <p role="status">{cargando ? 'Cargando reservas...' : visibles && `Reservas: ${visibles.length}`}</p>
      <MensajeError>{error}</MensajeError>
      <ul className="reservas">
        {visibles?.map((reserva) => {
          const { id, aula, fecha, franja } = reserva
          const ver = abierta === id
          return (
            <TarjetaReserva key={id} reserva={reserva} abierta={ver}>
              <div className="acciones">
                <button className="boton secundario" type="button" aria-expanded={ver} aria-label={`${ver ? 'Ocultar' : 'Ver'} historial del aula ${aula.nombre}, ${textoCuando(fecha, franja)}`} onClick={() => setAbierta(ver ? null : id)}>
                  {ver ? 'Ocultar' : 'Ver historial'}
                </button>
              </div>
              {ver && <div className="cambios"><Cambios reserva={reserva} /></div>}
            </TarjetaReserva>
          )
        })}
      </ul>
    </>
  )
}

export default Historial
