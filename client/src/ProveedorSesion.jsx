import { useCallback, useEffect, useMemo, useState } from 'react'
import { alVencerSesion, cerrarSesion, pedirApi } from './api.js'
import MensajeError from './MensajeError.jsx'
import { ContextoSesion } from './sesion.js'

const SIN_NOVEDADES = { mias: 0, pendientes: 0 }
const CADA_MINUTO = 60000

// Pregunta al servidor quién ingresó antes de mostrar cualquier pantalla.
function ProveedorSesion({ children }) {
  const [estado, setEstado] = useState({ cargando: true })
  const [novedades, setNovedades] = useState(SIN_NOVEDADES)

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

  // El punto del menú. Si falla no se avisa: se vuelve a preguntar al minuto.
  const usuarioId = estado.usuario?.id
  useEffect(() => {
    if (!usuarioId) return undefined
    let activo = true
    const consultar = () => pedirApi('/reservas/novedades').then((datos) => { if (activo) setNovedades(datos) }, () => {})
    void consultar()
    const reloj = setInterval(() => void consultar(), CADA_MINUTO)
    return () => {
      activo = false
      clearInterval(reloj)
      setNovedades(SIN_NOVEDADES)
    }
  }, [usuarioId])

  const marcarVistas = useCallback(
    (lista) => pedirApi('/reservas/novedades', { method: 'PATCH', cuerpo: { lista } }).then(setNovedades, () => {}),
    [],
  )

  const valor = useMemo(
    () => ({
      usuario: estado.usuario,
      vencida: estado.vencida,
      recargar,
      novedades,
      marcarVistas,
      salir: async () => {
        await cerrarSesion()
        setEstado({ usuario: null })
      },
    }),
    [estado.usuario, estado.vencida, recargar, novedades, marcarVistas],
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
