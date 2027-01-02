import { useApi } from './api.js'
import { FRANJAS } from './franjas.js'
import MensajeError from './MensajeError.jsx'

const ESTADOS = { libre: 'Libre', ocupada: 'Ocupada', bloqueada: 'En mantenimiento' }

// Las siete franjas de un aula en una fecha (HU-10). Solo se puede escoger una libre.
function FranjasLibres({ aulaId, fecha, franja: escogida, alEscoger }) {
  const { datos, error, cargando } = useApi(`/aulas/${aulaId}/franjas?fecha=${fecha}`)

  if (cargando) return <p role="status">Consultando franjas...</p>
  if (error) return <MensajeError>{error}</MensajeError>
  return (
    <>
      {datos.every(({ estado }) => estado !== 'libre') && <p>No quedan franjas libres ese día. Pruebe con otra fecha u otra aula.</p>}
      <div className="opciones">
        {datos.map(({ franja, estado }) => (
          <label key={franja} className="opcion">
            <input type="radio" name="franja" required disabled={estado !== 'libre'} checked={franja === escogida} onChange={() => alEscoger(franja)} />
            <span>
              <strong>{FRANJAS[franja]}</strong>
              <span className={`estado ${estado}`}>{ESTADOS[estado]}</span>
            </span>
          </label>
        ))}
      </div>
    </>
  )
}

export default FranjasLibres
