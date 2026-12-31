import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { textoCuando } from '../franjas.js'
import { confirmar } from '../confirmar.js'
import MensajeError from '../MensajeError.jsx'

function ReservasPendientes() {
  const { datos, error, cargando, recargar } = useApi('/reservas?estado=pendiente')
  // Las que dejaron de estar pendientes en esta pantalla, por id.
  const [decididas, setDecididas] = useState([])
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)
  // RN-05: una de un día que ya pasó solo se puede rechazar. El servidor repite la comprobación.
  const [hoy] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }))
  const pendientes = datos?.filter(({ id }) => !decididas.includes(id))

  async function decidir(id, estado, texto) {
    if (!(await confirmar(`¿Marcar como ${estado} la reserva del ${texto}?`, estado === 'aprobada' ? 'Aprobar' : 'Rechazar'))) return
    setGuardando(true)
    setAviso(null)
    try {
      await pedirApi(`/reservas/${id}/decision`, { method: 'PATCH', cuerpo: { estado } })
      setDecididas((previas) => [...previas, id])
      setAviso({ texto: `Reserva ${estado}: ${texto}.` })
    } catch (fallo) {
      // 409: otra persona ya la decidió o se canceló, o sigue pendiente pero no se puede aprobar. La lista nueva lo dice.
      if (fallo.estado === 409) recargar()
      setAviso({ texto: `${fallo.message} (${texto})`, error: true })
      window.scrollTo(0, 0) // el aviso está arriba y la reserva puede estar al final
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <title>ReservaFESC · Reservas pendientes</title>
      <h1>Reservas pendientes</h1>
      <output className="exito">{aviso && !aviso.error && aviso.texto}</output>
      <MensajeError>{aviso?.error && aviso.texto}</MensajeError>
      {cargando && <p role="status">Cargando reservas...</p>}
      <MensajeError>{error}</MensajeError>
      {pendientes?.length === 0 && <p>No hay reservas pendientes.</p>}
      {pendientes?.length > 0 && (
        <ul className="usuarios">
          {pendientes.map(({ id, aula, usuario, fecha, franja, personas, motivo }) => {
            const cuando = textoCuando(fecha, franja)
            const texto = `aula ${aula.nombre}, ${cuando}`
            return (
              <li key={id} className="tarjeta">
                <div>
                  <strong>Aula {aula.nombre}</strong>
                  <br />
                  {cuando}
                  <br />
                  Solicita: {usuario.nombre} ({usuario.correo})
                  <br />
                  Personas: {personas}
                  <br />
                  Motivo: {motivo}
                  {fecha < hoy && <><br />La fecha ya pasó: solo se puede rechazar.</>}
                </div>
                <div className="acciones">
                  <button className="boton" type="button" aria-label={`Aprobar ${texto}`} disabled={guardando || fecha < hoy} onClick={() => void decidir(id, 'aprobada', texto)}>
                    Aprobar
                  </button>
                  <button className="boton peligro" type="button" aria-label={`Rechazar ${texto}`} disabled={guardando} onClick={() => void decidir(id, 'rechazada', texto)}>
                    Rechazar
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default ReservasPendientes
