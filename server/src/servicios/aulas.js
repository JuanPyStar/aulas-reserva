import { buscarAula, buscarAulas, buscarPorNombre, guardarAula, insertarAula } from "../datos/aulas.js";
import { buscarBloqueo, buscarBloqueosDesde } from "../datos/bloqueos.js";
import { buscarOcupadas, FRANJAS } from "../datos/reservas.js";
import { ErrorApi } from "../middleware/errores.js";
import { fechaValida, hoyEnColombia, soloFecha } from "./fechas.js";

const ENTERO_MAXIMO = 2147483647; // integer de PostgreSQL
export const esEnteroPositivo = (valor) => Number.isInteger(valor) && valor > 0 && valor <= ENTERO_MAXIMO;
const REPETIDO = "Ya existe un aula con ese nombre.";

// Las reglas de las aulas van aquí. El listado muestra todas, también las inactivas,
// con sus bloqueos actuales y próximos para que se sepa cuándo no están disponibles y por qué.
export async function listarAulas() {
  const [aulas, bloqueos] = await Promise.all([buscarAulas(), buscarBloqueosDesde(new Date(hoyEnColombia()))]);
  return aulas.map((aula) => ({
    ...aula,
    bloqueos: bloqueos
      .filter(({ aula_id }) => aula_id === aula.id)
      .map(({ desde, hasta, motivo }) => ({ desde: soloFecha(desde), hasta: soloFecha(hasta), motivo })),
  }));
}

// HU-10. Dice si cada franja está ocupada, pero no por quién.
export async function consultarFranjas(id, fecha) {
  if (!esEnteroPositivo(id)) throw new ErrorApi(400, "El aula indicada no es válida.");
  if (!fechaValida(fecha)) throw new ErrorApi(400, "Escoja una fecha válida.");
  if (!(await buscarAula(id))) throw new ErrorApi(404, "El aula no existe.");
  if (await buscarBloqueo(id, new Date(fecha))) return FRANJAS.map((franja) => ({ franja, estado: "bloqueada" }));
  const ocupadas = await buscarOcupadas(id, new Date(fecha));
  return FRANJAS.map((franja) => ({ franja, estado: ocupadas.includes(franja) ? "ocupada" : "libre" }));
}

export async function crearAula(cuerpo) {
  const datos = validar(cuerpo, ["nombre", "capacidad", "ubicacion"]);
  return guardar(datos, undefined, () => insertarAula(datos));
}

// Desactivar es cambiar `activa`: el aula no se borra y conserva sus reservas (RN-07).
export async function editarAula(id, cuerpo) {
  if (!esEnteroPositivo(id)) throw new ErrorApi(400, "El aula indicada no es válida.");
  const datos = validar(cuerpo, []);
  return guardar(datos, id, () => guardarAula(id, datos));
}

// Devuelve solo los campos conocidos; los obligatorios deben venir todos.
function validar(cuerpo, obligatorios) {
  const datos = {};
  for (const campo of ["nombre", "capacidad", "ubicacion", "activa"]) {
    let valor = cuerpo?.[campo];
    if (valor === undefined && !obligatorios.includes(campo)) continue;
    if (campo === "capacidad") {
      if (!esEnteroPositivo(valor)) throw new ErrorApi(400, "La capacidad debe ser un número entero mayor que 0.");
    } else if (campo === "activa") {
      if (typeof valor !== "boolean") throw new ErrorApi(400, "El estado del aula no es válido.");
    } else {
      valor = typeof valor === "string" ? valor.trim() : "";
      if (!valor || valor.length > 100) {
        throw new ErrorApi(400, `Escriba ${campo === "nombre" ? "el nombre" : "la ubicación"} (máximo 100 caracteres).`);
      }
    }
    datos[campo] = valor;
  }
  if (Object.keys(datos).length === 0) throw new ErrorApi(400, "No hay datos para cambiar.");
  return datos;
}

async function guardar(datos, id, escribir) {
  if (datos.nombre && (await buscarPorNombre(datos.nombre, id))) throw new ErrorApi(409, REPETIDO);
  try {
    return await escribir();
  } catch (error) {
    // P2002: otra petición guardó el mismo nombre a la vez. P2025: el aula no existe.
    if (error.code === "P2002") throw new ErrorApi(409, REPETIDO);
    if (error.code === "P2025") throw new ErrorApi(404, "El aula no existe.");
    throw error;
  }
}
