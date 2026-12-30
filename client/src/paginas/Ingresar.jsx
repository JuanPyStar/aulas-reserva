import { Navigate, useSearchParams } from 'react-router'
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
  const { usuario } = useSesion()

  if (usuario) return <Navigate to="/" replace />

  return (
    <section className="tarjeta login">
      <title>ReservaFESC · Iniciar sesión</title>
      <h1>Iniciar sesión</h1>
      {codigo && (
        <p role="alert" className="error">
          {MENSAJES[codigo] ?? 'No se pudo ingresar con Google. Intente de nuevo.'}
        </p>
      )}
      <p>Use su cuenta institucional de la FESC.</p>
      {/* Enlace normal y no <Link>: sale de la aplicación hacia el servidor. */}
      <a className="boton" href="/auth/google">Ingresar con Google</a>
    </section>
  )
}

export default Ingresar
