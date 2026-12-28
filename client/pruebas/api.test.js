import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pedirApi } from '../src/api.js'

const responder = (respuesta) => {
  globalThis.fetch = async () => respuesta
}
const sinConexion = /No se pudo conectar/

test('devuelve los datos y envía el cuerpo como JSON', async () => {
  let enviado
  globalThis.fetch = async (url, opciones) => {
    enviado = { url, ...opciones }
    return Response.json({ ok: true }, { status: 201 })
  }
  assert.deepEqual(await pedirApi('/reservas', { method: 'POST', cuerpo: { a: 1 } }), { ok: true })
  assert.equal(enviado.url, '/api/reservas')
  assert.equal(enviado.body, '{"a":1}')
  assert.equal(enviado.headers['Content-Type'], 'application/json')
})

test('204 devuelve null', async () => {
  responder(new Response(null, { status: 204 }))
  assert.equal(await pedirApi('/x'), null)
})

test('usa el mensaje de error del servidor y conserva el estado', async () => {
  responder(Response.json({ error: 'El aula ya está reservada.' }, { status: 409 }))
  await assert.rejects(pedirApi('/x'), { message: 'El aula ya está reservada.', estado: 409 })
})

test('servidor apagado, respuesta vacía o que no es JSON', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('fetch failed')
  }
  await assert.rejects(pedirApi('/x'), sinConexion)
  responder(new Response('', { status: 500 }))
  await assert.rejects(pedirApi('/x'), sinConexion)
  responder(new Response('<html>', { status: 200 }))
  await assert.rejects(pedirApi('/x'), sinConexion)
})
