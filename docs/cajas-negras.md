# Cajas negras

Lo que usamos en el proyecto y todavía no sabemos explicar. La lista decide qué se explica primero en el Módulo 2.

> **Borrador.** Las preguntas se propusieron con ayuda de la IA a partir del código que tuvo a cargo cada integrante. Cada uno borra las que ya sabe explicar, agrega las suyas y marca «Revisada».

## Juan David Jáuregui (servidor base, ingreso y roles)

Revisada: no

| Qué no sé explicar | Dónde aparece |
|---|---|
| Cómo sabe el servidor quién soy en cada petición, si la cookie solo lleva un identificador | `server/src/middleware/sesion.js`, `cargarUsuario` |
| Qué es el `state` que va a Google y vuelve, y qué ataque evita | `server/src/controladores/ingreso.js`, `irAGoogle` y `volverDeGoogle` |
| Qué trae el `id_token` de Google y cómo se comprueba que es auténtico | `server/src/servicios/ingreso.js`, `verifyIdToken` |
| Por qué se crea un identificador de sesión nuevo después de ingresar | `server/src/controladores/ingreso.js`, `session.regenerate` |
| Cómo sabe Express que una función de cuatro parámetros maneja los errores | `server/src/middleware/errores.js`, `manejarErrores` |

## Manuel Torrado (base de datos, reservas y aprobaciones)

Revisada: no

| Qué no sé explicar | Dónde aparece |
|---|---|
| Qué hace Prisma cuando le pido las reservas y qué SQL termina enviando | `server/src/datos/reservas.js`, `findMany` |
| Cómo un índice único con `WHERE` impide dos reservas iguales, aunque lleguen a la vez | `reservas_activa_unica`, en `server/prisma/migrations/` |
| Qué es una transacción y qué se deshace si algo falla a la mitad | `server/src/datos/usuarios.js`, `enTransaccion` |
| Qué bloquea `FOR NO KEY UPDATE` y quién tiene que esperar | `server/src/datos/reservas.js`, `contarPendientes` |
| Qué es una migración y cómo sabe Prisma cuáles ya se aplicaron | `server/prisma/migrations/`, `npx prisma migrate deploy` |

## James Quintero Mosquera (cliente base, aulas y errores)

Revisada: no

| Qué no sé explicar | Dónde aparece |
|---|---|
| Cómo funciona el proxy de Vite y por qué así viaja la cookie de sesión | `client/vite.config.js`, `proxy` |
| Cuándo se ejecuta `useEffect` y para qué sirve la función que devuelve | `client/src/api.js`, `useApi` |
| Qué hace `AbortController` cuando salgo de la pantalla antes de que llegue la respuesta | `client/src/api.js`, `useApi` |
| Cómo llega el usuario a cualquier pantalla sin pasarlo como prop | `client/src/sesion.js`, `createContext` y `useContext` |
| Cómo cambia React Router de pantalla sin recargar la página | `client/src/App.jsx` y `client/src/Protegida.jsx` |

## Jostin Medina (estadísticas, pruebas, OpenAPI e integración continua)

Revisada: no

| Qué no sé explicar | Dónde aparece |
|---|---|
| Cómo prueba Supertest una ruta sin abrir el servidor en un puerto | `server/pruebas/ayudante.js`, `request.agent(app)` |
| Qué es un *mock* y cómo se reemplaza la respuesta de Google en las pruebas | `server/pruebas/ayudante.js`, `simularGoogle` |
| De dónde sale el PostgreSQL que usa GitHub Actions y qué pasa con él al terminar | `.github/workflows/pr-check.yml`, `services` |
| Por qué el día de Colombia empieza a las 05:00 en UTC | `server/src/servicios/estadisticas.js`, `rangoColombia` |
| Por qué una celda que empieza por `=` es peligrosa en un CSV | `server/src/servicios/estadisticas.js`, `protegerCsv` |
