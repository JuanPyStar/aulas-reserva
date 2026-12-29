import { NavLink, Outlet } from 'react-router'

function Diseno() {
  return (
    <>
      <header>
        <p className="marca">ReservaFESC</p>
        <nav>
          <ul>
            <li><NavLink to="/" end>Aulas</NavLink></li>
            <li><NavLink to="/reservar">Reservar</NavLink></li>
            <li><NavLink to="/estadisticas">Estadísticas</NavLink></li>
            <li><NavLink to="/ingresar">Ingresar</NavLink></li>
          </ul>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <p>Contacto: reservas@ejemplo.com</p>
      </footer>
    </>
  )
}

export default Diseno
