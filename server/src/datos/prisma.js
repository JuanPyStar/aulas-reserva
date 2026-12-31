import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

// Una sola conexión compartida: los demás archivos de datos/ importan esta.
const prisma = new PrismaClient({
  // Prisma envía las horas en UTC, pero sin decirlo: si la sesión usa otra zona, PostgreSQL las guarda corridas.
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, options: "-c TimeZone=UTC" }),
});

export default prisma;
