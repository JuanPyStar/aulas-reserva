import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import prisma from "../src/datos/prisma.js";
import { hayBase, limpiarBase, sesionDe } from "./ayudante.js";

const NUEVA = { nombre: "F101", capacidad: 25, ubicacion: "Bloque F" };

describe.skipIf(!hayBase)("administración de aulas", () => {
  let agente;
  beforeEach(async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    await limpiarBase();
    await prisma.aulas.deleteMany();
    ({ agente } = await sesionDe("administrador"));
  });
  afterEach(() => vi.restoreAllMocks());

  const crear = (cambios) => agente.post("/api/aulas").send({ ...NUEVA, ...cambios });

  test("crea, edita y desactiva sin borrar (RN-07)", async () => {
    const creada = await crear();
    expect(creada.status).toBe(201);
    expect(creada.body).toMatchObject({ ...NUEVA, activa: true });

    const ruta = `/api/aulas/${creada.body.id}`;
    expect((await agente.patch(ruta).send({ capacidad: 40 })).body.capacidad).toBe(40);
    expect((await agente.patch(ruta).send({ activa: false })).body.activa).toBe(false);
    expect(await prisma.aulas.count()).toBe(1);
  });

  test("un nombre repetido da 409, sin distinguir mayúsculas", async () => {
    const primera = await crear();
    expect((await crear({ nombre: " f101 " })).status).toBe(409);
    const otra = await crear({ nombre: "G202" });
    expect((await agente.patch(`/api/aulas/${otra.body.id}`).send({ nombre: "F101" })).status).toBe(409);
    // Guardar un aula con su propio nombre no es repetirlo.
    expect((await agente.patch(`/api/aulas/${primera.body.id}`).send({ nombre: "F101" })).status).toBe(200);
  });

  test("«_», «%» y la barra en un nombre no son comodines", async () => {
    for (const nombre of ["T1X2", "T1_2", "T1%", "T1\\2"]) expect((await crear({ nombre })).status).toBe(201);
    expect((await crear({ nombre: "t1_2" })).status).toBe(409);
    expect((await crear({ nombre: "t1\\2" })).status).toBe(409);
  });

  test("dos altas simultáneas con el mismo nombre: una sola queda", async () => {
    const respuestas = await Promise.all([crear(), crear()]);
    expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  test.each([{ capacidad: 0 }, { capacidad: 2.5 }, { capacidad: "20" }, { capacidad: 3e9 }, { nombre: "  " }, { ubicacion: undefined }])(
    "datos no válidos dan 400: %o",
    async (cambios) => {
      expect((await crear(cambios)).status).toBe(400);
      expect(await prisma.aulas.count()).toBe(0);
    },
  );

  test("un aula que no existe da 404 y un id no válido da 400", async () => {
    expect((await agente.patch("/api/aulas/999999").send({ activa: false })).status).toBe(404);
    expect((await agente.patch("/api/aulas/abc").send({ activa: false })).status).toBe(400);
  });
});
