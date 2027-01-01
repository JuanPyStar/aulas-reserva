import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import { useSesion } from '../sesion.js'
import MensajeError from '../MensajeError.jsx'

const ROLES = ['estudiante', 'docente', 'administrador']

function Usuarios() {
  const { usuario: actual, recargar } = useSesion()
  const { datos, error, cargando } = useApi('/usuarios')
  // Los roles escogidos que todavía no se han guardado, por id de usuario.
  const [elegidos, setElegidos] = useState({})
  // Los roles que ya se cambiaron en esta pantalla, por id de usuario.
  const [cambios, setCambios] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)

  async function cambiar(usuario, rol) {
    setGuardando(true)
    setAviso(null)
    try {
      await pedirApi(`/usuarios/${usuario.id}/rol`, { method: 'PATCH', cuerpo: { rol } })
      setCambios((previos) => ({ ...previos, [usuario.id]: rol }))
      setAviso({ texto: `${usuario.nombre} ahora tiene el rol ${rol}.` })
      // Si se cambió a sí mismo, su menú y sus permisos también cambian.
      if (usuario.id === actual.id) await recargar()
    } catch (fallo) {
      setAviso({ texto: fallo.message, error: true })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <title>ReservaFESC · Usuarios</title>
      <h1>Usuarios</h1>
      <p>Escoja el rol y pulse «Guardar».</p>
      <output className="exito">{aviso && !aviso.error && aviso.texto}</output>
      <MensajeError>{aviso?.error && aviso.texto}</MensajeError>
      {cargando && <p>Cargando usuarios...</p>}
      <MensajeError>{error}</MensajeError>
      {datos && (
        <ul className="usuarios">
          {datos.map((usuario) => {
            const guardado = cambios[usuario.id] ?? usuario.rol
            const elegido = elegidos[usuario.id] ?? guardado
            return (
              <li key={usuario.id} className="tarjeta">
                <div>
                  <strong>{usuario.nombre}</strong>{!usuario.activo && ' (desactivado)'}
                  <br />
                  {usuario.correo}
                </div>
                <div className="acciones">
                  <select
                    aria-label={`Rol de ${usuario.nombre}`}
                    value={elegido}
                    disabled={guardando}
                    onChange={(evento) => setElegidos((previos) => ({ ...previos, [usuario.id]: evento.target.value }))}
                  >
                    {ROLES.map((rol) => <option key={rol}>{rol}</option>)}
                  </select>
                  <button
                    className="boton"
                    type="button"
                    aria-label={`Guardar el rol de ${usuario.nombre}`}
                    disabled={guardando || elegido === guardado}
                    onClick={() => void cambiar(usuario, elegido)}
                  >
                    Guardar
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default Usuarios
