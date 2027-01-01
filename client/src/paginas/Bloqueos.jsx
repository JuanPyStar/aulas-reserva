import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { textoCuando, textoFecha } from '../franjas.js'
import { confirmar } from '../confirmar.js'
import MensajeError from '../MensajeError.jsx'

const rango = ({ desde, hasta }) => (desde === hasta ? textoFecha(desde) : `${textoFecha(desde)} a ${textoFecha(hasta)}`)

function Bloqueos() {
  const aulas = useApi('/aulas')
  const { datos, error, cargando } = useApi('/bloqueos')
  // Los creados y los quitados en esta pantalla.
  const [creados, setCreados] = useState([])
  const [quitados, setQuitados] = useState([])
  // Los bloqueos a los que ya se les cancelaron las reservas.
  const [resueltos, setResueltos] = useState([])
  const [desde, setDesde] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [hoy] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }))

  const bloqueos = [...(datos ?? []), ...creados]
    .filter(({ id }) => !quitados.includes(id))
    .sort((a, b) => a.desde.localeCompare(b.desde))

  async function enviar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const campos = new FormData(formulario)
    const cuerpo = { aula_id: Number(campos.get('aula')), desde, hasta: campos.get('hasta'), motivo: campos.get('motivo') }
    setGuardando(true)
    setAviso(null)
    try {
      const bloqueo = await pedirApi('/bloqueos', { method: 'POST', cuerpo })
      setCreados((previos) => [...previos, bloqueo])
      const total = bloqueo.afectadas.length
      setAviso({ texto: `Aula ${bloqueo.aula.nombre} bloqueada: ${rango(bloqueo)}. ${total ? `Reservas afectadas: ${total}. Están abajo, en el bloqueo.` : 'No hay reservas afectadas.'}` })
      formulario.reset()
      setDesde('')
    } catch (fallo) {
      setAviso({ texto: fallo.message, error: true })
    } finally {
      setGuardando(false)
    }
  }

  async function quitar(id, texto) {
    if (!(await confirmar(`¿Quitar el bloqueo del ${texto}? El aula se podrá reservar otra vez.`, 'Quitar bloqueo'))) return
    setGuardando(true)
    setAviso(null)
    try {
      await pedirApi(`/bloqueos/${id}`, { method: 'DELETE' })
      setQuitados((previos) => [...previos, id])
      setAviso({ texto: `Bloqueo quitado: ${texto}.` })
    } catch (fallo) {
      // 404: otra persona ya lo quitó.
      if (fallo.estado === 404) setQuitados((previos) => [...previos, id])
      setAviso({ texto: fallo.message, error: true })
    } finally {
      setGuardando(false)
    }
  }

  async function cancelarReservas(id, texto, total) {
    if (!(await confirmar(`¿Cancelar las reservas afectadas (${total}) por el bloqueo del ${texto}? No se puede deshacer.`, 'Cancelar reservas'))) return
    setGuardando(true)
    setAviso(null)
    try {
      const { canceladas } = await pedirApi(`/bloqueos/${id}/cancelar-reservas`, { method: 'PATCH' })
      setResueltos((previos) => [...previos, id])
      setAviso({ texto: `Reservas canceladas: ${canceladas}. Quien las pidió verá el motivo en «Mis reservas».` })
    } catch (fallo) {
      // 404: otra persona ya lo quitó.
      if (fallo.estado === 404) setQuitados((previos) => [...previos, id])
      setAviso({ texto: fallo.message, error: true })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <title>ReservaFESC · Bloqueos</title>
      <h1>Bloqueos por mantenimiento</h1>
      <p>Mientras un aula está bloqueada, nadie puede solicitarla.</p>
      <MensajeError>{aulas.error}</MensajeError>
      <form className="formulario" onSubmit={(evento) => void enviar(evento)}>
        <p>
          <label htmlFor="aula">Aula</label>
          <select id="aula" name="aula" required defaultValue="">
            <option value="">Escoja un aula</option>
            {aulas.datos?.map(({ id, nombre, activa }) => (
              <option key={id} value={id}>{nombre}{!activa && ' (inactiva)'}</option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="desde">Desde</label>
          <input id="desde" type="date" required min={hoy} value={desde} onChange={(evento) => setDesde(evento.target.value)} />
        </p>
        <p>
          <label htmlFor="hasta">Hasta (incluido)</label>
          <input id="hasta" name="hasta" type="date" required min={desde || hoy} />
        </p>
        <p>
          <label htmlFor="motivo">Motivo</label>
          <input id="motivo" name="motivo" required maxLength={200} />
        </p>
        <button className="boton" type="submit" disabled={guardando}>Bloquear aula</button>
      </form>

      <output className="exito">{aviso && !aviso.error && aviso.texto}</output>
      <MensajeError>{aviso?.error && aviso.texto}</MensajeError>

      <h2>Bloqueos actuales y próximos</h2>
      {cargando && <p>Cargando bloqueos...</p>}
      <MensajeError>{error}</MensajeError>
      {datos && bloqueos.length === 0 && <p>No hay aulas bloqueadas.</p>}
      <ul className="usuarios">
        {bloqueos.map((bloqueo) => {
          const texto = `aula ${bloqueo.aula.nombre}, ${rango(bloqueo)}`
          const afectadas = resueltos.includes(bloqueo.id) ? [] : bloqueo.afectadas
          return (
            <li key={bloqueo.id} className="tarjeta">
              <div>
                <strong>Aula {bloqueo.aula.nombre}</strong>
                <br />
                {rango(bloqueo)}
                <br />
                Motivo: {bloqueo.motivo}
              </div>
              <div className="acciones">
                <button className="boton peligro" type="button" aria-label={`Quitar el bloqueo del ${texto}`} disabled={guardando} onClick={() => void quitar(bloqueo.id, texto)}>
                  Quitar
                </button>
              </div>
              {afectadas.length > 0 && (
                <div className="cambios">
                  <p><strong>Reservas afectadas: {afectadas.length}</strong></p>
                  <ol>
                    {afectadas.map(({ id, fecha, franja, estado, usuario }) => (
                      <li key={id}>{textoCuando(fecha, franja)}, {estado}: {usuario.nombre} ({usuario.correo})</li>
                    ))}
                  </ol>
                  <p className="acciones">
                    <button className="boton peligro" type="button" aria-label={`Cancelar estas reservas: ${texto}`} disabled={guardando} onClick={() => void cancelarReservas(bloqueo.id, texto, afectadas.length)}>
                      Cancelar estas reservas
                    </button>
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default Bloqueos
