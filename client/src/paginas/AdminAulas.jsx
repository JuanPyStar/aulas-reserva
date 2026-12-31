import { useState } from 'react'
import { pedirApi, useApi } from '../api.js'
import MensajeError from '../MensajeError.jsx'

function AdminAulas() {
  const { datos, error, cargando } = useApi('/aulas')
  // Las aulas creadas o cambiadas en esta pantalla, por id.
  const [guardadas, setGuardadas] = useState({})
  const [editando, setEditando] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [creadas, setCreadas] = useState(0)

  const aulas = Object.values({
    ...Object.fromEntries((datos ?? []).map((aula) => [aula.id, aula])),
    ...guardadas,
  }).sort((a, b) => a.nombre.localeCompare(b.nombre))

  async function guardar(id, cuerpo, hecho) {
    setGuardando(true)
    setAviso(null)
    try {
      const aula = await pedirApi(id ? `/aulas/${id}` : '/aulas', { method: id ? 'PATCH' : 'POST', cuerpo })
      setGuardadas((previas) => ({ ...previas, [aula.id]: aula }))
      setAviso({ texto: `${aula.nombre}: ${hecho}.` })
      return true
    } catch (fallo) {
      setAviso({ texto: fallo.message, error: true })
      return false
    } finally {
      setGuardando(false)
    }
  }

  async function enviar(evento) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    const cuerpo = {
      nombre: campos.get('nombre'),
      capacidad: Number(campos.get('capacidad')),
      ubicacion: campos.get('ubicacion'),
    }
    if (await guardar(editando?.id, cuerpo, editando ? 'cambios guardados' : 'aula creada')) {
      setEditando(null)
      setCreadas((n) => n + 1) // vacía el formulario
    }
  }

  return (
    <>
      <title>ReservaFESC · Administrar aulas</title>
      <h1>Administrar aulas</h1>
      <form className="formulario" key={editando?.id ?? `nueva-${creadas}`} onSubmit={(evento) => void enviar(evento)}>
        <h2>{editando ? `Editar ${editando.nombre}` : 'Crear un aula'}</h2>
        <p>
          <label htmlFor="nombre">Nombre</label>
          <input id="nombre" name="nombre" required maxLength={100} autoFocus={Boolean(editando)} defaultValue={editando?.nombre} />
        </p>
        <p>
          <label htmlFor="capacidad">Capacidad</label>
          <input id="capacidad" name="capacidad" type="number" min="1" max="2147483647" step="1" required defaultValue={editando?.capacidad} />
        </p>
        <p>
          <label htmlFor="ubicacion">Ubicación</label>
          <input id="ubicacion" name="ubicacion" required maxLength={100} defaultValue={editando?.ubicacion} />
        </p>
        <button className="boton" type="submit" disabled={guardando}>{editando ? 'Guardar cambios' : 'Crear aula'}</button>
        {editando && <button className="boton secundario" type="button" onClick={() => setEditando(null)}>Cancelar</button>}
      </form>

      <output className="exito">{aviso && !aviso.error && aviso.texto}</output>
      <MensajeError>{aviso?.error && aviso.texto}</MensajeError>
      {cargando && <p>Cargando aulas...</p>}
      <MensajeError>{error}</MensajeError>
      <ul className="usuarios">
        {aulas.map((aula) => (
          <li key={aula.id} className="tarjeta">
            <div>
              <strong>{aula.nombre}</strong>{!aula.activa && ' (inactiva)'}
              <br />
              {aula.capacidad} personas · {aula.ubicacion}
            </div>
            <div className="acciones">
              <button className="boton secundario" type="button" aria-label={`Editar ${aula.nombre}`} disabled={guardando} onClick={() => { setAviso(null); setEditando(aula); window.scrollTo(0, 0) }}>
                Editar
              </button>
              <button
                className={`boton ${aula.activa ? 'peligro' : 'secundario'}`}
                type="button"
                aria-label={`${aula.activa ? 'Desactivar' : 'Activar'} ${aula.nombre}`}
                disabled={guardando}
                onClick={() => void guardar(aula.id, { activa: !aula.activa }, aula.activa ? 'aula desactivada' : 'aula activada')}
              >
                {aula.activa ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default AdminAulas
