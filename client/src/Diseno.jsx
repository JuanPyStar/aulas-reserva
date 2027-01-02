import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { menuDe } from './permisos.js'
import { useSesion } from './sesion.js'
import BotonTema from './BotonTema.jsx'
import MensajeError from './MensajeError.jsx'

function Diseno() {
  const { usuario, salir, novedades } = useSesion()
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
        <p className="marca"><img src="/favicon.svg" alt="" width="32" height="32" />ReservaFESC</p>
        <nav aria-label="Principal">
          <ul>
            {usuario
              ? menuDe(usuario.rol).map(({ ruta, nombre, novedad }) => (
                  <li key={ruta}>
                    <NavLink to={ruta} end>
                      {nombre}
                      {novedades[novedad] > 0 && <span className="punto" role="img" aria-label={`, sin ver: ${novedades[novedad]}`} />}
                    </NavLink>
                  </li>
                ))
              : <li><NavLink to="/ingresar">Ingresar</NavLink></li>}
          </ul>
        </nav>
        <div className="sesion">
          {usuario && <span>{usuario.nombre} ({usuario.rol})</span>}
          <BotonTema />
          {usuario && <button className="boton secundario" type="button" onClick={() => void cerrar()}>Cerrar sesión</button>}
        </div>
      </header>

      <main>
        <MensajeError>{falloEn === pathname && 'No se pudo cerrar la sesión. Intente de nuevo.'}</MensajeError>
        <Outlet />
      </main>

      <footer>
        <p>Contacto: <a href="https://github.com/JuanPyStar/aulas-reserva">equipo aulas-reserva en GitHub</a></p>
      </footer>
    </>
  )
}

export default Diseno
