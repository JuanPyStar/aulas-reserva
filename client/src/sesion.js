import { createContext, useContext } from 'react'

export const ContextoSesion = createContext(null)

// const { usuario, salir, recargar } = useSesion(). Sin sesión, usuario es null.
export function useSesion() {
  return useContext(ContextoSesion)
}
