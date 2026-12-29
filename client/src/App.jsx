import { Route, Routes } from 'react-router'
import Diseno from './Diseno.jsx'
import Aulas from './paginas/Aulas.jsx'
import Ingresar from './paginas/Ingresar.jsx'
import NoEncontrada from './paginas/NoEncontrada.jsx'
import Reservar from './paginas/Reservar.jsx'
import Estadisticas from './paginas/Estadisticas.jsx'

// Cada módulo agrega aquí su ruta.
function App() {
  return (
    <Routes>
      <Route element={<Diseno />}>
        <Route index element={<Aulas />} />
        <Route path="reservar" element={<Reservar />} />
        <Route path="estadisticas" element={<Estadisticas />} />
        <Route path="ingresar" element={<Ingresar />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}

export default App
