# Documento de backend

API REST con Express y PostgreSQL. Las reservas, las aulas y el resto de endpoints se agregan con sus historias.

## Capas

| Carpeta de `server/src/` | Responsabilidad |
|---|---|
| `rutas/` | Une cada dirección con su controlador y con los permisos que exige |
| `controladores/` | Lee la petición y arma la respuesta |
| `servicios/` | Aplica las reglas del negocio |
| `datos/` | Habla con la base de datos por medio de Prisma |
| `middleware/` | Lo común a varias rutas: registro, sesión, permisos y errores |

## Autenticación

1. El botón «Ingresar con Google» abre `GET /auth/google`. El servidor crea un `state` al azar, lo guarda en la sesión y envía el navegador a Google.
2. Google pregunta con qué cuenta entrar y vuelve a `GET /auth/google/callback` con un `code` y el mismo `state`. Si el `state` no coincide con el guardado, el ingreso se rechaza. Cada `state` sirve una sola vez.
3. El servidor cambia el `code` por un `id_token` y verifica su firma, su destinatario y su vencimiento.
4. Comprueba que el correo esté verificado y que su dominio sea exactamente `DOMINIO_PERMITIDO` (RN-09). Si no, no se crea ningún usuario.
5. Si el correo no existe en `usuarios`, lo crea con rol `estudiante`. Si existe, solo actualiza el nombre. Un usuario con `activo` en falso no entra.
6. Renueva el identificador de la sesión, guarda en ella el `id` del usuario y vuelve a `/`.

Cuando el ingreso falla, vuelve a `/ingresar?error=<código>`:

| Código | Motivo |
|---|---|
| `dominio` | Otro dominio o correo sin verificar |
| `inactivo` | El usuario está desactivado |
| `cancelado` | La persona canceló en Google |
| `google` | `state` inválido, falta de configuración u otra falla |

### Sesión

La cookie `sesion` es `httpOnly` y `SameSite=Lax`, y dura 8 horas. Solo lleva un identificador firmado con `SESSION_SECRET`; los datos están en la tabla `sesiones`, así que la sesión sigue abierta si el servidor se reinicia.

La sesión no guarda el rol. En cada petición, `cargarUsuario` lee el usuario de la base: un cambio de rol o una desactivación valen desde la petición siguiente.

`POST /auth/salir` borra la sesión en el servidor y la cookie, y responde 204. Una copia de la cookie deja de servir.

`GET /api/yo` devuelve `id`, `nombre`, `correo` y `rol`, o 401 sin sesión:

```json
{ "id": 3, "nombre": "Ana", "correo": "ana@fesc.edu.co", "rol": "estudiante" }
```

## Autorización

`exigirSesion` responde 401 si no hay sesión. `exigirRol("docente", "administrador")` responde además 403 si el rol no está en la lista. Se ponen en cada ruta, antes del controlador:

```js
rutas.get("/ocupacion", exigirRol("docente", "administrador"), ocupacion);
```

| Ruta | Estudiante | Docente | Administrador |
|---|---|---|---|
| `GET /api/yo` | Sí | Sí | Sí |
| `GET /api/aulas` | Sí | Sí | Sí |
| `POST /api/aulas` y `PATCH /api/aulas/:id` | No | No | Sí |
| `GET /api/reservas?estado=` y `PATCH /api/reservas/:id/decision` | No | No | Sí |
| `GET /api/reservas/mias` | Sí | Sí | Sí |
| `POST /api/reservas` | Sí | Sí | Sí |
| `PATCH /api/reservas/:id/cancelar` | Solo las propias | Solo las propias | Solo las propias |
| `GET /api/usuarios` y `PATCH /api/usuarios/:id/rol` | No | No | Sí |
| `GET /api/estadisticas/ocupacion` y `por-dia` | No | Sí | Sí |
| `GET /api/estadisticas/aprobacion`, `top` y `exportar.csv` | No | No | Sí |

`server/pruebas/permisos.test.js` recorre esta tabla con los tres roles y sin sesión. **Cada ruta nueva se agrega a las dos.**

El cliente también oculta lo que el rol no puede usar (`client/src/permisos.js`), pero solo como ayuda: quien protege los datos es el servidor.

## Usuarios

`GET /api/usuarios` devuelve la lista ordenada por nombre. `PATCH /api/usuarios/:id/rol` cambia un rol:

```
PATCH /api/usuarios/3/rol
{ "rol": "docente" }

200
{ "id": 3, "correo": "ana@fesc.edu.co", "nombre": "Ana", "rol": "docente", "activo": true }
```

| Código | Cuándo |
|---|---|
| 400 | El `id` o el `rol` no son válidos |
| 404 | El usuario no existe |
| 409 | Es el último administrador activo (RN-08) |

Para RN-08, el cambio va en una transacción que primero bloquea las filas de los administradores activos (`SELECT ... FOR UPDATE`). Si dos administradores se quitan el rol al mismo tiempo, el segundo cambio espera al primero, ve que solo queda uno y recibe 409.

## Aulas

`GET /api/aulas` devuelve todas las aulas, también las inactivas, ordenadas por nombre:

```
GET /api/aulas

200
[{ "id": 1, "nombre": "Aula 101", "capacidad": 30, "ubicacion": "Bloque A, piso 1", "activa": true }]
```

| Código | Cuándo |
|---|---|
| 401 | No hay sesión |
| 500 | Error inesperado del servidor |

`POST /api/aulas` crea un aula (201) y `PATCH /api/aulas/:id` cambia solo los campos enviados (200):

```
POST /api/aulas
{ "nombre": "F101", "capacidad": 25, "ubicacion": "Bloque F" }

PATCH /api/aulas/6
{ "activa": false }
```

| Código | Cuándo |
|---|---|
| 400 | Falta un dato, la capacidad no es un entero mayor que 0 o el `id` no es válido |
| 404 | El aula no existe |
| 409 | Ya existe un aula con ese nombre, sin distinguir mayúsculas |

No hay borrado. Un aula desactivada conserva su historial (RN-07); el formulario de reserva (HU-07) solo debe ofrecer las activas.

## Reservas

`POST /api/reservas` solicita una reserva (201). Queda pendiente y a nombre de quien tiene la sesión; si el cuerpo trae `usuario_id` o `estado`, se ignoran:

```
POST /api/reservas
{ "aula_id": 1, "fecha": "2027-03-01", "franja": "F08_10", "personas": 20, "motivo": "Trabajo en grupo" }

201
{ "id": 31, "aula_id": 1, "fecha": "2027-03-01", "franja": "F08_10", "personas": 20, "motivo": "Trabajo en grupo", "estado": "pendiente" }
```

| Código | Cuándo |
|---|---|
| 400 | La fecha no existe o no es posterior a hoy en Colombia (RN-03) |
| 400 | Las personas no son un entero mayor que 0 o superan la capacidad (RN-04) |
| 400 | La franja no existe, falta el motivo o tiene más de 200 caracteres |
| 400 | El aula no existe o está desactivada (RN-07) |
| 401 | No hay sesión |
| 409 | El aula ya tiene una reserva pendiente o aprobada en esa fecha y franja (RN-02) |

RN-02 no se consulta antes de guardar: dos personas podrían ver la franja libre al mismo tiempo. La decide el índice único `reservas_activa_unica`; el error `P2002` de Prisma se convierte en 409.

`GET /api/reservas/mias` devuelve las reservas de quien tiene la sesión, en cualquier estado, ordenadas por fecha y franja. Si no tiene, devuelve una lista vacía. No recibe ningún usuario: así nadie puede pedir las de otro.

```
GET /api/reservas/mias

200
[{ "id": 31, "aula_id": 1, "fecha": "2027-03-01", "franja": "F08_10", "personas": 20, "motivo": "Trabajo en grupo", "estado": "aprobada", "aula": { "nombre": "A103" } }]
```

Solo da error si no hay sesión (401).

`PATCH /api/reservas/:id/cancelar` cancela una reserva propia (RN-06). No recibe cuerpo y devuelve la reserva con `estado` en `cancelada` (200). La franja queda libre.

| Código | Cuándo |
|---|---|
| 400 | El `id` no es válido |
| 401 | No hay sesión |
| 404 | La reserva no existe o es de otra persona. Se responde igual para no revelar las ajenas |
| 409 | Ya está rechazada o cancelada, o su fecha pasó |

Conserva `decidida_por` y `decidida_en`. Las condiciones van en el mismo `UPDATE`: si un administrador la decide a la vez, un cambio no pisa al otro.

`GET /api/reservas?estado=pendiente` devuelve las reservas de todos en ese estado, ordenadas por fecha y franja. Solo para el administrador. Si no hay ninguna, devuelve una lista vacía.

```
GET /api/reservas?estado=pendiente

200
[{ "id": 31, "aula_id": 1, "fecha": "2027-03-01", "franja": "F08_10", "personas": 20, "motivo": "Trabajo en grupo", "estado": "pendiente", "aula": { "nombre": "A103" }, "usuario": { "nombre": "Ana", "correo": "ana@fesc.edu.co" } }]
```

| Código | Cuándo |
|---|---|
| 400 | Falta `estado` o no es uno de los cuatro |
| 401 | No hay sesión |
| 403 | No es administrador |

`PATCH /api/reservas/:id/decision` aprueba o rechaza una reserva pendiente (RN-05). Solo para el administrador, que queda registrado en `decidida_por`:

```
PATCH /api/reservas/31/decision
{ "estado": "aprobada" }

200
{ "id": 31, "aula_id": 1, "fecha": "2027-03-01", "franja": "F08_10", "personas": 20, "motivo": "Trabajo en grupo", "estado": "aprobada", "decidida_por": 1, "decidida_en": "2026-12-31T15:00:00.000Z" }
```

| Código | Cuándo |
|---|---|
| 400 | El `id` no es válido o `estado` no es `aprobada` ni `rechazada` |
| 401 | No hay sesión |
| 403 | No es administrador |
| 404 | La reserva no existe |
| 409 | Ya no está pendiente: otra persona la decidió o el solicitante la canceló |

Que siga pendiente se comprueba en el mismo `UPDATE`: de dos decisiones simultáneas vale la primera, y la segunda recibe 409.

## Variables de entorno

Se copian de `server/.env.example` a `server/.env`, que no se sube al repositorio.

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `DATABASE_URL` | Conexión a PostgreSQL | `postgresql://usuario:clave@localhost:5432/reservafesc` |
| `SESSION_SECRET` | Firma la cookie de sesión. Sin ella el servidor no arranca | Texto largo al azar |
| `URL_PUBLICA` | Dirección que se abre en el navegador | `http://localhost:5173` |
| `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` | Credenciales de Google Cloud | |
| `DOMINIO_PERMITIDO` | Dominio de los correos que pueden entrar | `fesc.edu.co` |
| `ADMIN_CORREO` | Correo del primer administrador, para los datos de prueba | |

### Credenciales de Google

1. En Google Cloud Console, crear un proyecto y configurar la pantalla de consentimiento en modo de prueba, con los correos del equipo como usuarios de prueba.
2. Crear credenciales OAuth de tipo «Aplicación web» con esta URI de redirección: `http://localhost:5173/auth/google/callback`.
3. Copiar el ID y el secreto en `server/.env`.

La URI usa el puerto 5173, el del cliente, porque Vite pasa `/api` y `/auth` al servidor. Así el navegador ve una sola dirección.

## Pruebas

`npm test`, dentro de `server/`. Las que necesitan base de datos se omiten si falta `DATABASE_URL_PRUEBAS`.

**Esa base se vacía en cada ejecución: no debe ser la de desarrollo.** Con Docker, en PowerShell:

```
docker run -d --rm --name reservafesc-pruebas -e POSTGRES_USER=test -e POSTGRES_PASSWORD=test -e POSTGRES_DB=reservafesc_test -p 5433:5432 postgres:16
$env:DATABASE_URL_PRUEBAS = "postgresql://test:test@localhost:5433/reservafesc_test"
$env:DATABASE_URL = $env:DATABASE_URL_PRUEBAS
npx prisma migrate deploy
npm test
```

Al terminar, cerrar esa terminal: ahí `DATABASE_URL` sigue apuntando a la base de pruebas.

Las pruebas simulan solo la respuesta de Google. El `state`, la sesión, la cookie y la base son los reales, y no existe ninguna ruta que salte el ingreso.
