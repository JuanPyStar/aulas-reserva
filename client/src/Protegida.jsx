import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { puedeAbrir } from './permisos.js'
import { useSesion } from './sesion.js'

// Envuelve las rutas que necesitan sesión. El rol de cada una está en permisos.js.
function Protegida() {
  const { usuario } = useSesion()
  const { pathname } = useLocation()

  if (!usuario) return <Navigate to="/ingresar" replace />
  if (!puedeAbrir(usuario.rol, pathname)) {
    return (
      <>
        <title>ReservaFESC · Sin permiso</title>
        <h1>No tiene permiso</h1>
        <p>Su rol no puede abrir esta página.</p>
        <Link className="boton" to="/">Volver a las aulas</Link>
      </>
    )
  }
  return <Outlet />
}

export default Protegida
