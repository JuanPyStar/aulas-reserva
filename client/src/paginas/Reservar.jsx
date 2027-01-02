import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { pedirApi, useApi } from '../api.js'
import { filtrarAulas } from '../filtroAulas.js'
import { FRANJAS, textoCuando, textoDia } from '../franjas.js'
import FranjasLibres from '../FranjasLibres.jsx'
import Icono from '../Icono.jsx'
import MensajeError from '../MensajeError.jsx'
import { enRango, hoyEnColombia } from '../semanas.js'

function Reservar() {
  const { datos, error, cargando, recargar } = useApi('/aulas')
  // «Reservar» en la tarjeta de un aula llega con ?aula=id.
  const [parametros] = useSearchParams()
  const [aulaId, setAulaId] = useState(Number(parametros.get('aula')))
  const [fecha, setFecha] = useState('')
  const [personas, setPersonas] = useState('')
  const [franja, setFranja] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [enviadas, setEnviadas] = useState(0)
  // Cambia para volver a consultar las franjas.
  const [consulta, setConsulta] = useState(0)
  // Mañana en Colombia (RN-03). El servidor repite todas las validaciones.
  const [manana] = useState(() => hoyEnColombia(1))

  const activas = (datos ?? []).filter((aula) => aula.activa)
  // Las desactivadas y las bloqueadas ese día no se ofrecen; el motivo está en «Aulas».
  const disponibles = filtrarAulas(activas, '', personas).filter(({ bloqueos }) => !bloqueos.some((bloqueo) => enRango(fecha, bloqueo)))
  const aula = fecha ? disponibles.find(({ id }) => id === aulaId) : undefined

  // La franja escogida era de otra aula o de otra fecha.
  const cambiar = (guardar) => (valor) => {
    guardar(valor)
    setFranja('')
  }
  const cambiarAula = cambiar(setAulaId)
  const cambiarFecha = cambiar(setFecha)

  async function enviar(evento) {
    evento.preventDefault()
    const cuerpo = {
      aula_id: aula?.id,
      fecha,
      franja,
      personas: Number(personas),
      motivo: new FormData(evento.currentTarget).get('motivo'),
    }
    setEnviando(true)
    setAviso(null)
    try {
      await pedirApi('/reservas', { method: 'POST', cuerpo })
      setAviso({ texto: `Solicitud enviada: aula ${aula.nombre}, ${textoCuando(fecha, franja)}. Queda pendiente de aprobación.` })
      setAulaId(0)
      setFecha('')
      setPersonas('')
      setFranja('')
      setEnviadas((n) => n + 1) // vacía el formulario
    } catch (fallo) {
      // 409: otra persona tomó la franja, o bloquearon el aula, mientras se llenaba el formulario.
      if (fallo.estado === 409) {
        setFranja('')
        setConsulta((n) => n + 1)
        recargar()
      }
      setAviso({ texto: fallo.message, error: true })
    } finally {
      setEnviando(false)
    }
    window.scrollTo(0, 0) // el aviso está arriba
  }

  return (
    <>
      <title>ReservaFESC · Reservar un aula</title>
      <h1>Reservar un aula</h1>
      <output className="exito">{aviso && !aviso.error && <span>{aviso.texto} <Link to="/mis-reservas">Ver mis reservas</Link></span>}</output>
      <MensajeError>{aviso?.error && aviso.texto}</MensajeError>
      {cargando && <p role="status">Cargando aulas...</p>}
      <MensajeError>{error}</MensajeError>
      {datos && activas.length === 0 && <p>No hay aulas disponibles para reservar.</p>}
      {activas.length > 0 && (
        <form className="solicitud" key={enviadas} onSubmit={(evento) => void enviar(evento)}>
          <div>
            <fieldset className="tarjeta paso">
              <legend>1. ¿Cuándo y cuántas personas?</legend>
              <div className="filtros">
                <label>
                  Fecha
                  <input type="date" required min={manana} value={fecha} onChange={(evento) => cambiarFecha(evento.target.value)} />
                </label>
                <label>
                  Personas
                  <input type="number" min="1" max={Math.max(...activas.map(({ capacidad }) => capacidad))} step="1" required value={personas} onChange={(evento) => setPersonas(evento.target.value)} />
                </label>
              </div>
            </fieldset>

            <fieldset className="tarjeta paso">
              <legend>2. Escoja el aula</legend>
              {!fecha && <p>Escoja la fecha para ver las aulas disponibles.</p>}
              {fecha && disponibles.length === 0 && <p>No hay aulas disponibles ese día para ese número de personas.</p>}
              {fecha && aulaId > 0 && !aula && disponibles.length > 0 && <p>El aula que había escogido no está disponible con esos datos. Escoja otra.</p>}
              {fecha && disponibles.length > 0 && (
                <div className="opciones">
                  {disponibles.map(({ id, nombre, capacidad, ubicacion }) => (
                    <label key={id} className="opcion">
                      <input type="radio" name="aula" required checked={aula?.id === id} onChange={() => cambiarAula(id)} />
                      <span>
                        <strong><Icono nombre="aula" />{nombre}</strong>
                        <small><Icono nombre="personas" />{capacidad} personas</small>
                        <small><Icono nombre="lugar" />{ubicacion}</small>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>

            <fieldset className="tarjeta paso">
              <legend>3. Escoja la franja</legend>
              {aula
                ? <FranjasLibres key={`${aula.id} ${fecha} ${consulta}`} aulaId={aula.id} fecha={fecha} franja={franja} alEscoger={setFranja} />
                : <p>Escoja el aula y la fecha para ver las franjas libres.</p>}
            </fieldset>

            <fieldset className="tarjeta paso">
              <legend>4. ¿Para qué la necesita?</legend>
              <label htmlFor="motivo">Motivo</label>
              <input id="motivo" name="motivo" required maxLength={200} placeholder="Por ejemplo: clase de refuerzo" />
            </fieldset>
          </div>

          <section className="tarjeta resumen" aria-labelledby="resumen">
            <h2 id="resumen">Su solicitud</h2>
            <ul className="datos">
              <li><Icono nombre="fecha" />{fecha ? textoDia(fecha) : 'Falta la fecha'}</li>
              <li><Icono nombre="personas" />{personas ? `${personas} ${personas === '1' ? 'persona' : 'personas'}` : 'Falta el número de personas'}</li>
              <li><Icono nombre="aula" />{aula ? `${aula.nombre}, ${aula.ubicacion}` : 'Falta el aula'}</li>
              <li><Icono nombre="hora" />{FRANJAS[franja] ?? 'Falta la franja'}</li>
            </ul>
            <button className="boton" type="submit" disabled={enviando}>Solicitar reserva</button>
            <p className="nota">Un administrador la aprueba o la rechaza. La respuesta sale en «Mis reservas».</p>
          </section>
        </form>
      )}
    </>
  )
}

export default Reservar
