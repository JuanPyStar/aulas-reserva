import { Navigate, useSearchParams } from 'react-router'
import MensajeError from '../MensajeError.jsx'
import { useSesion } from '../sesion.js'

// El servidor vuelve a /ingresar?error=código cuando no puede abrir la sesión.
const MENSAJES = {
  dominio: 'Solo se puede ingresar con una cuenta institucional verificada (@fesc.edu.co). Intente con otra cuenta.',
  inactivo: 'Su usuario está desactivado. Hable con un administrador.',
  cancelado: 'Canceló el ingreso con Google.',
}

function Ingresar() {
  const [parametros] = useSearchParams()
  const codigo = parametros.get('error')
  const { usuario, vencida } = useSesion()

  if (usuario) return <Navigate to="/" replace />

  return (
    <div className="ingreso">
      <div className="panel">
        <div>
          <p className="titular">Reserve su aula en tres clics.</p>
          <p>Consulte la disponibilidad y solicite su reserva sin papeleo ni filas.</p>
        </div>
        <ul>
          <li>Reserva por franja</li>
          <li>Según capacidad</li>
          <li>Aprobación en línea</li>
        </ul>
      </div>
      <div>
        <section className="tarjeta login">
          <title>ReservaFESC · Iniciar sesión</title>
          <h1>Iniciar sesión</h1>
          <MensajeError>
            {codigo
              ? (Object.hasOwn(MENSAJES, codigo) ? MENSAJES[codigo] : 'No se pudo ingresar con Google. Intente de nuevo.')
              : vencida && 'Su sesión venció. Ingrese de nuevo.'}
          </MensajeError>
          <p>Use su cuenta institucional de la FESC. No necesita crear otra contraseña.</p>
          {/* Enlace normal y no <Link>: sale de la aplicación hacia el servidor. */}
          <a className="boton" href="/auth/google">Ingresar con Google</a>
        </section>
      </div>
    </div>
  )
}

export default Ingresar
