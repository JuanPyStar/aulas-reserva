# Documento de base de datos

PostgreSQL con Prisma 7. El esquema está en `server/prisma/schema.prisma` y las migraciones en `server/prisma/migrations/`.

## Diagrama entidad-relación

```mermaid
erDiagram
    usuarios ||--o{ reservas : "solicita (usuario_id)"
    usuarios |o--o{ reservas : "decide (decidida_por)"
    aulas ||--o{ reservas : "se reserva (aula_id)"
    reservas ||--o{ cambios_reserva : "cambia (reserva_id)"
    usuarios ||--o{ cambios_reserva : "hace (usuario_id)"
    aulas ||--o{ bloqueos : "se bloquea (aula_id)"
    usuarios ||--o{ bloqueos : "crea (creado_por)"
    usuarios {
        int id PK
        text correo UK
        text nombre
        Rol rol
        boolean activo
        timestamptz creado_en
        timestamptz mias_vistas_en
        timestamptz pendientes_vistas_en
    }
    aulas {
        int id PK
        text nombre UK
        int capacidad
        text ubicacion
        boolean activa
    }
    reservas {
        int id PK
        int usuario_id FK
        int aula_id FK
        date fecha
        Franja franja
        int personas
        text motivo
        Estado estado
        timestamptz creado_en
        int decidida_por FK
        timestamptz decidida_en
    }
    cambios_reserva {
        int id PK
        int reserva_id FK
        Estado estado
        int usuario_id FK
        text motivo
        timestamptz creado_en
    }
    bloqueos {
        int id PK
        int aula_id FK
        date desde
        date hasta
        text motivo
        int creado_por FK
        timestamptz creado_en
    }
    sesiones {
        varchar sid PK
        json sess
        timestamp expire
    }
```

## Diccionario de datos

### `usuarios`

| Campo | Tipo | Obligatorio | Por defecto | Significado |
|---|---|---|---|---|
| `id` | integer | Sí | Consecutivo | Clave primaria |
| `correo` | text | Sí | | Correo institucional, único |
| `nombre` | text | Sí | | Nombre de la persona |
| `rol` | `Rol` | Sí | `estudiante` | `estudiante`, `docente` o `administrador` |
| `activo` | boolean | Sí | `true` | En falso, no puede ingresar |
| `creado_en` | timestamptz | Sí | Ahora | Cuándo se creó |
| `mias_vistas_en` | timestamptz | Sí | Ahora | Última vez que vio «Mis reservas» con cambios. Lo posterior es nuevo |
| `pendientes_vistas_en` | timestamptz | Sí | Ahora | Lo mismo para «Reservas pendientes» |

### `aulas`

| Campo | Tipo | Obligatorio | Por defecto | Significado |
|---|---|---|---|---|
| `id` | integer | Sí | Consecutivo | Clave primaria |
| `nombre` | text | Sí | | Nombre del aula, único |
| `capacidad` | integer | Sí | | Número máximo de personas |
| `ubicacion` | text | Sí | | Bloque y piso |
| `activa` | boolean | Sí | `true` | En falso, no se puede reservar, pero conserva su historial (RN-07) |

### `reservas`

| Campo | Tipo | Obligatorio | Por defecto | Significado |
|---|---|---|---|---|
| `id` | integer | Sí | Consecutivo | Clave primaria |
| `usuario_id` | integer | Sí | | Quién la solicitó |
| `aula_id` | integer | Sí | | Aula reservada |
| `fecha` | date | Sí | | Día de uso, sin hora |
| `franja` | `Franja` | Sí | | Una de las siete franjas de RN-01 |
| `personas` | integer | Sí | | Cuántas personas la usarán |
| `motivo` | text | Sí | | Para qué se pide |
| `estado` | `Estado` | Sí | `pendiente` | `pendiente`, `aprobada`, `rechazada` o `cancelada` |
| `creado_en` | timestamptz | Sí | Ahora | Cuándo se solicitó |
| `decidida_por` | integer | No | | Administrador que la aprobó o rechazó |
| `decidida_en` | timestamptz | No | | Cuándo se decidió. Se conserva si después se cancela (HU-19) |

### `cambios_reserva`

El historial de cada reserva: una fila por cada estado que tuvo, desde que se solicitó (HU-16).

| Campo | Tipo | Obligatorio | Por defecto | Significado |
|---|---|---|---|---|
| `id` | integer | Sí | Consecutivo | Clave primaria. También da el orden |
| `reserva_id` | integer | Sí | | Reserva que cambió |
| `estado` | `Estado` | Sí | | Estado con que quedó |
| `usuario_id` | integer | Sí | | Quién hizo el cambio |
| `motivo` | text | No | | Solo si un administrador canceló por un bloqueo |
| `creado_en` | timestamptz | Sí | Ahora | Cuándo se hizo |

La migración llenó el historial de las reservas anteriores con lo que ya estaba guardado: la solicitud y la decisión. **La fecha de una cancelación anterior no se conocía, así que esa fila no existe.**

### `bloqueos`

Días en que un aula no se puede reservar por mantenimiento (HU-15).

| Campo | Tipo | Obligatorio | Por defecto | Significado |
|---|---|---|---|---|
| `id` | integer | Sí | Consecutivo | Clave primaria |
| `aula_id` | integer | Sí | | Aula bloqueada |
| `desde` | date | Sí | | Primer día bloqueado |
| `hasta` | date | Sí | | Último día bloqueado |
| `motivo` | text | Sí | | Por qué se bloquea |
| `creado_por` | integer | Sí | | Administrador que lo creó |
| `creado_en` | timestamptz | Sí | Ahora | Cuándo se creó |

### `sesiones`

La maneja `connect-pg-simple`, que exige estos nombres. No apunta a `usuarios`: el `id` del usuario va dentro de `sess`.

| Campo | Tipo | Obligatorio | Por defecto | Significado |
|---|---|---|---|---|
| `sid` | varchar | Sí | | Identificador de la sesión, clave primaria |
| `sess` | json | Sí | | Datos de la sesión |
| `expire` | timestamp | Sí | | Cuándo vence. Tiene índice para borrar las vencidas |

### Valores de `Franja`

| Valor | Horario |
|---|---|
| `F06_08` | 6:00 a 8:00 |
| `F08_10` | 8:00 a 10:00 |
| `F10_12` | 10:00 a 12:00 |
| `F14_16` | 14:00 a 16:00 |
| `F16_18` | 16:00 a 18:00 |
| `F18_20` | 18:00 a 20:00 |
| `F20_22` | 20:00 a 22:00 |

Empiezan por `F` porque Prisma no admite valores que empiecen por un número. No hay franja de 12:00 a 14:00.

### Leer y guardar `fecha`

Prisma entrega `fecha` como un `Date` a medianoche UTC. Para guardarla se usa `new Date("2027-03-01")` y para mostrarla `fecha.toISOString().slice(0, 10)`. Con `toLocaleDateString()` en Colombia saldría el día anterior.

### Leer y guardar las horas

Prisma envía los `timestamptz` en UTC, pero sin indicar la zona. Por eso `server/src/datos/prisma.js` abre la conexión con `TimeZone=UTC`: sin eso, en un PostgreSQL configurado en hora de Colombia las horas quedaban guardadas 5 horas tarde.

Una base creada antes de ese cambio en un PostgreSQL con hora de Colombia conserva esas horas corridas. Si solo tiene datos de prueba, se crea de nuevo. Si no, se corrige **una sola vez**, antes de volver a usar el servidor:

```sql
BEGIN;
UPDATE usuarios SET creado_en = creado_en - INTERVAL '5 hours';
UPDATE reservas SET creado_en = creado_en - INTERVAL '5 hours', decidida_en = decidida_en - INTERVAL '5 hours';
COMMIT;
```

## Reglas de integridad e índices

| Regla | Cómo se garantiza |
|---|---|
| Un aula no tiene dos reservas pendientes o aprobadas en la misma fecha y franja (RN-02) | Índice único parcial `reservas_activa_unica` en `aula_id`, `fecha` y `franja`, solo donde `estado` es `pendiente` o `aprobada` |
| Correo y nombre de aula únicos | Índices únicos `usuarios_correo_key` y `aulas_nombre_key` |
| Rol, franja y estado solo admiten los valores de la lista | Tipos `enum` de PostgreSQL |
| No se borra un usuario o un aula con reservas o bloqueos | Claves foráneas con `ON DELETE RESTRICT` |
| Un cambio del historial siempre es de una reserva que existe | Clave foránea con `ON DELETE CASCADE`. La aplicación nunca borra reservas |

Cuando dos personas piden lo mismo a la vez, la base rechaza la segunda y Prisma lanza el error `P2002`, que la API convierte en 409.

El servidor valida, y no la base:

- que las personas no superen la capacidad (RN-04) y que los números sean mayores que 0;
- que la fecha sea posterior a hoy (RN-03);
- que el aula no esté bloqueada ese día (HU-15), dentro de la transacción que guarda la reserva;
- los cambios de estado (RN-05 y RN-06), con la condición dentro del mismo `UPDATE`;
- que quede al menos un administrador (RN-08), con una transacción que bloquea esas filas;
- que el nombre de un aula no se repita al cambiar mayúsculas: para el índice, `A103` y `a103` son distintos.

### Índices y la consulta que ayuda cada uno

| Índice | Columnas | Consulta que ayuda |
|---|---|---|
| `reservas_activa_unica` | `aula_id`, `fecha`, `franja`, solo pendientes y aprobadas | Al guardar una reserva (HU-07), comprobar si la franja está ocupada. También ayuda a buscar las franjas ocupadas de un aula en una fecha (HU-10) |
| `usuarios_correo_key` | `correo` | En cada ingreso con Google, buscar al usuario por su correo |
| `aulas_nombre_key` | `nombre` | Al crear o editar un aula, comprobar que el nombre no exista |
| `usuarios_pkey` | `id` | En cada petición con sesión, leer el usuario y su rol |
| `aulas_pkey` | `id` | Al solicitar una reserva, leer la capacidad y si el aula está activa |
| `reservas_pkey` | `id` | Cancelar, aprobar o rechazar una reserva |
| `cambios_reserva_reserva_id_idx` | `reserva_id` | Leer el historial de una reserva |
| `cambios_reserva_pkey` | `id` | Ninguna consulta de la aplicación; identifica la fila |
| `bloqueos_pkey` | `id` | Quitar un bloqueo |
| `sesiones_pkey` | `sid` | En cada petición, leer la sesión de la cookie |
| `sesiones_expire_idx` | `expire` | Borrar las sesiones vencidas |

`reservas_activa_unica` se escribió a mano en la migración, porque es parcial. No aparece en `schema.prisma`, salvo en un comentario: quien cambie el esquema no debe borrarlo de la base.

«Mis reservas», la bandeja de pendientes y las estadísticas recorren toda la tabla `reservas`: no tienen un índice propio. Con los datos de prueba son 30 filas y no hace falta. Si la tabla crece mucho, los primeros por agregar serían `usuario_id` y `fecha`.

`bloqueos` se busca por aula y fecha sin un índice propio: son pocas filas.

## Crear la base desde cero

Se necesita PostgreSQL funcionando y `server/.env` con `DATABASE_URL` (ver `server/.env.example`). Si la base no existe, la migración la crea; el usuario de la conexión necesita permiso para hacerlo.

```
cd server
npm install
npx prisma migrate deploy
npx prisma db seed
```

Los datos de prueba son 5 aulas, un usuario de cada rol y 30 reservas: 15 pasadas y 15 futuras respecto al día en que se ejecuta. Si la base ya tiene usuarios o aulas, el comando no cambia nada. `ADMIN_CORREO` en `.env` define el correo del primer administrador.

Para borrar **todo** y empezar de nuevo: `npx prisma migrate reset` y después `npx prisma db seed`.

## Prueba manual de RN-02

En pgAdmin o DBeaver, con los datos de prueba cargados, ejecutar las líneas una por una. El `ROLLBACK` final deja la base como estaba.

```sql
BEGIN;
INSERT INTO reservas (usuario_id, aula_id, fecha, franja, personas, motivo)
VALUES (3, 1, '2027-03-01', 'F08_10', 10, 'Prueba RN-02');
SAVEPOINT antes;

-- Falla: duplicate key value violates unique constraint "reservas_activa_unica"
INSERT INTO reservas (usuario_id, aula_id, fecha, franja, personas, motivo)
VALUES (3, 1, '2027-03-01', 'F08_10', 10, 'Prueba RN-02');
ROLLBACK TO antes;

UPDATE reservas SET estado = 'cancelada' WHERE motivo = 'Prueba RN-02';

-- Ahora funciona
INSERT INTO reservas (usuario_id, aula_id, fecha, franja, personas, motivo)
VALUES (3, 1, '2027-03-01', 'F08_10', 10, 'Prueba RN-02');
ROLLBACK;
```

## Cambios respecto al modelo de partida

`usuarios`, `aulas` y `reservas` tienen los campos de la especificación, sin quitar ni agregar ninguno. Se agregaron tres tablas y se precisaron los tipos y las restricciones:

| Cambio | Razón |
|---|---|
| `rol`, `franja` y `estado` son tipos `enum` | La base rechaza cualquier valor fuera de la lista |
| `fecha` es `date`, sin hora | La zona horaria no puede correr el día guardado |
| Tabla nueva `sesiones` | Guarda las sesiones abiertas para poder cerrarlas desde el servidor y no perderlas al reiniciar |
| Tabla nueva `cambios_reserva` | `reservas` solo guarda el estado actual y la decisión; HU-16 pide todos los cambios |
| Tabla nueva `bloqueos` | HU-15 necesita guardar los días en que un aula está en mantenimiento |
| Un índice parcial en lugar de una restricción única normal | Una reserva rechazada o cancelada no debe ocupar la franja |

## Consultas de las estadísticas

La API lee las reservas con Prisma y hace las cuentas en `server/src/rutas/estadisticas.js`. Estas consultas calculan lo mismo en SQL y sirven para comprobar sus cifras a mano. En todas, el rango de ejemplo va del 1 de diciembre de 2026 al 31 de enero de 2027, con los dos días incluidos.

### Ocupación por aula (HU-17)

Reservas aprobadas de cada aula, divididas entre las franjas que tuvo el rango (días × 7). El `LEFT JOIN` conserva las aulas sin reservas, que salen con 0.

```sql
SELECT a.nombre,
       COUNT(r.id) AS aprobadas,
       ROUND(100.0 * COUNT(r.id) / ((DATE '2027-01-31' - DATE '2026-12-01' + 1) * 7), 1) AS porcentaje
FROM aulas AS a
LEFT JOIN reservas AS r
  ON r.aula_id = a.id
 AND r.estado = 'aprobada'
 AND r.fecha BETWEEN DATE '2026-12-01' AND DATE '2027-01-31'
GROUP BY a.id, a.nombre
ORDER BY porcentaje DESC, a.nombre;
```

### Detalle por franja (HU-17)

Lo mismo por cada aula y franja. Aquí se divide solo entre los días, porque cada franja ocurre una vez al día. `enum_range` da las siete franjas, también las que no tienen reservas.

```sql
SELECT a.nombre, f.franja,
       COUNT(r.id) AS aprobadas,
       ROUND(100.0 * COUNT(r.id) / (DATE '2027-01-31' - DATE '2026-12-01' + 1), 1) AS porcentaje
FROM aulas AS a
CROSS JOIN unnest(enum_range(NULL::"Franja")) AS f(franja)
LEFT JOIN reservas AS r
  ON r.aula_id = a.id
 AND r.franja = f.franja
 AND r.estado = 'aprobada'
 AND r.fecha BETWEEN DATE '2026-12-01' AND DATE '2027-01-31'
GROUP BY a.id, a.nombre, f.franja
ORDER BY a.nombre, f.franja;
```

### Reservas por día (HU-18)

Reservas aprobadas por día de uso (`fecha`), no por el día en que se pidieron. `generate_series` crea todos los días del rango, para que los que no tienen reservas salgan con 0.

```sql
SELECT d.dia::date AS fecha, COUNT(r.id) AS reservas
FROM generate_series(DATE '2026-12-01', DATE '2027-01-31', INTERVAL '1 day') AS d(dia)
LEFT JOIN reservas AS r
  ON r.fecha = d.dia::date
 AND r.estado = 'aprobada'
GROUP BY d.dia
ORDER BY d.dia;
```

### Tasa de aprobación (HU-19)

De las reservas decididas en el rango, qué porcentaje se aprobó. El rango se compara con `decidida_en` en hora de Colombia, no con la fecha de uso. Una cancelada con `decidida_en` cuenta como aprobada: se aprobó antes de cancelarse. Si no hay decididas, `NULLIF` evita dividir entre 0 y el porcentaje queda vacío; la API muestra «Sin datos».

```sql
SELECT COUNT(*) AS decididas,
       COUNT(*) FILTER (WHERE estado IN ('aprobada', 'cancelada')) AS aprobadas,
       ROUND(100.0 * COUNT(*) FILTER (WHERE estado IN ('aprobada', 'cancelada')) / NULLIF(COUNT(*), 0), 1) AS porcentaje
FROM reservas
WHERE (decidida_en AT TIME ZONE 'America/Bogota')::date BETWEEN DATE '2026-12-01' AND DATE '2027-01-31';
```

### Personas y aulas con más reservas (HU-20)

Las cinco personas con más reservas aprobadas en el rango. Los empates se ordenan por nombre.

```sql
SELECT u.nombre, COUNT(*) AS cantidad
FROM reservas AS r
JOIN usuarios AS u ON u.id = r.usuario_id
WHERE r.estado = 'aprobada'
  AND r.fecha BETWEEN DATE '2026-12-01' AND DATE '2027-01-31'
GROUP BY u.id, u.nombre
ORDER BY cantidad DESC, u.nombre
LIMIT 5;
```

Las cinco aulas:

```sql
SELECT a.nombre, COUNT(*) AS cantidad
FROM reservas AS r
JOIN aulas AS a ON a.id = r.aula_id
WHERE r.estado = 'aprobada'
  AND r.fecha BETWEEN DATE '2026-12-01' AND DATE '2027-01-31'
GROUP BY a.id, a.nombre
ORDER BY cantidad DESC, a.nombre
LIMIT 5;
```
