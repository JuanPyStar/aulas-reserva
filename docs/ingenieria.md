# Documento de ingeniería

Describe el sistema completo y las decisiones del equipo. El detalle de cada parte está en [`frontend.md`](frontend.md), [`backend.md`](backend.md) y [`base-de-datos.md`](base-de-datos.md).

## Visión y alcance

En la FESC, apartar un aula sin un registro único lleva a que dos grupos lleguen al mismo salón, a que otros queden vacíos y a que nadie tenga cifras para decidir. ReservaFESC reúne ese registro en un solo lugar: quién pide un aula, para cuándo, quién la aprobó y cuánto se usa cada una.

La usan tres roles:

| Rol | Qué hace |
|---|---|
| Estudiante | Consulta las aulas, solicita reservas, ve las suyas y las cancela |
| Docente | Lo mismo, y además ve la ocupación y las reservas por día |
| Administrador | Todo lo anterior, decide las solicitudes, administra aulas y roles, y ve todas las estadísticas |

**Queda fuera:** pagos, notificaciones, aplicación móvil nativa, varias sedes y reservas de algo que no sea un aula. Tampoco está publicada en la nube: se ejecuta en un computador con los pasos del `README.md`.

## Requisitos

### Historias de usuario

| Historia | Qué permite | Tipo | Estado |
|---|---|---|---|
| HU-01 | Ingresar con Google | Núcleo | Hecha |
| HU-02 | Admitir solo cuentas institucionales | Núcleo | Hecha |
| HU-03 | Cerrar sesión | Núcleo | Hecha |
| HU-04 | Ver solo las opciones del rol | Núcleo | Hecha |
| HU-05 | Ver las aulas en tarjetas | Núcleo | Hecha |
| HU-06 | Filtrar por nombre y capacidad | Núcleo | Hecha |
| HU-07 | Solicitar una reserva | Núcleo | Hecha |
| HU-08 | Ver mis reservas y su estado | Núcleo | Hecha |
| HU-09 | Cancelar una reserva propia | Núcleo | Hecha |
| HU-10 | Ver las franjas libres de un aula | Extensión | Hecha |
| HU-11 | Crear, editar y desactivar aulas | Núcleo | Hecha |
| HU-12 | Ver las reservas pendientes | Núcleo | Hecha |
| HU-13 | Aprobar o rechazar | Núcleo | Hecha |
| HU-14 | Ver usuarios y cambiar su rol | Núcleo | Hecha |
| HU-15 | Bloquear un aula por mantenimiento | Extensión | Hecha |
| HU-16 | Ver el historial de una reserva | Extensión | Hecha |
| HU-17 | Ver la ocupación por aula y franja | Núcleo | Hecha |
| HU-18 | Ver las reservas por día | Núcleo | Hecha |
| HU-19 | Ver la tasa de aprobación | Núcleo | Hecha |
| HU-20 | Ver las cinco personas y aulas con más reservas | Extensión | Hecha |
| HU-21 | Exportar a CSV | Extensión | Hecha |
| HU-22 | Usar el sistema desde el celular | Núcleo | Hecha |
| HU-23 | Recibir mensajes de error claros | Núcleo | Hecha |
| HU-24 | Pruebas automáticas | Núcleo | Hecha |
| HU-25 | Integración continua | Núcleo | Hecha |

### Requisitos no funcionales

| Código | Requisito | Cómo se cumple |
|---|---|---|
| RNF-01 a RNF-04 | Seguridad | Ver «Seguridad» |
| RNF-05 | Listado y estadísticas en menos de 1 segundo | Con los datos de prueba, la respuesta más lenta de cinco intentos por ruta tardó 0,17 s (en local, 2026-12-31) |
| RNF-06 | Accesibilidad | Campos con etiqueta y foco visible. axe-core no encontró errores en ninguna pantalla del menú, en claro y oscuro (2027-01-02). Solicitar una reserva se probó solo con teclado; faltan las demás pantallas (`frontend.md`) |
| RNF-07 | Chrome y Firefox, de 390 a 1280 px | Todas las pantallas del menú se recorrieron en Chromium y Firefox a 390 y 1280 px, con los tres roles (2027-01-02) |
| RNF-08 | Servidor por capas | Se cumple |
| RNF-09 | Registro de peticiones | `middleware/registro.js` escribe método, ruta y resultado; los errores inesperados quedan con su detalle |
| RNF-10 | Instalación reproducible | `README.md`, `server/.env.example`, migraciones y datos de prueba |

## Arquitectura

```mermaid
flowchart LR
    N["Navegador<br/>React (client/)"]
    V["Vite<br/>proxy en desarrollo"]
    A["API<br/>Express (server/)"]
    B[("PostgreSQL")]
    G["Google<br/>OAuth 2.0"]
    N -->|"HTTP + JSON y cookie"| V
    V -->|"/api y /auth"| A
    A -->|"Prisma (SQL)"| B
    N -->|"escoge la cuenta"| G
    A -->|"comprueba la cuenta"| G
```

| Componente | Qué hace |
|---|---|
| Navegador | Muestra las pantallas, valida para ayudar a la persona y llama a la API |
| Vite | En desarrollo, sirve el cliente y pasa `/api` y `/auth` al servidor, para que el navegador vea una sola dirección |
| API | Comprueba la sesión y el rol, aplica las reglas y es la única que habla con la base |
| PostgreSQL | Guarda los datos y las sesiones, e impide dos reservas activas en la misma franja |
| Google | Confirma quién es la persona. El sistema nunca ve su contraseña |

El servidor se divide en rutas, controladores, servicios y datos (`backend.md`).

## Decisiones

### 1. Ocupación (HU-17)

- **Elegida:** solo reservas aprobadas. Por aula: `aprobadas / (días del rango × 7 franjas)`. Por franja: aprobadas en esa franja entre los días del rango. Los días son de calendario, con los dos extremos incluidos.
- **Alternativas:** contar también las pendientes, o descontar los días sin clase.
- **Razón:** una pendiente puede rechazarse, así que todavía no usa el aula. Descontar días exigiría un calendario académico que el sistema no tiene.
- **Consecuencia:** el porcentaje baja si el rango incluye domingos o festivos. Las aulas sin reservas salen con 0 %.

### 2. Reservas por día (HU-18)

- **Elegida:** contar por el día de uso (`fecha`), solo aprobadas, y mostrar con 0 los días sin reservas.
- **Alternativa:** contar por el día en que se pidió (`creado_en`).
- **Razón:** la pregunta es cuándo se necesitan las aulas, no cuándo se llena el formulario.

### 3. Tasa de aprobación (HU-19)

- **Elegida:** entran las reservas decididas en el rango, según `decidida_en` en hora de Colombia. Una aprobada que después se canceló cuenta como aprobada.
- **Alternativa:** contar solo las que siguen en `aprobada`.
- **Razón:** se mide la decisión del administrador, y esa decisión existió. Por eso cancelar no borra `decidida_por` ni `decidida_en`. Si no hay decisiones, se muestra «Sin datos» y no 0 %.

### 4. Cancelar el mismo día (RN-06)

- **Elegida:** se puede cancelar hasta el mismo día de uso, con el día calculado en hora de Colombia.
- **Alternativas:** permitirlo solo hasta el día anterior, o hasta la hora de inicio de la franja.
- **Razón:** la regla dice «la fecha no haya pasado», y hoy no ha pasado. Avisar el mismo día aún libera el aula en el sistema.
- **Consecuencia:** el mismo día se puede cancelar aunque la franja ya haya terminado.

### 5. Sesión en la base de datos

- **Elegida:** la cookie solo lleva un identificador firmado, y los datos están en la tabla `sesiones`. El rol se lee de `usuarios` en cada petición.
- **Alternativa:** un JWT con el rol adentro.
- **Razón:** cerrar sesión la borra de verdad en el servidor, y un cambio de rol vale desde la petición siguiente. Con un JWT, el rol viejo serviría hasta que venciera.
- **Costo:** cada petición con sesión hace dos consultas más.

### 6. Prisma para hablar con la base

- **Elegida:** Prisma, con el esquema y las migraciones en el repositorio.
- **Alternativa:** escribir el SQL a mano con `pg`.
- **Razón:** las consultas van siempre con parámetros (RNF-01), y cualquiera crea la misma base con un comando.
- **Costo:** Prisma no expresa el índice parcial de RN-02 en el esquema, así que se escribió en SQL dentro de la migración.

### 7. RN-02 la garantiza la base

- **Elegida:** un índice único parcial sobre aula, fecha y franja, solo para pendientes y aprobadas.
- **Alternativa:** consultar si la franja está libre y después guardar.
- **Razón:** entre la consulta y el guardado, otra persona puede tomar la franja. El índice rechaza la segunda, y la API responde 409.

### 8. Filtrar las aulas en el cliente (HU-06)

- **Elegida:** pedir todas las aulas una vez y filtrar en el navegador.
- **Alternativa:** filtrar en el servidor con cada letra.
- **Razón:** son pocas aulas y la respuesta es inmediata. Con cientos convendría pasarlo al servidor.

### 9. Cancelar las reservas de un bloqueo es otro paso (HU-15)

- **Elegida:** el bloqueo impide las solicitudes nuevas y muestra las reservas afectadas. El administrador las revisa y las cancela juntas con un botón.
- **Alternativa:** cancelarlas automáticamente al bloquear.
- **Razón:** una reserva cancelada no se puede reabrir (RN-06), y un error en las fechas del bloqueo borraría reservas buenas.
- **Consecuencia:** RN-06 habla de quien solicitó la reserva; esta es la única cancelación que hace un administrador. Queda en el historial con el motivo, y el solicitante lo ve en «Mis reservas». La ocupación no descuenta los días bloqueados.

### 10. El historial lo guarda el servidor (HU-16)

- **Elegida:** una tabla con una fila por cambio, que se escribe en la misma transacción que cambia la reserva.
- **Alternativa:** un disparador (trigger) de PostgreSQL.
- **Razón:** la base no sabe quién tiene la sesión; el servidor sí. Con la transacción, no puede quedar un cambio sin su registro ni al revés.
- **Consecuencia:** un cambio hecho a mano con SQL no queda en el historial.

### 11. Máximo de 20 reservas pendientes por persona

- **Elegida:** con 20 reservas pendientes de hoy en adelante, la siguiente solicitud responde 409. Vale para los tres roles.
- **Alternativa:** no poner límite.
- **Razón:** una pendiente ya ocupa la franja (RN-02), así que una sola persona podría apartar todas las aulas.
- **Consecuencia:** quien necesite más espera a que se decidan o cancela alguna. Las aprobadas no cuentan. El número está en `servicios/reservas.js`.

### 12. No aprobar en un aula bloqueada o desactivada

- **Elegida:** aprobar una pendiente responde 409 si su aula está desactivada (RN-07) o en mantenimiento ese día (HU-15). Rechazarla sí se puede.
- **Alternativa:** permitirlo y dejar que el administrador se dé cuenta.
- **Razón:** la aprobación le confirma al solicitante un aula que no va a poder usar.
- **Consecuencia:** las que ya estaban aprobadas antes del bloqueo no cambian; se cancelan en el paso de la decisión 9.

### 13. Las novedades se guardan en la base

- **Elegida:** dos fechas en `usuarios` dicen cuándo vio cada lista; lo que cambió después enciende un punto en el menú. El navegador pregunta cada minuto.
- **Alternativa:** recordarlo en el navegador, o avisar al instante con WebSocket.
- **Razón:** en un computador compartido, o al cambiar de equipo, el navegador no sabe qué se vio. Un minuto de espera alcanza para decidir reservas.
- **Consecuencia:** no es una notificación push, que está fuera del alcance: solo se ve con la aplicación abierta.

### 14. Solo Google, sin correo y contraseña

- **Elegida:** el ingreso tiene un único botón, «Ingresar con Google».
- **Alternativa:** agregar un formulario de correo y contraseña.
- **Razón:** HU-01 pide Google «para no crear otra contraseña» y RN-09 solo admite cuentas de Google verificadas. El formulario de correo y contraseña era la pantalla de práctica del Módulo 1.

### 15. Además del CSV, un archivo de Excel

- **Elegida:** dos botones: «Descargar Excel con gráficos» y «CSV (solo datos)», que cumple HU-21. El de Excel trae la pantalla de estadísticas con sus gráficos, y su hoja «Reservas» es una tabla simple que otros programas pueden leer.
- **Alternativa:** dejar solo el CSV.
- **Razón:** un CSV es texto plano: no guarda formato, y en Excel se ve desordenado.
- **Consecuencia:** una dependencia nueva en el servidor, `write-excel-file`, y el XML de los gráficos escrito a mano en `servicios/graficos.js`.

## Seguridad

| Riesgo | Cómo se evita |
|---|---|
| Inyección de SQL (RNF-01) | Prisma envía los datos como parámetros. Las consultas escritas a mano usan `$queryRaw`, que también los envía aparte |
| Código en la página (RNF-02) | React escribe los datos como texto. El proyecto no usa `dangerouslySetInnerHTML` |
| Fórmulas en las descargas | En el CSV, a los valores que empiezan por `=`, `+`, `-` o `@` se les antepone un apóstrofo. En Excel se guardan como texto |
| Secretos en el repositorio (RNF-03) | `.env` está en `.gitignore`; solo se sube `.env.example`, sin valores reales. El 2026-12-31 se buscaron claves en todo el historial y no apareció ninguna |
| Robo de la sesión (RNF-04) | Cookie `httpOnly` y `SameSite=Lax`, identificador nuevo al ingresar y 8 horas de duración, contadas en el servidor desde el ingreso |
| La página dentro de otro sitio | Las cabeceras `frame-ancestors 'none'` y `nosniff` van en la API y en el servidor de Vite |
| Código ajeno en Swagger UI | Se carga del CDN con versión exacta y `integrity`: si el archivo cambia, el navegador no lo ejecuta |
| Apartar todas las franjas | Máximo de 20 reservas pendientes por persona (decisión 11) |
| Entrar sin permiso (RNF-04) | Cada ruta privada usa `exigirSesion` o `exigirRol`. Ocultar opciones en la pantalla es solo una ayuda |
| Cuentas de otro dominio (RN-09) | El servidor comprueba el correo verificado y el dominio exacto antes de crear el usuario |
| Ver o cancelar reservas ajenas | El usuario sale de la sesión, nunca de la petición. Una reserva ajena responde 404, igual que una que no existe |
| Quedar sin administrador (RN-08) | El cambio de rol bloquea las filas de los administradores mientras cuenta cuántos quedan |

Son públicas la ruta de salud, las de ingreso y la documentación de la API.

## Pruebas

| Qué | Dónde | Cómo se ejecuta | Resultado (2026-12-31) |
|---|---|---|---|
| Reglas RN-02 a RN-09, permisos por rol, estadísticas y OpenAPI | `server/pruebas/` | `npm test` en `server/`, con una base de pruebas (`backend.md`) | 181 pasan (2027-01-02) |
| Llamadas a la API, filtros y menú por rol | `client/pruebas/` | `npm test` en `client/` | 14 pasan (2027-01-02) |
| Estilo y compilación del cliente | `client/` | `npm run lint` y `npm run build` | Sin errores |

Las pruebas del servidor usan un PostgreSQL real; solo se simula la respuesta de Google. `permisos.test.js` recorre cada ruta con los tres roles y sin sesión, y hay pruebas de solicitudes simultáneas para RN-02, RN-05 y RN-08.

GitHub Actions las ejecuta en cada pull request (`.github/workflows/pr-check.yml`). `main` exige que pasen y que otra persona apruebe.

Las pantallas se revisaron a mano en el navegador; no hay pruebas automáticas de la interfaz.

## Limitaciones conocidas

| Limitación | Qué se haría |
|---|---|
| Las estadísticas cargan las reservas del rango y cuentan en JavaScript | Contar en la base con las consultas de `base-de-datos.md` |
| Google está en modo de prueba: solo entran los correos anotados en Google Cloud | Pedir a la FESC una pantalla de consentimiento interna |
| No hay avisos por correo cuando se decide una reserva | Es ajeno al alcance; «Mis reservas» muestra un punto y resalta el cambio |
| Las listas de reservas llegan completas y se filtran por fecha en el navegador | Pedir solo el rango al servidor cuando haya miles |
| `npm audit` señala 4 avisos altos en `server/`. Vienen de `prisma`, la herramienta de línea de comandos; la API no la carga | Pasar a Prisma 8, que cambia la versión mayor, y repetir las pruebas |
| No hay guía para publicarlo en un servidor | Servir `client/dist` y la API desde una misma dirección con HTTPS |

## Documentación de la API

La especificación está en `GET /api/docs/openapi.json` y se ve con Swagger UI en `GET /api/docs`. Incluye las rutas de salud, ingreso, aulas, reservas, bloqueos, usuarios y estadísticas, con método, rol, entrada, respuestas y errores.

Las pruebas verifican que cada operación de su lista exista en el documento con resumen, descripción y respuestas. Esa lista se escribe a mano: una ruta nueva se agrega también allí (`server/pruebas/openapi.test.js`).
