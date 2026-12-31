import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cerrarSesion } from '../src/api.js'
import { menuDe, puedeAbrir } from '../src/permisos.js'

const nombres = (rol) => menuDe(rol).map((pantalla) => pantalla.nombre)

test('el menú cambia según el rol', () => {
  assert.deepEqual(nombres('estudiante'), ['Aulas', 'Reservar', 'Mis reservas'])
  assert.deepEqual(nombres('docente'), ['Aulas', 'Reservar', 'Mis reservas', 'Estadísticas'])
  assert.deepEqual(nombres('administrador'), ['Aulas', 'Reservar', 'Mis reservas', 'Estadísticas', 'Reservas pendientes', 'Historial', 'Administrar aulas', 'Bloqueos', 'Usuarios'])
  assert.deepEqual(nombres('otro'), [])
})

test('una ruta escrita a mano respeta el rol', () => {
  assert.equal(puedeAbrir('estudiante', '/estadisticas'), false)
  assert.equal(puedeAbrir('estudiante', '/Estadisticas/'), false)
  assert.equal(puedeAbrir('docente', '/usuarios'), false)
  assert.equal(puedeAbrir('docente', '/admin/reservas'), false)
  assert.equal(puedeAbrir('docente', '/estadisticas/'), true)
  assert.equal(puedeAbrir('estudiante', '/'), true)
})

test('cerrar sesión llama a /auth/salir, fuera de /api', async () => {
  let enviado
  globalThis.fetch = async (url, opciones) => {
    enviado = { url, ...opciones }
    return new Response(null, { status: 204 })
  }
  await cerrarSesion()
  assert.equal(enviado.url, '/auth/salir')
  assert.equal(enviado.method, 'POST')
})
