// HU2: interfaz de inicio de sesión (sin autenticación real todavía).
const form = document.getElementById("form-login");
const correo = document.getElementById("correo");
const contrasena = document.getElementById("contrasena");
const verClave = document.getElementById("ver-clave");
const mensaje = document.getElementById("login-mensaje");

const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function marcarError(input, texto) {
  const error = document.getElementById(`error-${input.id}`);
  error.textContent = texto;
  input.setAttribute("aria-invalid", texto ? "true" : "false");
  return !texto;
}

function validarCorreo() {
  const valor = correo.value.trim();
  if (!valor) return marcarError(correo, "Escribe tu correo.");
  if (!formatoCorreo.test(valor)) return marcarError(correo, "El correo no tiene un formato válido.");
  return marcarError(correo, "");
}

function validarContrasena() {
  if (!contrasena.value) return marcarError(contrasena, "Escribe tu contraseña.");
  return marcarError(contrasena, "");
}

verClave.addEventListener("click", () => {
  const oculta = contrasena.type === "password";
  contrasena.type = oculta ? "text" : "password";
  verClave.textContent = oculta ? "Ocultar" : "Ver";
  verClave.setAttribute("aria-pressed", String(oculta));
  verClave.setAttribute("aria-label", oculta ? "Ocultar contraseña" : "Mostrar contraseña");
});

// Al corregir un campo, el error desaparece mientras se escribe.
correo.addEventListener("input", () => correo.getAttribute("aria-invalid") === "true" && validarCorreo());
contrasena.addEventListener("input", () => contrasena.getAttribute("aria-invalid") === "true" && validarContrasena());

form.addEventListener("submit", (evento) => {
  // Por ahora solo es la interfaz: nunca se envía al servidor.
  evento.preventDefault();
  mensaje.textContent = "";
  mensaje.className = "login-mensaje";

  const correoOk = validarCorreo();
  const claveOk = validarContrasena();

  if (!correoOk) { correo.focus(); return; }
  if (!claveOk) { contrasena.focus(); return; }

  mensaje.textContent = "Datos válidos. La autenticación se conectará en un próximo sprint.";
  mensaje.classList.add("ok");
});
