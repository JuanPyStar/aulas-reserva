// Pregunta antes de un cambio, con <dialog> del navegador: atrapa el foco, cierra con Escape y devuelve el foco.
// Entrega true solo si se pulsa el botón con el texto de `accion`.
export function confirmar(texto, accion) {
  const dialogo = document.createElement('dialog')
  dialogo.innerHTML = `
    <form method="dialog">
      <p id="pregunta"></p>
      <div class="acciones">
        <button class="boton secundario">Volver</button>
        <button class="boton" value="si"></button>
      </div>
    </form>`
  dialogo.setAttribute('aria-labelledby', 'pregunta')
  // textContent y no innerHTML: el texto lleva nombres de aulas.
  dialogo.querySelector('p').textContent = texto
  dialogo.querySelector('[value="si"]').textContent = accion
  document.body.append(dialogo)
  dialogo.showModal()
  return new Promise((resolver) => {
    dialogo.addEventListener('close', () => {
      dialogo.remove()
      resolver(dialogo.returnValue === 'si')
    })
  })
}
