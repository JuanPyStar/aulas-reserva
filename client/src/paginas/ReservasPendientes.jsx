import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { textoCuando } from '../franjas.js'
import { confirmar } from '../confirmar.js'
import FiltroFechas from '../FiltroFechas.jsx'
import MensajeError from '../MensajeError.jsx'
import { useNovedades } from '../novedades.js'
import { agruparReservas, hoyEnColombia, semanaDe } from '../semanas.js'
import TarjetaReserva from '../TarjetaReserva.jsx'

function ReservasPendientes() {
  const { datos, error, cargando, recargar } = useApi('/reservas?estado=pendiente')
  // Las que dejaron de estar pendientes en esta pantalla, por id.
  const [decididas, setDecididas] = useState([])
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)
  // RN-05: una de un día que ya pasó solo se puede rechazar. El servidor repite la comprobación.
  const [hoy] = useState(() => hoyEnColombia())
  const [rango, setRango] = useState(() => semanaDe(hoy))
  const nuevas = useNovedades('pendientes', datos, recargar)
  const pendientes = datos?.filter(({ id }) => !decididas.includes(id))

  const grupos = agruparReservas(pendientes ?? [], rango, hoy, () => true)
  const primera = grupos.flatMap(({ reservas }) => reservas).find(({ id }) => nuevas.includes(id))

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
        <>
          <FiltroFechas rango={rango} alCambiar={setRango} />
          {primera && <p className="etiqueta"><a href={`#reserva-${primera.id}`}>Solicitud nueva: aula {primera.aula.nombre}, {textoCuando(primera.fecha, primera.franja)}</a></p>}
          {grupos.map(({ titulo, reservas }) => (
            <section key={titulo}>
              <h2>{titulo}</h2>
              {reservas.length === 0 && <p>No hay reservas pendientes en estas fechas.</p>}
              <ul className="reservas">
                {reservas.map((reserva) => {
                  const { id, aula, fecha, franja } = reserva
                  const texto = `aula ${aula.nombre}, ${textoCuando(fecha, franja)}`
                  return (
                    <TarjetaReserva key={id} reserva={reserva} nueva={nuevas.includes(id) && 'Nueva'}>
                      {fecha < hoy && <p className="nota">La fecha ya pasó: solo se puede rechazar.</p>}
                      <div className="acciones">
                        <button className="boton" type="button" aria-label={`Aprobar ${texto}`} disabled={guardando || fecha < hoy} onClick={() => void decidir(id, 'aprobada', texto)}>
                          Aprobar
                        </button>
                        <button className="boton peligro" type="button" aria-label={`Rechazar ${texto}`} disabled={guardando} onClick={() => void decidir(id, 'rechazada', texto)}>
                          Rechazar
                        </button>
                      </div>
                    </TarjetaReserva>
                  )
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </>
  )
}

export default ReservasPendientes
