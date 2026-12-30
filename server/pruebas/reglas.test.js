import { describe, expect, test } from "vitest";
import { cancelarReserva, decidirReserva, validarOcupacionActiva, validarReserva } from "../src/reglas/reservas.js";

describe("reglas de reservas", () => {
  test("RN-02 rechaza una reserva activa duplicada", () => {
    expect(() => validarOcupacionActiva({ id: 1 })).toThrow("El aula ya está reservada");
  });

  test("RN-02 permite reservar si no existe una reserva activa", () => {
    expect(() => validarOcupacionActiva(null)).not.toThrow();
  });

  test("RN-03 rechaza hoy y fechas pasadas", () => {
    expect(() => validarReserva({
      fecha: "2027-01-01", hoy: "2027-01-01", personas: 1, capacidad: 10, motivo: "Clase", aulaActiva: true,
    })).toThrow("posterior");
  });

  test("RN-04 exige personas enteras mayores que cero y dentro de la capacidad", () => {
    expect(() => validarReserva({
      fecha: "2027-01-02", hoy: "2027-01-01", personas: 2.5, capacidad: 10, motivo: "Clase", aulaActiva: true,
    })).toThrow("número entero");
    expect(() => validarReserva({
      fecha: "2027-01-02", hoy: "2027-01-01", personas: 11, capacidad: 10, motivo: "Clase", aulaActiva: true,
    })).toThrow("capacidad");
  });

  test("RN-05 solo permite decidir una reserva pendiente", () => {
    expect(decidirReserva("pendiente", "aprobada").estado).toBe("aprobada");
    expect(() => decidirReserva("aprobada", "rechazada")).toThrow("ya fue decidida");
  });

  test("RN-06 permite cancelar pendiente o aprobada el mismo día pero no una pasada", () => {
    expect(cancelarReserva({ estadoActual: "pendiente", fecha: "2027-01-01", hoy: "2027-01-01" }).estado).toBe("cancelada");
    expect(cancelarReserva({ estadoActual: "aprobada", fecha: "2027-01-02", hoy: "2027-01-01" }).estado).toBe("cancelada");
    expect(() => cancelarReserva({ estadoActual: "aprobada", fecha: "2027-01-01", hoy: "2027-01-02" })).toThrow("ya pasó");
  });
});
