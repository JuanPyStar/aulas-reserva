import { expect, test } from 'vitest'

// Prueba temporal de #83: falla a propósito para comprobar que main queda bloqueada.
test('falla a propósito', () => {
  expect(1).toBe(2)
})
