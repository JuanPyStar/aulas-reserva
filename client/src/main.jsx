import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import ProveedorSesion from './ProveedorSesion.jsx'
import '@fontsource-variable/inter'
import './estilos.css'

// El título de index.html solo cubre la carga: si se queda, tapa el <title> de cada página.
document.querySelector('title')?.remove()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorSesion>
        <App />
      </ProveedorSesion>
    </BrowserRouter>
  </StrictMode>,
)
