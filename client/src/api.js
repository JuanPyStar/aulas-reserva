import { useEffect, useState } from 'react'

// Único punto del cliente que habla con el servidor. La cookie de sesión viaja sola
// porque /api es la misma dirección que la página (en local, por el proxy de Vite).
export function pedirApi(ruta, opciones) {
  return pedir(`/api${ruta}`, opciones)
}

// Cerrar sesión queda fuera de /api, junto al ingreso.
export function cerrarSesion() {
  return pedir('/auth/salir', { method: 'POST' })
}

async function pedir(direccion, { cuerpo, ...opciones } = {}) {
  if (cuerpo !== undefined) {
    opciones.headers = { 'Content-Type': 'application/json', ...opciones.headers }
    opciones.body = JSON.stringify(cuerpo)
  }

  let respuesta
  let datos = null
  try {
    respuesta = await fetch(direccion, opciones)
    if (respuesta.status !== 204) datos = await respuesta.json()
  } catch {
    // Sin respuesta, o una respuesta correcta que no es JSON.
    if (!respuesta || respuesta.ok) throw new Error('No se pudo conectar con el servidor.')
  }

  if (!respuesta.ok) {
    const error = new Error(datos?.error ?? 'No se pudo conectar con el servidor.')
    error.estado = respuesta.status
    throw error
  }
  return datos
}

// Para leer datos al abrir una pantalla: const { datos, error, cargando } = useApi('/aulas')
export function useApi(ruta) {
  const [resultado, setResultado] = useState({})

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
  }, [ruta])

  const cargando = resultado.ruta !== ruta
  return cargando ? { cargando } : { cargando, datos: resultado.datos, error: resultado.error }
}
