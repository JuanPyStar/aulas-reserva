# ReservaFESC - Equipo aulas-reserva

Aplicación web para reservar aulas de la FESC. Se ingresa con la cuenta institucional de Google, se solicita un aula para una fecha y una franja, y un administrador aprueba o rechaza. Incluye administración de aulas y usuarios, y estadísticas de uso.

Está hecha con React, Express y PostgreSQL.

Aplicación en la nube: https://reservafesc.onrender.com. Solo entran los correos `@fesc.edu.co` autorizados en Google Cloud. Si nadie la ha usado en 15 minutos, la primera visita puede tardar cerca de un minuto.

Primera versión, del Módulo 1: https://juanpystar.github.io/aulas-reserva/

Integrantes: James Quintero Mosquera, Jostin Medina, Juan David Jáuregui, Manuel Torrado

## Roles

| Integrante | Rol |
|---|---|
| Juan David Jáuregui | Scrum Master |
| James Quintero Mosquera | UI/UX Designer y Frontend Developer |
| Manuel Torrado | Backend Developer |
| Jostin Medina | QA y Frontend Developer |

## Qué puede hacer cada rol

| Rol | Pantallas |
|---|---|
| Estudiante | Aulas, Reservar y Mis reservas |
| Docente | Las anteriores y Estadísticas |
| Administrador | Todas las anteriores, las descargas en Excel y CSV, Reservas pendientes, Historial, Administrar aulas, Bloqueos y Usuarios |

El menú marca con un punto las reservas que cambiaron y, al administrador, las solicitudes nuevas.

## Instalar y ejecutar

### 1. Requisitos

- Node.js 20.19 o superior y Git
- PostgreSQL 16 o superior, encendido
- Una cuenta de Google Cloud, para el ingreso

### 2. Descargar e instalar

```
git clone https://github.com/JuanPyStar/aulas-reserva.git
cd aulas-reserva/server
npm install
cd ../client
npm install
```

### 3. Crear el usuario de la base

En pgAdmin, DBeaver o `psql`, con el administrador de PostgreSQL. Escoja su propia clave:

```sql
CREATE USER reservafesc WITH PASSWORD 'su-clave' CREATEDB;
```

La base no hay que crearla: lo hace el paso 5.

### 4. Configurar `server/.env`

Copie `server/.env.example` como `server/.env` y llene los valores. Ese archivo no se sube al repositorio.

| Variable | Qué poner |
|---|---|
| `PORT` | `3000` |
| `DATABASE_URL` | `postgresql://reservafesc:su-clave@localhost:5432/reservafesc` |
| `SESSION_SECRET` | Un texto largo al azar; el archivo trae el comando para generarlo |
| `URL_PUBLICA` | `http://localhost:5173` |
| `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` | Las credenciales de Google, con los pasos de [`docs/backend.md`](docs/backend.md#credenciales-de-google) |
| `DOMINIO_PERMITIDO` | `fesc.edu.co` |
| `ADMIN_CORREO` | Su correo institucional. **Llénelo antes del paso 5:** será el primer administrador |

### 5. Crear las tablas y los datos de prueba

Desde `server/`:

```
npx prisma migrate deploy
npx prisma db seed
```

El segundo comando crea 5 aulas, un usuario de cada rol y 30 reservas.

### 6. Ejecutar

En una terminal, desde `server/`:

```
npm run dev
```

En otra, desde `client/`:

```
npm run dev
```

Abra `http://localhost:5173` e ingrese con el correo de `ADMIN_CORREO`. Quien entra por primera vez queda como estudiante; el administrador le cambia el rol en «Usuarios».

Para detener la aplicación, `Ctrl + C` en las dos terminales. El servidor no se recarga solo: después de cambiar su código o `server/.env`, deténgalo y ejecútelo otra vez.

### Actualizar una copia ya instalada

Después de `git pull`, con la aplicación detenida: `npm install` en `server/` y en `client/`, y luego, desde `server/`:

```
npx prisma migrate deploy
```

Agrega los cambios nuevos de la base y conserva los datos.

### Si algo falla

| Qué pasa | Qué revisar |
|---|---|
| «Falta SESSION_SECRET en server/.env» | El archivo no existe o esa variable está vacía |
| «No se pudo conectar con el servidor» en la página | El servidor no está encendido o no usa el puerto 3000 |
| `Can't reach database server` | PostgreSQL está apagado, o el puerto de `DATABASE_URL` es otro |
| Google muestra `redirect_uri_mismatch` | La URI en Google Cloud debe ser `http://localhost:5173/auth/google/callback` |
| Entró como estudiante y debía ser administrador | `ADMIN_CORREO` estaba vacío al cargar los datos. Cámbielo y ejecute `npx prisma migrate reset` y `npx prisma db seed`. **Borra todos los datos** |

### Pruebas

`npm test` en `client/` y en `server/`. Las del servidor necesitan una base aparte, porque la vacían: ver [`docs/backend.md`](docs/backend.md#pruebas).

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/ingenieria.md`](docs/ingenieria.md) | Alcance, historias, arquitectura, decisiones, seguridad y limitaciones |
| [`docs/frontend.md`](docs/frontend.md) | Pantallas, componentes y estilos |
| [`docs/backend.md`](docs/backend.md) | Endpoints, ingreso con Google, permisos, errores y publicación en la nube |
| [`docs/base-de-datos.md`](docs/base-de-datos.md) | Tablas, índices y consultas de las estadísticas |
| [`docs/bitacora-ia.md`](docs/bitacora-ia.md) | Uso de IA de cada integrante |
| [`docs/cajas-negras.md`](docs/cajas-negras.md) | Lo que cada integrante usa y todavía no sabe explicar |

La lista de endpoints se ve en `http://localhost:3000/api/docs`, con el servidor encendido.

## Estructura

| Carpeta | Contenido |
|---|---|
| `client/` | La aplicación en React |
| `server/` | La API, el esquema de la base, los datos de prueba y las pruebas |
| `docs/` | Los documentos de arriba y los informes del Módulo 1 |
| `.github/workflows/` | Pruebas automáticas de cada pull request |
| `render.yaml` | Configuración para publicar en Render |
| `index.html`, `login.html`, `reserva.html`, `css/`, `js/` | Primera versión, del Módulo 1 (ver abajo) |
| `react/` | Práctica de React de cada integrante, del Módulo 1 |

### Lo que queda del Módulo 1

La raíz conserva la primera interfaz, en HTML, CSS y JavaScript, con datos fijos y sin servidor. Se publica en https://juanpystar.github.io/aulas-reserva/ con GitHub Pages desde `main`. **No es la aplicación completa.** Para verla en local basta abrir `index.html`.

Cada carpeta de `react/` (`juan`, `james`, `jostin` y `manuel`) es un proyecto de Vite independiente: `npm install` y `npm run dev` dentro de ella.

## Diseño

Mockups en Figma (enlace con permiso de ver): [ReservaFESC - Mockups](https://www.figma.com/design/stP9HnCTuZKEHMFdwkTuF1/ReservaFESC---Mockups?node-id=0-1)

La marca, los componentes y las pantallas actuales, en claro y oscuro, están en la página [Sistema de diseño](https://www.figma.com/design/stP9HnCTuZKEHMFdwkTuF1/ReservaFESC---Mockups?node-id=95-83) del mismo archivo.

| Frame en Figma | Historia | Tamaño |
|---|---|---|
| HU1 - Listado de aulas | HU1 | 1440 × 1024 |
| HU2 - Inicio de sesión | HU2 | 1440 × 1024 |
| HU3 - Formulario de reserva | HU3 | 1440 × 1024 |
| HU4 - Listado de aulas (móvil) | HU4 | 390 × 844 |

La tarjeta de aula es un componente («Tarjeta aula») que se reutiliza en el listado de escritorio y en el móvil. El archivo conserva propuestas que no se hicieron, como el registro y la recuperación de contraseña: el ingreso es solo con Google.

## Reglas del equipo

1. `main` siempre funciona; nadie hace commit directo.
2. Cada tarea va en una rama `feature/<tema>`, `fix/<tema>` o `docs/<tema>`.
3. Nadie fusiona su propio PR; se necesita al menos una aprobación de otra persona.
4. Commits en inglés con el formato `tipo: descripción` (`feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`).
5. Nunca se suben contraseñas, claves ni archivos `.env`.

**Flujo de trabajo:** `git pull` en `main` → rama `feature/<tema>` → commits → push → PR → revisión de otra persona → merge.

**Definición de terminado:** la historia está en `main`, la revisó otra persona y funciona en el navegador.

## Conflicto resuelto en el laboratorio

**Qué pasó:** cada integrante agregó su nombre en la misma línea `Integrantes:` del README, en ramas distintas que salieron del mismo commit. Al fusionar el primer PR, los demás quedaron con conflicto, porque Git no sabe cuál de las versiones de esa línea dejar.

**Cómo se resolvió:** en el PR #2 se hizo `git pull origin main`, se dejó una sola línea con todos los nombres, se borraron los marcadores `<<<<<<<`, `=======` y `>>>>>>>`, y se hizo commit (`7b4ce35`) y push. Otro integrante aprobó y fusionó el PR.

**Cómo evitarlo:** hacer `git pull` de `main` antes de empezar, mantener las ramas cortas y repartir el trabajo para que dos personas no editen la misma línea al mismo tiempo.
