// Pantallas del menú y qué rol abre cada una. Es para no confundir al usuario:
// quien protege los datos es el servidor, que repite la comprobación en cada petición.
const TODOS = ['estudiante', 'docente', 'administrador']

// novedad: qué conteo de /reservas/novedades enciende su punto en el menú.
export const PANTALLAS = [
  { ruta: '/', nombre: 'Aulas', roles: TODOS },
  { ruta: '/reservar', nombre: 'Reservar', roles: TODOS },
  { ruta: '/mis-reservas', nombre: 'Mis reservas', roles: TODOS, novedad: 'mias' },
  { ruta: '/estadisticas', nombre: 'Estadísticas', roles: ['docente', 'administrador'] },
  { ruta: '/admin/reservas', nombre: 'Reservas pendientes', roles: ['administrador'], novedad: 'pendientes' },
  { ruta: '/admin/historial', nombre: 'Historial', roles: ['administrador'] },
  { ruta: '/admin/aulas', nombre: 'Administrar aulas', roles: ['administrador'] },
  { ruta: '/admin/bloqueos', nombre: 'Bloqueos', roles: ['administrador'] },
  { ruta: '/usuarios', nombre: 'Usuarios', roles: ['administrador'] },
]

export function menuDe(rol) {
  return PANTALLAS.filter((pantalla) => pantalla.roles.includes(rol))
}

export function puedeAbrir(rol, ruta) {
  // «/reservar/» abre la misma pantalla que «/reservar».
  const limpia = ruta.replace(/\/+$/, '').toLowerCase() || '/'
  return menuDe(rol).some((pantalla) => pantalla.ruta === limpia)
}
