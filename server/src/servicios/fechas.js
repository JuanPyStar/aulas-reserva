const FECHA = /^\d{4}-\d{2}-\d{2}$/;

// Solo acepta AAAA-MM-DD de un día que existe: «2027-02-30» no es válida.
export function fechaValida(valor) {
  if (!FECHA.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00.000Z`);
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

// El día de hoy en Colombia, como AAAA-MM-DD, sin importar la zona horaria del servidor.
export function hoyEnColombia() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
}
