// Fechas como texto AAAA-MM-DD: se comparan y se ordenan tal cual. La semana va de lunes a domingo.
const DIA_MS = 86400000

export function hoyEnColombia(dias = 0) {
  return new Date(Date.now() + dias * DIA_MS).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
}

export function sumarDias(fecha, dias) {
  return new Date(Date.parse(fecha) + dias * DIA_MS).toISOString().slice(0, 10)
}

export function semanaDe(fecha) {
  const desde = sumarDias(fecha, -((new Date(fecha).getUTCDay() + 6) % 7))
  return { desde, hasta: sumarDias(desde, 6) }
}

export function esMismoRango(a, b) {
  return a?.desde === b?.desde && a?.hasta === b?.hasta
}

// Sin rango son todas las fechas.
export function enRango(fecha, rango) {
  return !rango || (fecha >= rango.desde && fecha <= rango.hasta)
}

const formato = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' })

export function textoRango(rango, hoy) {
  if (!rango) return 'Todas las fechas'
  const fechas = formato.formatRange(new Date(rango.desde), new Date(rango.hasta))
  if (esMismoRango(rango, semanaDe(hoy))) return `Esta semana: ${fechas}`
  if (esMismoRango(rango, semanaDe(sumarDias(hoy, -7)))) return `Semana pasada: ${fechas}`
  return fechas
}

// En la semana actual también van, debajo, las que siguen y las anteriores que todavía interesan.
export function agruparReservas(reservas, rango, hoy, interesaAnterior) {
  const grupos = [{ titulo: textoRango(rango, hoy), reservas: reservas.filter(({ fecha }) => enRango(fecha, rango)) }]
  if (esMismoRango(rango, semanaDe(hoy))) {
    grupos.push(
      { titulo: 'Próximas semanas', reservas: reservas.filter(({ fecha }) => fecha > rango.hasta) },
      { titulo: 'Semanas anteriores', reservas: reservas.filter((reserva) => reserva.fecha < rango.desde && interesaAnterior(reserva)) },
    )
  }
  return grupos.filter((grupo, i) => i === 0 || grupo.reservas.length > 0)
}
