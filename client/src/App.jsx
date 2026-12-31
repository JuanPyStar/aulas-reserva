import { Route, Routes } from 'react-router'
import Diseno from './Diseno.jsx'
import Protegida from './Protegida.jsx'
import AdminAulas from './paginas/AdminAulas.jsx'
import Aulas from './paginas/Aulas.jsx'
import Bloqueos from './paginas/Bloqueos.jsx'
import Historial from './paginas/Historial.jsx'
import Ingresar from './paginas/Ingresar.jsx'
import MisReservas from './paginas/MisReservas.jsx'
import NoEncontrada from './paginas/NoEncontrada.jsx'
import Reservar from './paginas/Reservar.jsx'
import ReservasPendientes from './paginas/ReservasPendientes.jsx'
import Estadisticas from './paginas/Estadisticas.jsx'
import Usuarios from './paginas/Usuarios.jsx'

// Cada módulo agrega aquí su ruta, y en permisos.js quién la puede abrir.
function App() {
  return (
    <Routes>
      <Route element={<Diseno />}>
        <Route element={<Protegida />}>
          <Route index element={<Aulas />} />
          <Route path="reservar" element={<Reservar />} />
          <Route path="mis-reservas" element={<MisReservas />} />
          <Route path="estadisticas" element={<Estadisticas />} />
          <Route path="admin/reservas" element={<ReservasPendientes />} />
          <Route path="admin/historial" element={<Historial />} />
          <Route path="admin/aulas" element={<AdminAulas />} />
          <Route path="admin/bloqueos" element={<Bloqueos />} />
          <Route path="usuarios" element={<Usuarios />} />
        </Route>
        <Route path="ingresar" element={<Ingresar />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}

export default App
