import { buscarAulas } from "../datos/aulas.js";

// Las reglas de las aulas van aquí. El listado muestra todas, también las inactivas.
export function listarAulas() {
  return buscarAulas();
}
