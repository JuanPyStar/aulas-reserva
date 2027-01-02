import { FRANJAS, textoDia } from './franjas.js'
import Icono from './Icono.jsx'

// Una reserva en una lista. `nueva` es el texto de la etiqueta que la resalta; los botones van en `children`.
function TarjetaReserva({ reserva, estado = reserva.estado, nueva, abierta, children }) {
  const { id, aula, usuario, fecha, franja, personas, motivo, motivo_cancelacion: cancelacion } = reserva
  return (
    <li id={`reserva-${id}`} className={`tarjeta reserva${nueva ? ' nueva' : ''}${abierta ? ' abierta' : ''}`}>
      <div className="cabecera">
        <h3><Icono nombre="aula" />Aula {aula.nombre}</h3>
        <span className={`estado ${estado}`}>{estado}</span>
      </div>
      {nueva && <p className="etiqueta">{nueva}</p>}
      <ul className="datos">
        <li><Icono nombre="fecha" />{textoDia(fecha)}</li>
        <li><Icono nombre="hora" />{FRANJAS[franja]}</li>
        {usuario && <li><Icono nombre="persona" /><span>{usuario.nombre}<br /><small>{usuario.correo}</small></span></li>}
        <li><Icono nombre="personas" />{personas} {personas === 1 ? 'persona' : 'personas'}</li>
        <li><Icono nombre="motivo" />{motivo}</li>
      </ul>
      {cancelacion && <p className="nota">{cancelacion}</p>}
      {children}
    </li>
  )
}

export default TarjetaReserva
