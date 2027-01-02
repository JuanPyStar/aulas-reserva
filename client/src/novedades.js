import { useEffect, useMemo, useState } from 'react'
import { useSesion } from './sesion.js'

// Para las listas con punto en el menú («mias» o «pendientes»). Entrega los id por resaltar y marca la lista como vista.
// shortcut: lo que cambie entre leer la lista y marcarla no enciende el punto; enviar la hora de lectura si llega a importar.
export function useNovedades(lista, datos, recargar) {
  const { novedades, marcarVistas } = useSesion()
  // Las ya marcadas: al recargar, el servidor no las vuelve a dar por nuevas, pero aquí se siguen resaltando.
  const [vistas, setVistas] = useState([])
  const nuevas = useMemo(() => datos?.filter(({ nueva }) => nueva).map(({ id }) => id) ?? [], [datos])
  const cantidad = novedades[lista]

  // Llegó algo con la pantalla abierta.
  useEffect(() => {
    if (cantidad > 0) recargar()
  }, [cantidad, recargar])

  useEffect(() => {
    if (nuevas.length > 0) void marcarVistas(lista).then(() => setVistas((previas) => [...previas, ...nuevas]))
  }, [nuevas, lista, marcarVistas])

  return [...vistas, ...nuevas]
}
