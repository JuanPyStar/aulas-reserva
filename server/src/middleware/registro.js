export function registrarPeticion(req, res, next) {
  // Sin lo que va después de «?»: al volver de Google ahí viaja el código de ingreso.
  const ruta = req.originalUrl.split("?")[0];
  res.on("finish", () => {
    console.log(`${req.method} ${ruta} ${res.statusCode}`);
  });
  next();
}
