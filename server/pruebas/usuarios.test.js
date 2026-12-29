import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import prisma from "../src/datos/prisma.js";
import { hayBase, limpiarBase, sesionDe } from "./ayudante.js";

const crear = (nombre, datos) =>
  prisma.usuarios.create({ data: { nombre, correo: `${nombre}@fesc.edu.co`, ...datos } });
const rolDe = async (id) => (await prisma.usuarios.findUnique({ where: { id } })).rol;
const activos = () => prisma.usuarios.count({ where: { rol: "administrador", activo: true } });

afterEach(() => vi.restoreAllMocks());

describe.skipIf(!hayBase)("usuarios y roles", () => {
  let agente;
  let admin;
  const cambiar = (id, cuerpo) => agente.patch(`/api/usuarios/${id}/rol`).send(cuerpo);

  beforeEach(async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    await limpiarBase();
    ({ agente, usuario: admin } = await sesionDe("administrador"));
  });

  test("lista los usuarios con su rol", async () => {
    await crear("zoe", { rol: "docente" });
    const res = await agente.get("/api/usuarios");
    expect(res.status).toBe(200);
    expect(res.body.map((u) => [u.nombre, u.rol])).toEqual([["administrador", "administrador"], ["zoe", "docente"]]);
  });

  test("cambia el rol de otra persona", async () => {
    const { id } = await crear("ana");
    const res = await cambiar(id, { rol: "docente" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id, rol: "docente" });
    expect(await rolDe(id)).toBe("docente");
  });

  test("RN-08: no se puede quitar el último administrador", async () => {
    const res = await cambiar(admin.id, { rol: "docente" });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/último administrador/);
    expect(await rolDe(admin.id)).toBe("administrador");
  });

  test("RN-08: un administrador desactivado no cuenta", async () => {
    await crear("inactivo", { rol: "administrador", activo: false });
    expect((await cambiar(admin.id, { rol: "docente" })).status).toBe(409);
  });

  test("con otro administrador activo sí se puede", async () => {
    await crear("beto", { rol: "administrador" });
    expect((await cambiar(admin.id, { rol: "docente" })).status).toBe(200);
    expect(await activos()).toBe(1);
  });

  test("RN-08: dos cambios al mismo tiempo dejan un administrador", async () => {
    const { cambiarRol } = await import("../src/servicios/usuarios.js");
    for (let vez = 0; vez < 10; vez++) {
      await limpiarBase();
      const a = await crear("a", { rol: "administrador" });
      const b = await crear("b", { rol: "administrador" });
      const resultados = await Promise.allSettled([cambiarRol(a.id, "docente"), cambiarRol(b.id, "docente")]);
      expect(resultados.map((r) => r.status).sort()).toEqual(["fulfilled", "rejected"]);
      expect(resultados.find((r) => r.status === "rejected").reason.estado).toBe(409);
      expect(await activos()).toBe(1);
    }
  });

  test.each([
    ["rol inventado", "1", { rol: "jefe" }, 400],
    ["sin rol", "1", {}, 400],
    ["sin cuerpo", "1", undefined, 400],
    ["id que no es número", "abc", { rol: "docente" }, 400],
    ["id fuera de rango", "99999999999", { rol: "docente" }, 400],
    ["usuario que no existe", "2147483647", { rol: "docente" }, 404],
  ])("rechaza: %s", async (_caso, id, cuerpo, estado) => {
    const res = await cambiar(id, cuerpo);
    expect(res.status).toBe(estado);
    expect(res.body.error).toEqual(expect.any(String));
  });
});
