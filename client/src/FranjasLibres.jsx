import { useApi } from './api.js'
import { FRANJAS } from './franjas.js'
import MensajeError from './MensajeError.jsx'

const ESTADOS = { libre: 'Libre', ocupada: 'Ocupada', bloqueada: 'En mantenimiento' }

// Las siete franjas de un aula en una fecha (HU-10). Solo se puede escoger una libre.
function FranjasLibres({ aulaId, fecha }) {
  const { datos, error, cargando } = useApi(`/aulas/${aulaId}/franjas?fecha=${fecha}`)

  if (cargando) return <p role="status">Consultando franjas...</p>
  if (error) return <MensajeError>{error}</MensajeError>
  return (
    <>
      {datos.every(({ estado }) => estado !== 'libre') && <p>No quedan franjas libres ese día. Pruebe con otra fecha u otra aula.</p>}
      {datos.map(({ franja, estado }) => (
        <label key={franja} className="franja">
          <input type="radio" name="franja" value={franja} required disabled={estado !== 'libre'} />
          {FRANJAS[franja]}
          <strong className={`estado ${estado}`}>{ESTADOS[estado]}</strong>
        </label>
      ))}
    </>
  )
}

export default FranjasLibres
