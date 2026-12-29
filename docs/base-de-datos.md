# Documento de base de datos

PostgreSQL con Prisma 7. El esquema está en `server/prisma/schema.prisma` y las migraciones en `server/prisma/migrations/`. Las consultas de las estadísticas se agregan con HU-17 a HU-19.

## Diagrama entidad-relación

```mermaid
erDiagram
    usuarios ||--o{ reservas : "solicita (usuario_id)"
    usuarios |o--o{ reservas : "decide (decidida_por)"
    aulas ||--o{ reservas : "se reserva (aula_id)"
    usuarios {
        int id PK
        text correo UK
        text nombre
        Rol rol
        boolean activo
        timestamptz creado_en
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

## Reglas de integridad e índices

| Regla | Cómo se garantiza |
|---|---|
| Un aula no tiene dos reservas pendientes o aprobadas en la misma fecha y franja (RN-02) | Índice único parcial `reservas_activa_unica` en `aula_id`, `fecha` y `franja`, solo donde `estado` es `pendiente` o `aprobada` |
| Correo y nombre de aula únicos | Índices únicos `usuarios_correo_key` y `aulas_nombre_key` |
| Rol, franja y estado solo admiten los valores de la lista | Tipos `enum` de PostgreSQL |
| No se borra un usuario o un aula con reservas | Claves foráneas con `ON DELETE RESTRICT` |

El índice parcial también acelera la búsqueda de las reservas activas de un aula en una fecha. Se escribió a mano en la migración: no está en `schema.prisma`, así que no se debe borrar de allí. Cuando dos personas piden lo mismo a la vez, la base rechaza la segunda y Prisma lanza el error `P2002`, que la API convierte en 409.

Que las personas no superen la capacidad (RN-04), que los números sean mayores que 0, las fechas (RN-03) y los cambios de estado (RN-05 y RN-06) los valida el servidor, no la base.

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

Las tablas y los campos son los de la especificación. Solo se precisó:

| Decisión | Razón |
|---|---|
| `rol`, `franja` y `estado` son tipos `enum` | La base rechaza cualquier valor fuera de la lista |
| `fecha` es `date`, sin hora | La zona horaria no puede correr el día guardado |
| Tabla `sesiones` | Guarda las sesiones abiertas para poder cerrarlas desde el servidor y no perderlas al reiniciar |
| Un índice parcial en lugar de una restricción única normal | Una reserva rechazada o cancelada no debe ocupar la franja |

## Consulta manual de HU-17

Para comprobar una cifra de ocupación con datos cargados, se puede ejecutar el siguiente ejemplo con PostgreSQL. Cuenta las reservas aprobadas de un aula y divide por los días del rango y las siete franjas.

```sql
SELECT
  a.nombre,
  COUNT(r.id)::numeric / (
    (DATE '2027-01-31' - DATE '2027-01-01' + 1) * 7
  ) AS ocupacion
FROM aulas AS a
LEFT JOIN reservas AS r
  ON r.aula_id = a.id
 AND r.estado = 'aprobada'
 AND r.fecha BETWEEN DATE '2027-01-01' AND DATE '2027-01-31'
GROUP BY a.id, a.nombre
ORDER BY ocupacion DESC;
```
