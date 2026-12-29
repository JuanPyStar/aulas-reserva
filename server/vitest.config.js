import { defineConfig } from "vitest/config";

// Las pruebas borran usuarios: solo usan la base de DATABASE_URL_PRUEBAS, nunca la de DATABASE_URL.
const base = process.env.DATABASE_URL_PRUEBAS ?? "";

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: base,
      DATABASE_URL_PRUEBAS: base,
      SESSION_SECRET: "solo-para-pruebas",
      URL_PUBLICA: "http://localhost:5173",
      GOOGLE_CLIENT_ID: "cliente-de-prueba",
      GOOGLE_CLIENT_SECRET: "secreto-de-prueba",
      DOMINIO_PERMITIDO: "fesc.edu.co",
    },
    // Los archivos comparten la misma base.
    fileParallelism: false,
  },
});
