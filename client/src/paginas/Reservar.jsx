import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { FRANJAS } from '../franjas.js'
import FranjasLibres from '../FranjasLibres.jsx'
import MensajeError from '../MensajeError.jsx'

const DIA_MS = 86400000

function Reservar() {
  const { datos, error, cargando } = useApi('/aulas')
  const [aulaId, setAulaId] = useState('')
  const [fecha, setFecha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [enviadas, setEnviadas] = useState(0)
  // Cambia para volver a consultar las franjas.
  const [consulta, setConsulta] = useState(0)
  // Mañana en Colombia (RN-03). El servidor repite todas las validaciones.
  const [manana] = useState(() => new Date(Date.now() + DIA_MS).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }))

  const activas = (datos ?? []).filter((aula) => aula.activa)
  const aula = activas.find(({ id }) => id === Number(aulaId))

  async function enviar(evento) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    const cuerpo = {
      aula_id: Number(aulaId),
      fecha,
      franja: campos.get('franja'),
      personas: Number(campos.get('personas')),
      motivo: campos.get('motivo'),
    }
    setEnviando(true)
    setAviso(null)
    try {
      await pedirApi('/reservas', { method: 'POST', cuerpo })
      setAviso({ texto: `Solicitud enviada: aula ${aula.nombre}, ${cuerpo.fecha}, ${FRANJAS[cuerpo.franja]}. Queda pendiente de aprobación.` })
      setAulaId('')
      setFecha('')
      setEnviadas((n) => n + 1) // vacía el formulario
    } catch (fallo) {
      // 409: otra persona tomó la franja mientras se llenaba el formulario.
      if (fallo.estado === 409) setConsulta((n) => n + 1)
      setAviso({ texto: fallo.message, error: true })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <title>ReservaFESC · Reservar un aula</title>
      <h1>Reservar un aula</h1>
      {cargando && <p role="status">Cargando aulas...</p>}
      <MensajeError>{error}</MensajeError>
      {datos && activas.length === 0 && <p>No hay aulas disponibles para reservar.</p>}
      {activas.length > 0 && (
        <form className="formulario" key={enviadas} onSubmit={(evento) => void enviar(evento)}>
          <p>
            <label htmlFor="aula">Aula</label>
            <select id="aula" required value={aulaId} onChange={(evento) => setAulaId(evento.target.value)}>
              <option value="">Escoja un aula</option>
              {activas.map(({ id, nombre, capacidad }) => (
                <option key={id} value={id}>{nombre} ({capacidad} personas)</option>
              ))}
            </select>
          </p>
          <p>
            <label htmlFor="fecha">Fecha</label>
            <input id="fecha" type="date" required min={manana} value={fecha} onChange={(evento) => setFecha(evento.target.value)} />
          </p>
          <fieldset className="franjas">
            <legend>Franja</legend>
            {aulaId && fecha
              ? <FranjasLibres key={`${aulaId} ${fecha} ${consulta}`} aulaId={aulaId} fecha={fecha} />
              : <p>Escoja el aula y la fecha para ver las franjas libres.</p>}
          </fieldset>
          <p>
            <label htmlFor="personas">Personas</label>
            <input id="personas" name="personas" type="number" min="1" max={aula?.capacidad} step="1" required />
          </p>
          <p>
            <label htmlFor="motivo">Motivo</label>
            <input id="motivo" name="motivo" required maxLength={200} />
          </p>
          <button className="boton" type="submit" disabled={enviando}>Solicitar reserva</button>
        </form>
      )}
      <output className="exito">{aviso && !aviso.error && aviso.texto}</output>
      <MensajeError>{aviso?.error && aviso.texto}</MensajeError>
    </>
  )
}

export default Reservar
