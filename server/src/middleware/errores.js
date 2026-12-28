// Error con un mensaje que el usuario sí puede leer.
// Uso en un servicio: throw new ErrorApi(409, "El aula ya está reservada en esa franja.");
export class ErrorApi extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

export function rutaNoEncontrada(req, res, next) {
  next(new ErrorApi(404, "La dirección no existe."));
}

// Express reconoce este manejador porque recibe cuatro parámetros.
export function manejarErrores(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ErrorApi) {
    return res.status(error.estado).json({ error: error.message });
  }

  // Errores 4xx de Express, como un JSON mal escrito o demasiado grande.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: "Los datos enviados no son válidos." });
  }

  // El detalle queda en la consola; al usuario no se le muestra.
  console.error(error);
  res.status(500).json({ error: "Ocurrió un error en el servidor. Intente de nuevo." });
}
