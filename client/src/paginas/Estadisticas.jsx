import { useEffect, useState } from 'react'
import { pedirApi } from '../api.js'
import { FRANJAS, textoFecha } from '../franjas.js'
import FiltroFechas from '../FiltroFechas.jsx'
import MensajeError from '../MensajeError.jsx'
import { hoyEnColombia, semanaDe, textoRango } from '../semanas.js'
import { useSesion } from '../sesion.js'

const diaCorto = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const porciento = (numero) => `${numero.toLocaleString('es-CO')} %`

// Unas seis fechas en el eje, sin importar el rango. La del final se omite si no cabe.
function tieneFecha(i, total) {
  const paso = Math.ceil(total / 6)
  return i % paso === 0 && total - i > paso / 2
}

const consultaDe = ({ desde, hasta }) => `?${new URLSearchParams({ desde, hasta })}`

// La tasa y las listas de cinco son solo del administrador: un docente recibe 403.
function pedirEstadisticas(rango) {
  const pedir = (nombre) => pedirApi(`/estadisticas/${nombre}${consultaDe(rango)}`)
  const siPuede = (nombre) => pedir(nombre).catch((e) => (e.estado === 403 ? null : Promise.reject(e)))
  return Promise.all([pedir('ocupacion'), pedir('por-dia'), siPuede('aprobacion'), siPuede('top')])
}

// Lista ordenada de mayor a menor: la primera marca el largo de las barras.
function Top({ lista }) {
  if (lista.length === 0) return <p>Sin datos</p>
  return (
    <ol className="top">
      {lista.map(({ id, nombre, cantidad }) => (
        <li key={id}>
          {nombre}: <strong>{cantidad}</strong>
          <span className="medidor"><span style={{ width: `${(cantidad / lista[0].cantidad) * 100}%` }} /></span>
        </li>
      ))}
    </ol>
  )
}

function Estadisticas() {
  const { usuario } = useSesion()
  const [hoy] = useState(() => hoyEnColombia())
  const [rango, setRango] = useState(() => semanaDe(hoy))
  const [resultado, setResultado] = useState({})
  const [errorDescarga, setErrorDescarga] = useState('')
  const cargando = resultado.rango !== rango
  // Mientras carga se ven las cifras anteriores. Con un error no: no son del rango que se pidió.
  const datos = resultado.datos ?? {}
  const error = errorDescarga || (!cargando && resultado.error)

  useEffect(() => {
    let activo = true
    pedirEstadisticas(rango).then(
      ([ocupacion, porDia, aprobacion, top]) => { if (activo) setResultado({ rango, datos: { ocupacion, porDia, aprobacion, top } }) },
      (e) => { if (activo) setResultado({ rango, error: e.message }) },
    )
    return () => { activo = false }
  }, [rango])

  function cambiar(nuevo) {
    setErrorDescarga('')
    setRango(nuevo)
  }

  function consultar(evento) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    cambiar({ desde: campos.get('desde'), hasta: campos.get('hasta') })
  }

  async function exportar(extension) {
    setErrorDescarga('')
    try {
      const blob = await pedirApi(`/estadisticas/exportar.${extension}${consultaDe(rango)}`, { archivo: true })
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = `estadisticas_${rango.desde}_a_${rango.hasta}.${extension}`
      enlace.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setErrorDescarga(e.message)
    }
  }

  const dias = datos.porDia?.dias ?? []
  const aulas = datos.ocupacion?.aulas ?? []
  const total = dias.reduce((suma, dia) => suma + dia.reservas, 0)
  const franjasPosibles = aulas.length * Object.keys(FRANJAS).length * (datos.ocupacion?.dias ?? 0)
  const maxDia = Math.max(1, ...dias.map((dia) => dia.reservas))
  const maxFranja = Math.max(1, ...aulas.flatMap((aula) => aula.franjas.map((franja) => franja.reservas)))

  return (
    <section className="estadisticas">
      <title>ReservaFESC · Estadísticas</title>
      <h1>Estadísticas</h1>
      <FiltroFechas rango={rango} alCambiar={cambiar}>
        <form className="rango" key={`${rango.desde} ${rango.hasta}`} onSubmit={consultar}>
          <label>Desde <input type="date" name="desde" required defaultValue={rango.desde} /></label>
          <label>Hasta <input type="date" name="hasta" required defaultValue={rango.hasta} /></label>
          <button className="boton" type="submit" disabled={cargando}>{cargando ? 'Consultando...' : 'Consultar'}</button>
          {usuario.rol === 'administrador' && (
            <>
              <button className="boton" type="button" disabled={cargando} onClick={() => void exportar('xlsx')}>Descargar Excel con gráficos</button>
              <button className="boton secundario" type="button" disabled={cargando} onClick={() => void exportar('csv')}>CSV (solo datos)</button>
            </>
          )}
        </form>
      </FiltroFechas>
      <h2>{textoRango(rango, hoy)}</h2>
      <MensajeError>{error}</MensajeError>
      {cargando && !datos.ocupacion && <p role="status">Cargando estadísticas...</p>}

      {datos.ocupacion && (
        <dl className="cifras">
          <div>
            <dt>Reservas aprobadas</dt>
            <dd><strong>{total}</strong>del {diaCorto.format(new Date(datos.ocupacion.desde))} al {diaCorto.format(new Date(datos.ocupacion.hasta))}</dd>
          </div>
          <div>
            <dt>Ocupación general</dt>
            <dd><strong>{franjasPosibles ? porciento(Math.round((total / franjasPosibles) * 1000) / 10) : 'Sin datos'}</strong>{total} de {franjasPosibles} franjas posibles</dd>
          </div>
          {datos.aprobacion && (
            <div>
              <dt>Tasa de aprobación</dt>
              <dd>
                <strong>{datos.aprobacion.porcentaje === null ? datos.aprobacion.mensaje : porciento(datos.aprobacion.porcentaje)}</strong>
                {datos.aprobacion.aprobadas} de {datos.aprobacion.decididas} solicitudes decididas
              </dd>
            </div>
          )}
        </dl>
      )}

      {datos.ocupacion && (
        <article>
          <h2>Ocupación por aula y franja</h2>
          {datos.ocupacion.aulas.length === 0 ? <p>Sin datos</p> : (
            <>
              <p className="nota">
                Cada casilla dice cuántas reservas aprobadas tuvo el aula en ese horario: más rojo, más reservas.
                La ocupación llega a 100 % si el aula se usa en las siete franjas todos los días.
              </p>
              <div className="desplazable" role="region" tabIndex={0} aria-label="Tabla de ocupación por aula y franja">
                <table className="calor">
                  <thead>
                    <tr>
                      <th scope="col">Aula</th>
                      {Object.entries(FRANJAS).map(([codigo, texto]) => (
                        <th scope="col" key={codigo} aria-label={texto}>{texto.replaceAll(':00', '').replace(' a ', '–')} h</th>
                      ))}
                      <th scope="col">Ocupación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datos.ocupacion.aulas.map((aula) => (
                      <tr key={aula.id}>
                        <th scope="row">{aula.nombre}</th>
                        {aula.franjas.map(({ franja, reservas, porcentaje }) => (
                          <td
                            key={franja}
                            className={reservas ? 'usada' : undefined}
                            style={{ '--nivel': reservas / maxFranja }}
                            title={`${aula.nombre}, ${FRANJAS[franja]}: ${reservas} de ${datos.ocupacion.dias} días (${porciento(porcentaje)})`}
                          >
                            {reservas}
                          </td>
                        ))}
                        <td>
                          <span className="medidor"><span style={{ width: `${aula.porcentaje}%` }} /></span>
                          {porciento(aula.porcentaje)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </article>
      )}

      {datos.porDia && (
        <article>
          <h2>Reservas por día</h2>
          {total === 0 ? <p>No hay reservas aprobadas en estas fechas.</p> : (
            <>
              <p className="nota">Reservas aprobadas para cada día. El día con más reservas tuvo {maxDia}.</p>
              {/* La tabla de abajo da los mismos datos a los lectores de pantalla. */}
              <div className="grafico" aria-hidden="true">
                {datos.porDia.dias.map(({ fecha, reservas }, i, { length }) => (
                  <div className="dia" key={fecha} title={`${textoFecha(fecha)}: ${reservas}`}>
                    <span className="barra" style={{ height: `${(reservas / maxDia) * 100}%` }}>{length <= 31 && reservas > 0 && <span>{reservas}</span>}</span>
                    {tieneFecha(i, length) && <span className="fecha">{diaCorto.format(new Date(fecha))}</span>}
                  </div>
                ))}
              </div>
              <details>
                <summary>Ver los datos en una tabla</summary>
                <table>
                  <thead><tr><th scope="col">Fecha</th><th scope="col">Reservas</th></tr></thead>
                  <tbody>{datos.porDia.dias.map((dia) => <tr key={dia.fecha}><td>{textoFecha(dia.fecha)}</td><td>{dia.reservas}</td></tr>)}</tbody>
                </table>
              </details>
            </>
          )}
        </article>
      )}

      {datos.top && (
        <div className="listas-top">
          <article><h2>Las 5 personas con más reservas</h2><Top lista={datos.top.personas} /></article>
          <article><h2>Las 5 aulas con más reservas</h2><Top lista={datos.top.aulas} /></article>
        </div>
      )}
    </section>
  )
}

export default Estadisticas
