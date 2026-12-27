// HU5: filtra el listado mientras se escribe. Combina tres condiciones:
// nombre (sin distinguir mayúsculas), capacidad mínima y «solo libres».
const buscador = document.querySelector("#buscador");
const capacidadMinima = document.querySelector("#capacidad-minima");
const soloLibres = document.querySelector("#solo-libres");
const mensajeLista = document.querySelector("#mensaje-lista");

function aplicarFiltros() {
  const texto = buscador.value.trim().toLowerCase();
  // Campo vacío o borrado: Number("") da 0, así que no descarta ninguna aula.
  const minimo = Number(capacidadMinima.value);
  const resultado = aulas.filter((aula) =>
    aula.nombre.toLowerCase().includes(texto) &&
    aula.capacidad >= minimo &&
    (!soloLibres.checked || aula.libre)
  );
  mostrar(resultado);
  const contador = resultado.length === 1 ? "1 aula" : resultado.length + " aulas";
  mensajeLista.textContent = resultado.length === 0 ? "No se encontraron aulas" : contador;
}

buscador.addEventListener("input", aplicarFiltros);
capacidadMinima.addEventListener("input", aplicarFiltros);
soloLibres.addEventListener("change", aplicarFiltros);
aplicarFiltros();
