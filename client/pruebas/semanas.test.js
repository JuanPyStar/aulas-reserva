import assert from 'node:assert/strict'
import { test } from 'node:test'
import { agruparReservas, enRango, semanaDe, sumarDias, textoRango } from '../src/semanas.js'

test('la semana va de lunes a domingo, también al cambiar de año', () => {
  const semana = { desde: '2026-12-28', hasta: '2027-01-03' }
  for (const dia of ['2026-12-28', '2027-01-02', '2027-01-03']) assert.deepEqual(semanaDe(dia), semana)
  assert.equal(semanaDe('2027-01-04').desde, '2027-01-04')
  assert.equal(sumarDias('2027-03-01', -1), '2027-02-28')
})

test('el rango incluye los dos extremos, y sin rango entran todas', () => {
  const rango = { desde: '2027-01-04', hasta: '2027-01-10' }
  assert.deepEqual(['2027-01-03', '2027-01-04', '2027-01-10', '2027-01-11'].map((f) => enRango(f, rango)), [false, true, true, false])
  assert.equal(enRango('2020-01-01', null), true)
  assert.equal(textoRango(null, '2027-01-02'), 'Todas las fechas')
  assert.match(textoRango(semanaDe('2026-12-26'), '2027-01-02'), /^Semana pasada/)
})

test('en la semana actual se ven también las próximas y las anteriores que interesan', () => {
  const hoy = '2027-01-02'
  const reservas = ['2026-12-20', '2026-12-21', '2026-12-30', '2027-01-05'].map((fecha) => ({ fecha }))
  const ver = (rango) => agruparReservas(reservas, rango, hoy, ({ fecha }) => fecha === '2026-12-21').map((g) => g.reservas.map((r) => r.fecha))
  assert.deepEqual(ver(semanaDe(hoy)), [['2026-12-30'], ['2027-01-05'], ['2026-12-21']])
  assert.deepEqual(ver(semanaDe('2026-12-21')), [['2026-12-21']])
  assert.deepEqual(ver({ desde: hoy, hasta: hoy }), [[]])
})
