import assert from 'node:assert/strict'
import { test } from 'node:test'
import { filtrarAulas, textoContador } from '../src/filtroAulas.js'

const AULAS = [{ nombre: 'A103', capacidad: 30 }, { nombre: 'B201', capacidad: 20 }, { nombre: 'C305', capacidad: 45 }]
const nombres = (nombre, minima) => filtrarAulas(AULAS, nombre, minima).map((aula) => aula.nombre)

test('filtra por nombre, por capacidad mínima y por los dos', () => {
  assert.deepEqual(nombres('', ''), ['A103', 'B201', 'C305'])
  assert.deepEqual(nombres(' b2 ', ''), ['B201'])
  assert.deepEqual(nombres('', '30'), ['A103', 'C305'])
  assert.deepEqual(nombres('c', '30'), ['C305'])
  assert.deepEqual(nombres('zzz', ''), [])
})

test('el contador usa singular y plural', () => {
  assert.equal(textoContador(1), '1 aula')
  assert.equal(textoContador(0), '0 aulas')
  assert.equal(textoContador(5), '5 aulas')
})
