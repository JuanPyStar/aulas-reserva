// Las 7 franjas de RN-01, con los mismos códigos que usa el servidor.
export const FRANJAS = {
  F06_08: '6:00 a 8:00',
  F08_10: '8:00 a 10:00',
  F10_12: '10:00 a 12:00',
  F14_16: '14:00 a 16:00',
  F16_18: '16:00 a 18:00',
  F18_20: '18:00 a 20:00',
  F20_22: '20:00 a 22:00',
}

// La fecha llega sin hora: con UTC en los dos lados no se corre el día.
const formato = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' })

export function textoFecha(fecha) {
  return formato.format(new Date(fecha))
}

const formatoDia = new Intl.DateTimeFormat('es-CO', { dateStyle: 'full', timeZone: 'UTC' })

// Con el día de la semana.
export function textoDia(fecha) {
  return formatoDia.format(new Date(fecha))
}

export function textoCuando(fecha, franja) {
  return `${textoFecha(fecha)} · ${FRANJAS[franja]}`
}
