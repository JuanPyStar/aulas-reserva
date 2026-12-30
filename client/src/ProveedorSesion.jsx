import { useCallback, useEffect, useMemo, useState } from 'react'
import { alVencerSesion, cerrarSesion, pedirApi } from './api.js'
import MensajeError from './MensajeError.jsx'
import { ContextoSesion } from './sesion.js'

// Pregunta al servidor quién ingresó antes de mostrar cualquier pantalla.
function ProveedorSesion({ children }) {
  const [estado, setEstado] = useState({ cargando: true })

  const recargar = useCallback(
    () =>
      pedirApi('/yo').then(
        (usuario) => setEstado({ usuario }),
        (error) =>
          setEstado((previo) =>
            error.estado === 401 ? { usuario: null, vencida: previo.vencida } : { error: error.message },
          ),
      ),
    [],
  )

  // Solo avisa de sesión vencida a quien ya había ingresado.
  useEffect(() => {
    alVencerSesion(() => setEstado((previo) => (previo.usuario ? { usuario: null, vencida: true } : previo)))
  }, [])

  useEffect(() => {
    void recargar()
  }, [recargar])

  const valor = useMemo(
    () => ({
      usuario: estado.usuario,
      vencida: estado.vencida,
      recargar,
      salir: async () => {
        await cerrarSesion()
        setEstado({ usuario: null })
      },
    }),
    [estado.usuario, estado.vencida, recargar],
  )

  if (estado.cargando) return <main><p role="status">Cargando...</p></main>
  if (estado.error) {
    return (
      <main>
        <MensajeError>{estado.error}</MensajeError>
        <button className="boton" type="button" onClick={() => void recargar()}>Reintentar</button>
      </main>
    )
  }
  return <ContextoSesion value={valor}>{children}</ContextoSesion>
}

export default ProveedorSesion
