import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { textoCuando } from '../franjas.js'
import { confirmar } from '../confirmar.js'
import MensajeError from '../MensajeError.jsx'

function MisReservas() {
  const { datos, error, cargando, recargar } = useApi('/reservas/mias')
  // Las canceladas en esta pantalla, por id.
  const [canceladas, setCanceladas] = useState([])
  const [cancelando, setCancelando] = useState(false)
  const [aviso, setAviso] = useState(null)
  // RN-06: el mismo día todavía se puede. El servidor repite la comprobación.
  const [hoy] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }))

  async function cancelar(id, texto) {
    if (!(await confirmar(`¿Cancelar la reserva del ${texto}? No se puede deshacer.`, 'Cancelar reserva'))) return
    setCancelando(true)
    setAviso(null)
    try {
      await pedirApi(`/reservas/${id}/cancelar`, { method: 'PATCH' })
      setCanceladas((previas) => [...previas, id])
      setAviso({ texto: `Reserva cancelada: ${texto}.` })
    } catch (fallo) {
      // 409: un administrador la decidió o la canceló mientras la pantalla estaba abierta.
      if (fallo.estado === 409) recargar()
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
      <output className="exito">{aviso && !aviso.error && aviso.texto}</output>
      <MensajeError>{aviso?.error && aviso.texto}</MensajeError>
      {cargando && <p role="status">Cargando reservas...</p>}
      <MensajeError>{error}</MensajeError>
      {datos?.length === 0 && <p>Todavía no tiene reservas.</p>}
      {datos?.length > 0 && (
        <ul className="usuarios">
          {datos.map(({ id, aula, fecha, franja, ...reserva }) => {
            const estado = canceladas.includes(id) ? 'cancelada' : reserva.estado
            const cuando = textoCuando(fecha, franja)
            return (
              <li key={id} className="tarjeta">
                <div>
                  <strong>Aula {aula.nombre}</strong>
                  <br />
                  {cuando}
                  <br />
                  Estado: <strong className={`estado ${estado}`}>{estado}</strong>
                  {reserva.motivo_cancelacion && <><br />{reserva.motivo_cancelacion}</>}
                </div>
                {['pendiente', 'aprobada'].includes(estado) && fecha >= hoy && (
                  <div className="acciones">
                    <button
                      className="boton peligro"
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
