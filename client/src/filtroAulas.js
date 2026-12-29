export function filtrarAulas(aulas, nombre, minima) {
  const texto = nombre.trim().toLowerCase()
  return aulas.filter((aula) => aula.nombre.toLowerCase().includes(texto) && aula.capacidad >= Number(minima))
}

export function textoContador(cantidad) {
  return cantidad === 1 ? '1 aula' : `${cantidad} aulas`
}
