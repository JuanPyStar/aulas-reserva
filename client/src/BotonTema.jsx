import { useState } from 'react'

const raiz = document.documentElement

// Cambia entre claro y oscuro. Mientras nadie lo pulse, manda el tema del equipo (estilos.css).
function BotonTema() {
  const [oscuro, setOscuro] = useState(() =>
    raiz.dataset.tema ? raiz.dataset.tema === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches,
  )

  function cambiar() {
    const tema = oscuro ? 'claro' : 'oscuro'
    raiz.dataset.tema = tema
    setOscuro(!oscuro)
    try {
      localStorage.setItem('tema', tema) // index.html lo lee antes de pintar
    } catch {
      // Sin almacenamiento, el tema dura hasta recargar.
    }
  }

  return (
    <button className="boton secundario icono" type="button" aria-label="Modo oscuro" title="Modo oscuro" aria-pressed={oscuro} onClick={cambiar}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {oscuro
          ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
          : <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />}
      </svg>
    </button>
  )
}

export default BotonTema
