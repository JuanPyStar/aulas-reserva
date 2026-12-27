import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 no lee el .env por su cuenta.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "node prisma/seed.js" },
  // Sin env() para que `prisma generate` funcione tras `npm install`, antes de crear el .env.
  datasource: { url: process.env.DATABASE_URL },
});
