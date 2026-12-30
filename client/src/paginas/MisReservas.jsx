import { useApi } from '../api.js'
import { FRANJAS } from '../franjas.js'

// La fecha llega sin hora: con UTC en los dos lados no se corre el día.
const formato = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' })

function MisReservas() {
  const { datos, error, cargando } = useApi('/reservas/mias')

  return (
    <>
      <title>ReservaFESC · Mis reservas</title>
      <h1>Mis reservas</h1>
      {cargando && <p role="status">Cargando reservas...</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {datos?.length === 0 && <p>Todavía no tiene reservas.</p>}
      {datos?.length > 0 && (
        <ul className="usuarios">
          {datos.map(({ id, aula, fecha, franja, estado }) => (
            <li key={id} className="tarjeta">
              <div>
                <strong>Aula {aula.nombre}</strong>
                <br />
                {formato.format(new Date(fecha))} · {FRANJAS[franja]}
              </div>
              <span>Estado: <strong>{estado}</strong></span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default MisReservas
