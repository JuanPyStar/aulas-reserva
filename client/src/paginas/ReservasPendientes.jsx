import { useApi } from '../api.js'
import { textoCuando } from '../franjas.js'

function ReservasPendientes() {
  const { datos, error, cargando } = useApi('/reservas?estado=pendiente')

  return (
    <>
      <title>ReservaFESC · Reservas pendientes</title>
      <h1>Reservas pendientes</h1>
      {cargando && <p role="status">Cargando reservas...</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {datos?.length === 0 && <p>No hay reservas pendientes.</p>}
      {datos?.length > 0 && (
        <ul className="usuarios">
          {datos.map(({ id, aula, usuario, fecha, franja, personas, motivo }) => (
            <li key={id} className="tarjeta">
              <div>
                <strong>Aula {aula.nombre}</strong>
                <br />
                {textoCuando(fecha, franja)}
                <br />
                Solicita: {usuario.nombre} ({usuario.correo})
                <br />
                Personas: {personas}
                <br />
                Motivo: {motivo}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default ReservasPendientes
