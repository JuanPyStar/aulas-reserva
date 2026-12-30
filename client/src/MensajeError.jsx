// El único mensaje de error de la aplicación. Sin texto no muestra nada.
function MensajeError({ children }) {
  return children ? <p role="alert" className="error">{children}</p> : null
}

export default MensajeError
