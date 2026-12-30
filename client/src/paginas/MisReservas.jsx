import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { FRANJAS } from '../franjas.js'

// La fecha llega sin hora: con UTC en los dos lados no se corre el día.
const formato = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' })

function MisReservas() {
  const { datos, error, cargando } = useApi('/reservas/mias')
  // Las canceladas en esta pantalla, por id.
  const [canceladas, setCanceladas] = useState([])
  const [cancelando, setCancelando] = useState(false)
  const [aviso, setAviso] = useState(null)
  // RN-06: el mismo día todavía se puede. El servidor repite la comprobación.
  const [hoy] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }))

  async function cancelar(id, texto) {
    if (!window.confirm(`¿Cancelar la reserva del ${texto}? No se puede deshacer.`)) return
    setCancelando(true)
    setAviso(null)
    try {
      await pedirApi(`/reservas/${id}/cancelar`, { method: 'PATCH' })
      setCanceladas((previas) => [...previas, id])
      setAviso({ texto: `Reserva cancelada: ${texto}.` })
    } catch (fallo) {
      setAviso({ texto: fallo.message, error: true })
      window.scrollTo(0, 0) // el aviso está arriba y la reserva puede estar al final
    } finally {
      setCancelando(false)
    }
  }

  return (
    <>
      <title>ReservaFESC · Mis reservas</title>
      <h1>Mis reservas</h1>
      <p><output>{aviso && !aviso.error && aviso.texto}</output></p>
      {aviso?.error && <p role="alert" className="error">{aviso.texto}</p>}
      {cargando && <p role="status">Cargando reservas...</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {datos?.length === 0 && <p>Todavía no tiene reservas.</p>}
      {datos?.length > 0 && (
        <ul className="usuarios">
          {datos.map(({ id, aula, fecha, franja, ...reserva }) => {
            const estado = canceladas.includes(id) ? 'cancelada' : reserva.estado
            const cuando = `${formato.format(new Date(fecha))} · ${FRANJAS[franja]}`
            return (
              <li key={id} className="tarjeta">
                <div>
                  <strong>Aula {aula.nombre}</strong>
                  <br />
                  {cuando}
                  <br />
                  Estado: <strong>{estado}</strong>
                </div>
                {['pendiente', 'aprobada'].includes(estado) && fecha >= hoy && (
                  <div className="acciones">
                    <button
                      className="boton"
                      type="button"
                      aria-label={`Cancelar la reserva del aula ${aula.nombre}, ${cuando}`}
                      disabled={cancelando}
                      onClick={() => void cancelar(id, `aula ${aula.nombre}, ${cuando}`)}
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default MisReservas
