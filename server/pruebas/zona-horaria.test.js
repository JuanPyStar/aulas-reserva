import { afterAll, expect, test } from "vitest";
import prisma from "../src/datos/prisma.js";
import { hayBase } from "./ayudante.js";

afterAll(() => prisma.$disconnect());

// `source` distingue la zona que pide la aplicación de la que tenga el servidor: en CI ya es UTC.
test.skipIf(!hayBase)("la conexión pide UTC, sin importar la zona de PostgreSQL", async () => {
  const filas = await prisma.$queryRaw`SELECT setting, source FROM pg_settings WHERE name = 'TimeZone'`;
  expect(filas).toEqual([{ setting: "UTC", source: "client" }]);
});
