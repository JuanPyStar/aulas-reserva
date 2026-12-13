// HU4: menú hamburguesa en pantallas pequeñas.
const botonMenu = document.getElementById("menu-boton");
const menu = document.getElementById("menu-principal");

function alternarMenu(abrir) {
  menu.classList.toggle("abierto", abrir);
  botonMenu.setAttribute("aria-expanded", String(abrir));
  botonMenu.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
}

botonMenu.addEventListener("click", () => alternarMenu(botonMenu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("abierto")) { alternarMenu(false); botonMenu.focus(); }
});
