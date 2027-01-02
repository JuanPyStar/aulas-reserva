# Documento de backend

API REST con Express 5 y PostgreSQL, por medio de Prisma. Este documento explica cada parte con ejemplos. La lista completa de endpoints, con entradas, respuestas y errores, está en OpenAPI: con el servidor encendido, `http://localhost:3000/api/docs`.

## Capas

| Carpeta de `server/src/` | Responsabilidad |
|---|---|
| `rutas/` | Une cada dirección con su controlador y con los permisos que exige |
| `controladores/` | Lee la petición y arma la respuesta |
| `servicios/` | Aplica las reglas del negocio |
| `datos/` | Habla con la base de datos por medio de Prisma |
| `middleware/` | Lo común a varias rutas: registro, sesión, permisos y errores |

Una petición pasa por las capas en ese orden, y cada una solo llama a la siguiente. `src/app.js` une los módulos y `src/servidor.js` abre el puerto.

Fuera de `src/`: `prisma/` tiene el esquema, las migraciones y los datos de prueba, y `pruebas/` las pruebas automáticas.

## Autenticación

1. El botón «Ingresar con Google» abre `GET /auth/google`. El servidor crea un `state` al azar, lo guarda en la sesión y envía el navegador a Google.
2. Google pregunta con qué cuenta entrar y vuelve a `GET /auth/google/callback` con un `code` y el mismo `state`. Si el `state` no coincide con el guardado, el ingreso se rechaza. Cada `state` sirve una sola vez.
3. El servidor cambia el `code` por un `id_token` y verifica su firma, su destinatario y su vencimiento.
4. Comprueba que el correo esté verificado y que su dominio sea exactamente `DOMINIO_PERMITIDO` (RN-09). Si no, no se crea ningún usuario.
5. Si el correo no existe en `usuarios`, lo crea con rol `estudiante`. Si existe, solo actualiza el nombre. Un usuario con `activo` en falso no entra.
6. Renueva el identificador de la sesión, guarda en ella el `id` del usuario y la hora de ingreso, y vuelve a `/`.

Cuando el ingreso falla, vuelve a `/ingresar?error=<código>`:

| Código | Motivo |
|---|---|
| `dominio` | Otro dominio o correo sin verificar |
| `inactivo` | El usuario está desactivado |
| `cancelado` | La persona canceló en Google |
| `google` | `state` inválido, falta de configuración u otra falla |

### Sesión

La cookie `sesion` es `httpOnly` y `SameSite=Lax`, y dura 8 horas desde el ingreso, aunque se siga usando. Solo lleva un identificador firmado con `SESSION_SECRET`; los datos están en la tabla `sesiones`, así que la sesión sigue abierta si el servidor se reinicia.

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
| `GET /api/aulas/:id/franjas` | Sí | Sí | Sí |
| `POST /api/aulas` y `PATCH /api/aulas/:id` | No | No | Sí |
| `GET /api/reservas?estado=` y `PATCH /api/reservas/:id/decision` | No | No | Sí |
| `GET /api/reservas/:id/historial` | No | No | Sí |
| `GET /api/reservas/mias` | Sí | Sí | Sí |
| `GET` y `PATCH /api/reservas/novedades` | Sí | Sí | Sí |
| `POST /api/reservas` | Sí | Sí | Sí |
| `PATCH /api/reservas/:id/cancelar` | Solo las propias | Solo las propias | Solo las propias |
| `GET` y `POST /api/bloqueos`, `PATCH /api/bloqueos/:id/cancelar-reservas` y `DELETE /api/bloqueos/:id` | No | No | Sí |
| `GET /api/usuarios` y `PATCH /api/usuarios/:id/rol` | No | No | Sí |
| `GET /api/estadisticas/ocupacion` y `por-dia` | No | Sí | Sí |
| `GET /api/estadisticas/aprobacion`, `top`, `exportar.csv` y `exportar.xlsx` | No | No | Sí |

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

`GET /api/aulas` devuelve todas las aulas, también las inactivas, ordenadas por nombre. `bloqueos` trae los actuales y próximos (HU-15), para mostrar cuándo no está disponible y por qué:

```
GET /api/aulas

200
[{ "id": 1, "nombre": "Aula 101", "capacidad": 30, "ubicacion": "Bloque A, piso 1", "activa": true,
   "bloqueos": [{ "desde": "2027-03-01", "hasta": "2027-03-05", "motivo": "Pintura" }] }]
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

`GET /api/aulas/:id/franjas?fecha=` devuelve las siete franjas de un aula en una fecha (HU-10). Una franja está `ocupada` si tiene una reserva pendiente o aprobada. Si el aula está en mantenimiento ese día, las siete salen `bloqueada`. No dice quién la pidió:

```
GET /api/aulas/1/franjas?fecha=2027-03-01

200
[{ "franja": "F06_08", "estado": "libre" }, { "franja": "F08_10", "estado": "ocupada" }]
```

El ejemplo muestra dos; siempre llegan las siete.

| Código | Cuándo |
|---|---|
| 400 | El `id` o la fecha no son válidos |
| 401 | No hay sesión |
| 404 | El aula no existe |

Es una ayuda para escoger: otra persona puede tomar la franja antes de guardar, y quien decide es RN-02.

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
| 409 | El aula ya tiene una reserva pendiente o aprobada en esa fecha y franja (RN-02), o está bloqueada por mantenimiento (HU-15) |
| 409 | La persona ya tiene 20 reservas pendientes de hoy en adelante |

RN-02 no se consulta antes de guardar: dos personas podrían ver la franja libre al mismo tiempo. La decide el índice único `reservas_activa_unica`; el error `P2002` de Prisma se convierte en 409.

`GET /api/reservas/mias` devuelve las reservas de quien tiene la sesión, en cualquier estado, ordenadas por fecha y franja. Si no tiene, devuelve una lista vacía. No recibe ningún usuario: así nadie puede pedir las de otro.

```
GET /api/reservas/mias

200
[{ "id": 31, "aula_id": 1, "fecha": "2027-03-01", "franja": "F08_10", "personas": 20, "motivo": "Trabajo en grupo", "estado": "aprobada", "aula": { "nombre": "A103" }, "motivo_cancelacion": null, "nueva": true }]
```

`motivo_cancelacion` tiene texto si un administrador la canceló por un bloqueo (HU-15). `nueva` es verdadero si otra persona la cambió desde la última vez que se vio la lista.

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
[{ "id": 31, "aula_id": 1, "fecha": "2027-03-01", "franja": "F08_10", "personas": 20, "motivo": "Trabajo en grupo", "estado": "pendiente", "creado_en": "2026-12-30T14:00:00.000Z", "aula": { "nombre": "A103" }, "usuario": { "nombre": "Ana", "correo": "ana@fesc.edu.co" }, "nueva": true }]
```

| Código | Cuándo |
|---|---|
| 400 | Falta `estado` o no es uno de los cuatro |
| 401 | No hay sesión |
| 403 | No es administrador |

`GET /api/reservas/novedades` cuenta lo que no se ha visto: en `mias`, las reservas propias que otra persona cambió; en `pendientes`, las solicitudes nuevas (0 si no es administrador). `PATCH` con `lista` marca una como vista y devuelve los conteos; con otro valor responde 400:

```
PATCH /api/reservas/novedades
{ "lista": "pendientes" }

200
{ "mias": 1, "pendientes": 0 }
```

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
| 409 | Ya no está pendiente: otra persona la decidió o fue cancelada. También al aprobar una cuya fecha ya pasó, o cuya aula está desactivada o bloqueada ese día: solo se puede rechazar |

Que siga pendiente se comprueba en el mismo `UPDATE`: de dos decisiones simultáneas vale la primera, y la segunda recibe 409.

`GET /api/reservas/:id/historial` devuelve cada estado que tuvo la reserva, con fecha y responsable, del más antiguo al más reciente (HU-16). Solo para el administrador:

```
GET /api/reservas/31/historial

200
[{ "id": 70, "estado": "pendiente", "motivo": null, "creado_en": "2026-12-30T14:00:00.000Z", "usuario": { "nombre": "Ana" } },
 { "id": 74, "estado": "aprobada", "motivo": null, "creado_en": "2026-12-31T15:00:00.000Z", "usuario": { "nombre": "Administrador de prueba" } }]
```

| Código | Cuándo |
|---|---|
| 400 | El `id` no es válido |
| 401 | No hay sesión |
| 403 | No es administrador |
| 404 | La reserva no existe |

Solicitar, decidir y cancelar escriben su fila en la misma transacción que cambia la reserva.

## Bloqueos

`POST /api/bloqueos` bloquea un aula entre dos fechas, incluidas (HU-15). Solo para el administrador. Las reservas que ya existían no cambian; las pendientes y aprobadas del rango llegan en `afectadas`:

```
POST /api/bloqueos
{ "aula_id": 1, "desde": "2027-03-01", "hasta": "2027-03-05", "motivo": "Pintura" }

201
{ "id": 1, "aula_id": 1, "desde": "2027-03-01", "hasta": "2027-03-05", "motivo": "Pintura", "aula": { "nombre": "A103" },
  "afectadas": [{ "id": 31, "fecha": "2027-03-01", "franja": "F08_10", "estado": "aprobada", "usuario": { "nombre": "Ana", "correo": "ana@fesc.edu.co" } }] }
```

`GET /api/bloqueos` devuelve los que no han terminado, con sus `afectadas` desde hoy. `DELETE /api/bloqueos/:id` quita uno (204).

| Código | Cuándo |
|---|---|
| 400 | El aula no existe, falta un dato, `desde` es anterior a hoy o posterior a `hasta`, o el motivo pasa de 200 caracteres |
| 401 | No hay sesión |
| 403 | No es administrador |
| 404 | Al quitar o cancelar sus reservas, el bloqueo no existe |

`PATCH /api/bloqueos/:id/cancelar-reservas` cancela las afectadas de hoy en adelante y responde cuántas fueron. Cada una queda en el historial a nombre del administrador y con el motivo:

```
PATCH /api/bloqueos/1/cancelar-reservas

200
{ "canceladas": 1 }
```

Si una reserva y un bloqueo llegan a la vez, los dos bloquean la fila del aula (`FOR SHARE` y `FOR UPDATE`). El segundo espera: o la reserva se rechaza, o sale en `afectadas`.

## Estadísticas

Las seis rutas reciben `desde` y `hasta` (AAAA-MM-DD), con los dos días incluidos. Cuentan reservas aprobadas por su fecha de uso, salvo la tasa de aprobación, que usa el día de la decisión. Las fórmulas y su razón están en `docs/ingenieria.md`, y las consultas SQL equivalentes en `docs/base-de-datos.md`.

`GET /api/estadisticas/ocupacion` devuelve el porcentaje de cada aula y su detalle por franja. En el ejemplo se muestra una sola aula y una sola franja:

```
GET /api/estadisticas/ocupacion?desde=2026-12-28&hasta=2027-01-03

200
{ "desde": "2026-12-28", "hasta": "2027-01-03", "dias": 7,
  "aulas": [{ "id": 3, "nombre": "C305", "porcentaje": 4.1, "franjas": [{ "franja": "F14_16", "reservas": 1, "porcentaje": 14.3 }] }] }
```

`GET /api/estadisticas/por-dia` devuelve todos los días del rango, también los que no tienen reservas:

```
200
{ "desde": "2026-12-28", "hasta": "2027-01-03", "dias": [{ "fecha": "2026-12-28", "reservas": 0 }, { "fecha": "2026-12-29", "reservas": 2 }] }
```

`GET /api/estadisticas/aprobacion`. Si no hay decisiones en el rango, `porcentaje` es `null` y llega `"mensaje": "Sin datos"`:

```
200
{ "desde": "2026-12-01", "hasta": "2026-12-31", "decididas": 19, "aprobadas": 15, "porcentaje": 78.9 }
```

`GET /api/estadisticas/top` devuelve las cinco personas y las cinco aulas con más reservas:

```
200
{ "desde": "2026-12-28", "hasta": "2027-01-03",
  "personas": [{ "id": 1, "nombre": "Administrador de prueba", "cantidad": 2 }],
  "aulas": [{ "id": 3, "nombre": "C305", "cantidad": 2 }] }
```

`GET /api/estadisticas/exportar.csv` descarga `estadisticas_<desde>_a_<hasta>.csv` con las secciones de la pantalla (resumen, ocupación, reservas por día y las dos listas de cinco) y el detalle de las reservas del rango en todos los estados. Separa con punto y coma y usa coma decimal, como Excel en español. A un valor que empieza por `=`, `+`, `-` o `@` se le antepone un apóstrofo, para que Excel no lo ejecute como fórmula:

```
200
"DETALLE DE LAS RESERVAS (todos los estados)"
"Fecha";"Franja";"Aula";"Solicitante";"Correo";"Personas";"Motivo";"Estado"
"2026-12-29";"18:00 a 20:00";"C305";"Ana";"ana@fesc.edu.co";"12";"Clase de refuerzo";"Aprobada"
```

`GET /api/estadisticas/exportar.xlsx` descarga los mismos datos en un libro de Excel con los colores de la aplicación y tres hojas: Estadísticas (cifras, mapa de calor y tres gráficos), Reservas (detalle con filtros) y Datos (los números de los gráficos). Lo arma `servicios/excel.js` con la librería `write-excel-file`. Como esa librería no trae gráficos, `servicios/graficos.js` escribe su XML. Los textos se guardan como texto, así que Excel no los ejecuta como fórmulas.

| Código | Cuándo |
|---|---|
| 400 | Falta una fecha, no existe, `desde` es posterior a `hasta` o el rango pasa de 366 días |
| 401 | No hay sesión |
| 403 | El rol no puede ver esa estadística (ver «Autorización») |

## Validaciones y errores

El servidor valida todo, aunque la pantalla ya lo haya hecho (RN-10). Un error siempre responde con la misma forma, y el cliente muestra ese texto:

```
409
{ "error": "El aula ya está reservada en esa fecha y franja." }
```

| Código | Significado en esta API |
|---|---|
| 400 | Los datos no son válidos o el JSON está mal escrito |
| 401 | No hay sesión, venció o el usuario está desactivado |
| 403 | Hay sesión, pero el rol no tiene permiso |
| 404 | La dirección o el registro no existen |
| 409 | Los datos son válidos, pero chocan con el estado actual: franja ocupada, aula bloqueada, demasiadas pendientes, reserva ya decidida, nombre repetido o último administrador |
| 500 | Falla inesperada. El detalle queda en la consola y no se le muestra al usuario |

Los servicios lanzan `ErrorApi(código, mensaje)` y `middleware/errores.js` arma la respuesta. Qué datos se validan está en la tabla de cada endpoint.

Cada petición queda en la consola con método, ruta y resultado (RNF-09), sin lo que va después de `?`.

## Ejecutar el servidor

Necesita Node.js 20.19 o superior, PostgreSQL funcionando y `server/.env` (ver «Variables de entorno»). La primera vez:

```
cd server
npm install
npx prisma migrate deploy
npx prisma db seed
```

Después, `npm run dev`. Al cambiar el código o `.env` hay que pararlo con `Ctrl+C` y volver a ejecutarlo. No usa `node --watch`: en Windows, leer un archivo de `node_modules` cambia su fecha de acceso, Node lo toma por una edición y reinicia el servidor en pleno ingreso con Google. Queda en `http://localhost:3000`. Para comprobarlo, `GET /api/salud` responde `{ "estado": "ok" }`.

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

### Publicar en la nube

`render.yaml` describe el servicio: Render compila el cliente, aplica las migraciones, carga los datos de prueba si la base está vacía y arranca Express. Express entrega `client/dist` y la API desde la misma dirección.

1. En Neon, crear un proyecto con PostgreSQL 16 o superior y copiar la conexión directa, sin *pooling*: el servidor fija la zona horaria al conectarse y el *pooler* puede rechazarlo.
2. En Render, **New > Blueprint**, escoger este repositorio y llenar `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `ADMIN_CORREO`.
3. En Google Cloud, agregar la URI `https://<dirección de Render>/auth/google/callback` al cliente OAuth, sin quitar la de `localhost`.

Cada cambio en `main` se publica solo. En el plan gratuito el servicio se duerme tras 15 minutos sin visitas y la primera visita tarda cerca de un minuto.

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
