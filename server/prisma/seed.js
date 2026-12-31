import prisma from "../src/datos/prisma.js";

const DIA = 24 * 60 * 60 * 1000;
const FRANJAS = ["F06_08", "F08_10", "F10_12", "F14_16", "F16_18", "F18_20", "F20_22"];
// Días respecto a hoy, con tres reservas en cada uno: 15 pasadas y 15 futuras.
const DIAS = [-14, -10, -7, -4, -2, 1, 2, 3, 4, 5];
const PASADAS = ["aprobada", "aprobada", "rechazada", "cancelada"];
const FUTURAS = ["pendiente", "aprobada", "pendiente", "cancelada"];

async function sembrar() {
  if ((await prisma.usuarios.count()) + (await prisma.aulas.count()) > 0) {
    console.log("La base ya tiene datos: no se cambió nada. Para empezar de cero: npx prisma migrate reset");
    return;
  }

  const usuarios = await prisma.usuarios.createManyAndReturn({
    data: [
      // ADMIN_CORREO: el correo real de quien será el primer administrador (HU-01).
      { correo: process.env.ADMIN_CORREO?.trim().toLowerCase() || "admin.prueba@fesc.edu.co", nombre: "Administrador de prueba", rol: "administrador" },
      { correo: "docente.prueba@fesc.edu.co", nombre: "Docente de prueba", rol: "docente" },
      { correo: "estudiante.prueba@fesc.edu.co", nombre: "Estudiante de prueba" },
    ],
  });
  const admin = usuarios.find((u) => u.rol === "administrador");

  const aulas = await prisma.aulas.createManyAndReturn({
    data: [
      { nombre: "A103", capacidad: 30, ubicacion: "Bloque A, piso 1" },
      { nombre: "B201", capacidad: 20, ubicacion: "Bloque B, piso 2" },
      { nombre: "C305", capacidad: 45, ubicacion: "Bloque C, piso 3" },
      { nombre: "D110", capacidad: 25, ubicacion: "Bloque D, piso 1" },
      { nombre: "E402", capacidad: 60, ubicacion: "Bloque E, piso 4" },
    ],
  });

  // El día de hoy en Colombia, guardado como fecha sin hora.
  const hoy = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }));
  const reservas = Array.from({ length: 30 }, (_, i) => {
    const dias = DIAS[Math.floor(i / 3)];
    const fecha = new Date(hoy.getTime() + dias * DIA);
    const estado = (dias < 0 ? PASADAS : FUTURAS)[i % 4];
    // Las canceladas pasadas se habían aprobado antes; las futuras se cancelaron sin decisión.
    const decidida = estado === "aprobada" || estado === "rechazada" || (estado === "cancelada" && dias < 0);
    return {
      usuario_id: usuarios[i % 3].id,
      aula_id: aulas[i % 5].id,
      fecha,
      franja: FRANJAS[i % 7],
      personas: 10 + (i % 10),
      motivo: ["Clase de refuerzo", "Trabajo en grupo", "Sustentación"][i % 3],
      estado,
      creado_en: new Date(fecha.getTime() - 10 * DIA),
      decidida_por: decidida ? admin.id : null,
      decidida_en: decidida ? new Date(fecha.getTime() - 8 * DIA) : null,
    };
  });
  const guardadas = await prisma.reservas.createManyAndReturn({ data: reservas });
  // El historial de cada una (HU-16): solicitada, decidida y cancelada un día después.
  await prisma.cambios_reserva.createMany({
    data: guardadas.flatMap(({ id, usuario_id, estado, creado_en, decidida_por, decidida_en }) => {
      const cambios = [{ reserva_id: id, estado: "pendiente", usuario_id, creado_en }];
      if (decidida_en) {
        cambios.push({ reserva_id: id, estado: estado === "rechazada" ? estado : "aprobada", usuario_id: decidida_por, creado_en: decidida_en });
      }
      if (estado === "cancelada") {
        cambios.push({ reserva_id: id, estado, usuario_id, creado_en: new Date((decidida_en ?? creado_en).getTime() + DIA) });
      }
      return cambios;
    }),
  });
  console.log(`Creados ${usuarios.length} usuarios, ${aulas.length} aulas y ${reservas.length} reservas.`);
}

try {
  await sembrar();
} finally {
  await prisma.$disconnect();
}
