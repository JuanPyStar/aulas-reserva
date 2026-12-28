import { Link } from 'react-router'

function NoEncontrada() {
  return (
    <>
      <title>ReservaFESC · Página no encontrada</title>
      <h1>Página no encontrada</h1>
      <p>La dirección que abrió no existe.</p>
      <Link className="boton" to="/">Volver a las aulas</Link>
    </>
  )
}

export default NoEncontrada
