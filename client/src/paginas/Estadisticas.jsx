import { useEffect, useState } from 'react'
import { pedirApi } from '../api.js'
import { FRANJAS } from '../franjas.js'
import MensajeError from '../MensajeError.jsx'
import { useSesion } from '../sesion.js'

function hoyLocal() {
  const hoy = new Date()
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`
}

function haceDias(dias) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() - dias)
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
}

function Estadisticas() {
  const { usuario } = useSesion()
  const [desde, setDesde] = useState(haceDias(30))
  const [hasta, setHasta] = useState(hoyLocal())
  const [datos, setDatos] = useState({})
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  async function cargar() {
    setCargando(true)
    setError('')
    try {
      const params = `?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`
      const [ocupacion, porDia, aprobacion, top] = await Promise.all([
        pedirApi(`/estadisticas/ocupacion${params}`),
        pedirApi(`/estadisticas/por-dia${params}`),
        pedirApi(`/estadisticas/aprobacion${params}`).catch((e) => e.estado === 403 ? null : Promise.reject(e)),
        pedirApi(`/estadisticas/top${params}`).catch((e) => e.estado === 403 ? null : Promise.reject(e)),
      ])
      setDatos({ ocupacion, porDia, aprobacion, top })
    } catch (e) {
      setDatos({}) // las cifras anteriores no son del rango que se pidió
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const params = `?desde=${encodeURIComponent(haceDias(30))}&hasta=${encodeURIComponent(hoyLocal())}`
    let activo = true
    Promise.all([
      pedirApi(`/estadisticas/ocupacion${params}`),
      pedirApi(`/estadisticas/por-dia${params}`),
      pedirApi(`/estadisticas/aprobacion${params}`).catch((e) => e.estado === 403 ? null : Promise.reject(e)),
      pedirApi(`/estadisticas/top${params}`).catch((e) => e.estado === 403 ? null : Promise.reject(e)),
    ]).then(([ocupacion, porDia, aprobacion, top]) => {
      if (activo) setDatos({ ocupacion, porDia, aprobacion, top })
    }).catch((e) => {
      if (activo) setError(e.message)
    }).finally(() => {
      if (activo) setCargando(false)
    })
    return () => { activo = false }
  }, [])

  async function exportar() {
    const params = `?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`
    setError('')
    try {
      const blob = await pedirApi(`/estadisticas/exportar.csv${params}`, { archivo: true })
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = 'estadisticas.csv'
      enlace.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(e.message)
    }
  }

  const maxDia = Math.max(1, ...(datos.porDia?.dias?.map((dia) => dia.reservas) || [0]))

  return (
    <section className="estadisticas">
      <title>ReservaFESC · Estadísticas</title>
      <h1>Estadísticas</h1>
      <form className="rango" onSubmit={(evento) => { evento.preventDefault(); void cargar() }}>
        <label>Desde <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></label>
        <label>Hasta <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></label>
        <button className="boton" type="submit" disabled={cargando}>{cargando ? 'Consultando...' : 'Consultar'}</button>
        {usuario.rol === 'administrador' && (
          <button className="boton" type="button" onClick={() => void exportar()}>Descargar CSV</button>
        )}
      </form>
      <MensajeError>{error}</MensajeError>
      {cargando && !datos.ocupacion && <p role="status">Cargando estadísticas...</p>}

      {datos.aprobacion && (
        <article>
          <h2>Tasa de aprobación</h2>
          {datos.aprobacion.porcentaje === null
            ? <p>{datos.aprobacion.mensaje}</p>
            : <p><strong>{datos.aprobacion.porcentaje}%</strong> ({datos.aprobacion.aprobadas} de {datos.aprobacion.decididas})</p>}
        </article>
      )}

      {datos.porDia && (
        <article>
          <h2>Reservas por día</h2>
          {/* La tabla de abajo da los mismos datos a los lectores de pantalla. */}
          <div className="grafico" aria-hidden="true">
            {datos.porDia.dias.map((dia) => (
              <div className="barra-contenedor" key={dia.fecha}>
                <span className="barra" style={{ height: `${(dia.reservas / maxDia) * 100}%` }} title={`${dia.fecha}: ${dia.reservas}`} />
                <span className="fecha">{dia.fecha.slice(5)}</span>
              </div>
            ))}
          </div>
          <table><thead><tr><th>Fecha</th><th>Reservas</th></tr></thead><tbody>{datos.porDia.dias.map((dia) => <tr key={dia.fecha}><td>{dia.fecha}</td><td>{dia.reservas}</td></tr>)}</tbody></table>
        </article>
      )}

      {datos.ocupacion && (
        <article>
          <h2>Ocupación por aula y franja</h2>
          {datos.ocupacion.aulas.length === 0 ? <p>Sin datos</p> : (
            <>
              <div className="grafico-ocupacion" role="img" tabIndex={0} aria-label="Gráfico de ocupación por aula">
                {datos.ocupacion.aulas.map((aula) => (
                  <div className="barra-ocupacion-contenedor" key={aula.id}>
                    <span className="porcentaje-ocupacion">{aula.porcentaje}%</span>
                    <span className="area-barra-ocupacion">
                      <span className="barra-ocupacion" style={{ height: `${aula.porcentaje}%` }} title={`${aula.nombre}: ${aula.porcentaje}%`} />
                    </span>
                    <span className="nombre-aula">{aula.nombre}</span>
                  </div>
                ))}
              </div>
              <table>
                <thead><tr><th>Aula</th><th>Ocupación</th><th>Detalle por franja</th></tr></thead>
                <tbody>{datos.ocupacion.aulas.map((aula) => (
                  <tr key={aula.id}><td>{aula.nombre}</td><td>{aula.porcentaje}%</td><td>{aula.franjas.map((franja) => `${FRANJAS[franja.franja]}: ${franja.reservas} (${franja.porcentaje}%)`).join('; ')}</td></tr>
                ))}</tbody>
              </table>
            </>
          )}
        </article>
      )}

      {datos.top && (
        <article className="listas-top">
          <section><h2>Top 5 personas</h2><ol>{datos.top.personas.map((persona) => <li key={persona.id}>{persona.nombre}: {persona.cantidad}</li>)}</ol></section>
          <section><h2>Top 5 aulas</h2><ol>{datos.top.aulas.map((aula) => <li key={aula.id}>{aula.nombre}: {aula.cantidad}</li>)}</ol></section>
        </article>
      )}
    </section>
  )
}

export default Estadisticas
