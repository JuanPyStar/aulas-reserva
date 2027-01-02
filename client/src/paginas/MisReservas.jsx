import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { textoCuando } from '../franjas.js'
import { confirmar } from '../confirmar.js'
import FiltroFechas from '../FiltroFechas.jsx'
import MensajeError from '../MensajeError.jsx'
import { useNovedades } from '../novedades.js'
import { agruparReservas, hoyEnColombia, semanaDe } from '../semanas.js'
import TarjetaReserva from '../TarjetaReserva.jsx'

function MisReservas() {
  const { datos, error, cargando, recargar } = useApi('/reservas/mias')
  // Las canceladas en esta pantalla, por id.
  const [canceladas, setCanceladas] = useState([])
  const [cancelando, setCancelando] = useState(false)
  const [aviso, setAviso] = useState(null)
  // RN-06: el mismo día todavía se puede. El servidor repite la comprobación.
  const [hoy] = useState(() => hoyEnColombia())
  const [rango, setRango] = useState(() => semanaDe(hoy))
  const nuevas = useNovedades('mias', datos, recargar)

  const grupos = agruparReservas(datos ?? [], rango, hoy, ({ id }) => nuevas.includes(id))
  const primera = grupos.flatMap(({ reservas }) => reservas).find(({ id }) => nuevas.includes(id))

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
        <>
          <FiltroFechas rango={rango} alCambiar={setRango} />
          {primera && <p className="etiqueta"><a href={`#reserva-${primera.id}`}>Cambió de estado: aula {primera.aula.nombre}, {textoCuando(primera.fecha, primera.franja)}</a></p>}
          {grupos.map(({ titulo, reservas }) => (
            <section key={titulo}>
              <h2>{titulo}</h2>
              {reservas.length === 0 && <p>No tiene reservas en estas fechas.</p>}
              <ul className="reservas">
                {reservas.map((reserva) => {
                  const { id, aula, fecha, franja } = reserva
                  const estado = canceladas.includes(id) ? 'cancelada' : reserva.estado
                  const texto = `aula ${aula.nombre}, ${textoCuando(fecha, franja)}`
                  return (
                    <TarjetaReserva key={id} reserva={reserva} estado={estado} nueva={nuevas.includes(id) && 'Cambió de estado'}>
                      {['pendiente', 'aprobada'].includes(estado) && fecha >= hoy && (
                        <div className="acciones">
                          <button
                            className="boton peligro"
                            type="button"
                            aria-label={`Cancelar la reserva del ${texto}`}
                            disabled={cancelando}
                            onClick={() => void cancelar(id, texto)}
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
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

export default MisReservas
