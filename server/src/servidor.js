import app from "./app.js";

if (!process.env.SESSION_SECRET) {
  console.error("Falta SESSION_SECRET en server/.env. En .env.example dice cómo generarlo.");
  process.exit(1);
}

const puerto = Number(process.env.PORT) || 3000;

app.listen(puerto, (error) => {
  if (error) {
    console.error(`No se pudo abrir el puerto ${puerto}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Servidor en http://localhost:${puerto}`);
});
