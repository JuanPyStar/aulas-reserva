import { esMismoRango, hoyEnColombia, semanaDe, sumarDias } from './semanas.js'

// Escoge una semana o una fecha. `rango` es { desde, hasta }, o null para todas (con `conTodas`).
// Con `children`, esos campos reemplazan al de una sola fecha.
function FiltroFechas({ rango, alCambiar, conTodas, children }) {
  const actual = semanaDe(hoyEnColombia())
  const mover = (dias) => alCambiar(semanaDe(sumarDias((rango ?? actual).desde, dias)))

  return (
    <div className="periodo">
      <div className="semanas" role="group" aria-label="Semana">
        <button className="boton secundario" type="button" onClick={() => mover(-7)}><span aria-hidden="true">‹</span> Semana anterior</button>
        <button className="boton secundario" type="button" aria-pressed={esMismoRango(rango, actual)} onClick={() => alCambiar(actual)}>Esta semana</button>
        <button className="boton secundario" type="button" onClick={() => mover(7)}>Semana siguiente <span aria-hidden="true">›</span></button>
        {conTodas && <button className="boton secundario" type="button" aria-pressed={rango === null} onClick={() => alCambiar(null)}>Todas</button>}
      </div>
      {children ?? (
        <label>
          Fecha específica
          <input
            type="date"
            value={rango && rango.desde === rango.hasta ? rango.desde : ''}
            onChange={({ target }) => alCambiar(target.value ? { desde: target.value, hasta: target.value } : actual)}
          />
        </label>
      )}
    </div>
  )
}

export default FiltroFechas
