// Datos compartidos de ReservaFESC.
// Por ahora son locales; más adelante vendrán del backend.
const aulas = [
  { id: "A101", nombre: "Aula Magna", tipo: "Auditorio", capacidad: 120, ubicacion: "Bloque A, piso 1", recursos: ["Proyector", "Sonido", "Aire acondicionado"] },
  { id: "A204", nombre: "Aula de Clases 204", tipo: "Salón", capacidad: 40, ubicacion: "Bloque A, piso 2", recursos: ["Proyector", "Tablero"] },
  { id: "B105", nombre: "Laboratorio de Sistemas", tipo: "Laboratorio", capacidad: 30, ubicacion: "Bloque B, piso 1", recursos: ["30 computadores", "Proyector"] },
  { id: "B210", nombre: "Laboratorio de Redes", tipo: "Laboratorio", capacidad: 24, ubicacion: "Bloque B, piso 2", recursos: ["Switches", "Routers", "Proyector"] },
  { id: "C102", nombre: "Sala de Reuniones", tipo: "Sala", capacidad: 12, ubicacion: "Bloque C, piso 1", recursos: ["Televisor", "Videoconferencia"] },
  { id: "C301", nombre: "Aula de Diseño", tipo: "Salón", capacidad: 28, ubicacion: "Bloque C, piso 3", recursos: ["Mesas de dibujo", "Proyector"] },
  { id: "D201", nombre: "Sala de Estudio", tipo: "Sala", capacidad: 20, ubicacion: "Bloque D, piso 2", recursos: ["Wi-Fi", "Tomas eléctricas"] },
  { id: "D305", nombre: "Aula de Idiomas", tipo: "Salón", capacidad: 35, ubicacion: "Bloque D, piso 3", recursos: ["Audio", "Proyector", "Tablero"] },
];

// Franjas de dos horas, de lunes a sábado (6:00 a. m. – 10:00 p. m.).
const franjas = [
  { id: "06-08", inicio: 6, fin: 8, texto: "6:00 a. m. – 8:00 a. m." },
  { id: "08-10", inicio: 8, fin: 10, texto: "8:00 a. m. – 10:00 a. m." },
  { id: "10-12", inicio: 10, fin: 12, texto: "10:00 a. m. – 12:00 m." },
  { id: "12-14", inicio: 12, fin: 14, texto: "12:00 m. – 2:00 p. m." },
  { id: "14-16", inicio: 14, fin: 16, texto: "2:00 p. m. – 4:00 p. m." },
  { id: "16-18", inicio: 16, fin: 18, texto: "4:00 p. m. – 6:00 p. m." },
  { id: "18-20", inicio: 18, fin: 20, texto: "6:00 p. m. – 8:00 p. m." },
  { id: "20-22", inicio: 20, fin: 22, texto: "8:00 p. m. – 10:00 p. m." },
];
