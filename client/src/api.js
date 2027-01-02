import { useCallback, useEffect, useState } from 'react'

// Único punto del cliente que habla con el servidor. La cookie de sesión viaja sola
// porque /api es la misma dirección que la página (en local, por el proxy de Vite).
export function pedirApi(ruta, opciones) {
  return pedir(`/api${ruta}`, opciones)
}

// El proveedor de sesión se anota aquí para enterarse de que el servidor ya no la reconoce.
let alVencer = () => {}
export function alVencerSesion(funcion) {
  alVencer = funcion
}

const SIN_CONEXION = 'No se pudo conectar con el servidor. Revise su conexión e intente de nuevo.'

// Cerrar sesión queda fuera de /api, junto al ingreso.
export function cerrarSesion() {
  return pedir('/auth/salir', { method: 'POST' })
}

// Con archivo: true devuelve la descarga como Blob en lugar de leer JSON.
async function pedir(direccion, { cuerpo, archivo, ...opciones } = {}) {
  if (cuerpo !== undefined) {
    opciones.headers = { 'Content-Type': 'application/json', ...opciones.headers }
    opciones.body = JSON.stringify(cuerpo)
  }

  let respuesta
  let datos = null
  try {
    respuesta = await fetch(direccion, opciones)
    if (respuesta.status !== 204) datos = await (archivo && respuesta.ok ? respuesta.blob() : respuesta.json())
  } catch {
    // Sin respuesta, o una respuesta correcta que no es JSON.
    if (!respuesta || respuesta.ok) throw new Error(SIN_CONEXION)
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401) alVencer()
    const error = new Error(datos?.error ?? SIN_CONEXION)
    error.estado = respuesta.status
    throw error
  }
  return datos
}

// Para leer datos al abrir una pantalla: const { datos, error, cargando } = useApi('/aulas')
// recargar() vuelve a pedirlos sin quitar los que se ven.
export function useApi(ruta) {
  const [resultado, setResultado] = useState({})
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const control = new AbortController()
    pedirApi(ruta, { signal: control.signal }).then(
      (datos) => {
        if (!control.signal.aborted) setResultado({ ruta, datos })
      },
      (error) => {
        if (!control.signal.aborted) setResultado({ ruta, error: error.message })
      },
    )
    return () => control.abort()
  }, [ruta, version])

  const cargando = resultado.ruta !== ruta
  const recargar = useCallback(() => setVersion((n) => n + 1), [])
  return cargando ? { cargando, recargar } : { cargando, recargar, datos: resultado.datos, error: resultado.error }
}
