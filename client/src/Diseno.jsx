import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { menuDe } from './permisos.js'
import { useSesion } from './sesion.js'
import MensajeError from './MensajeError.jsx'

function Diseno() {
  const { usuario, salir } = useSesion()
  const { pathname } = useLocation()
  // La ruta donde falló el cierre: al cambiar de pantalla, el aviso se va.
  const [falloEn, setFalloEn] = useState(null)

  async function cerrar() {
    setFalloEn(null)
    try {
      await salir()
    } catch {
      setFalloEn(pathname)
    }
  }

  return (
    <>
      <header>
        <p className="marca">ReservaFESC</p>
        <nav aria-label="Principal">
          <ul>
            {usuario
              ? menuDe(usuario.rol).map(({ ruta, nombre }) => (
                  <li key={ruta}><NavLink to={ruta} end>{nombre}</NavLink></li>
                ))
              : <li><NavLink to="/ingresar">Ingresar</NavLink></li>}
          </ul>
        </nav>
        {usuario && (
          <div className="sesion">
            <span>{usuario.nombre} ({usuario.rol})</span>
            <button className="boton" type="button" onClick={() => void cerrar()}>Cerrar sesión</button>
          </div>
        )}
      </header>

      <main>
        <MensajeError>{falloEn === pathname && 'No se pudo cerrar la sesión. Intente de nuevo.'}</MensajeError>
        <Outlet />
      </main>

      <footer>
        <p>Contacto: reservas@ejemplo.com</p>
      </footer>
    </>
  )
}

export default Diseno
