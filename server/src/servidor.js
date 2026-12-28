import app from "./app.js";

const puerto = Number(process.env.PORT) || 3000;

app.listen(puerto, (error) => {
  if (error) {
    console.error(`No se pudo abrir el puerto ${puerto}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Servidor en http://localhost:${puerto}`);
});
