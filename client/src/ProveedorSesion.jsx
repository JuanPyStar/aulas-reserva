import { useCallback, useEffect, useMemo, useState } from 'react'
import { cerrarSesion, pedirApi } from './api.js'
import { ContextoSesion } from './sesion.js'

// Pregunta al servidor quién ingresó antes de mostrar cualquier pantalla.
function ProveedorSesion({ children }) {
  const [estado, setEstado] = useState({ cargando: true })

  const recargar = useCallback(
    () =>
      pedirApi('/yo').then(
        (usuario) => setEstado({ usuario }),
        (error) => setEstado(error.estado === 401 ? { usuario: null } : { error: error.message }),
      ),
    [],
  )

  useEffect(() => {
    void recargar()
  }, [recargar])

  const valor = useMemo(
    () => ({
      usuario: estado.usuario,
      recargar,
      salir: async () => {
        await cerrarSesion()
        setEstado({ usuario: null })
      },
    }),
    [estado.usuario, recargar],
  )

  if (estado.cargando) return <main><p role="status">Cargando...</p></main>
  if (estado.error) {
    return (
      <main>
        <p role="alert" className="error">{estado.error}</p>
        <button className="boton" type="button" onClick={() => void recargar()}>Reintentar</button>
      </main>
    )
  }
  return <ContextoSesion value={valor}>{children}</ContextoSesion>
}

export default ProveedorSesion
