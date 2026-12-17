// HU5: filtra el listado por nombre mientras se escribe, sin distinguir mayúsculas.
const buscador = document.querySelector("#buscador");
const mensajeLista = document.querySelector("#mensaje-lista");

buscador.addEventListener("input", () => {
  const texto = buscador.value.trim().toLowerCase();
  const resultado = aulas.filter((aula) => aula.nombre.toLowerCase().includes(texto));
  mostrar(resultado);
  mensajeLista.textContent = resultado.length === 0 ? "No se encontraron aulas" : "";
});
