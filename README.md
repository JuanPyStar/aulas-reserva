# ReservaFESC - Equipo aulas-reserva

Aplicación web para reservar aulas y equipos del programa.

Sitio publicado: https://juanpystar.github.io/aulas-reserva/

Integrantes: James Quintero Mosquera, Jostin Medina, Juan David Jáuregui, Manuel Torrado

## Roles

| Integrante | Rol |
|---|---|
| Juan David Jáuregui | Scrum Master |
| James Quintero Mosquera | UI/UX Designer y Frontend Developer |
| Manuel Torrado | Backend Developer |
| Jostin Medina | QA y Frontend Developer |

## Cómo ejecutar

El proyecto es HTML, CSS y JavaScript sin dependencias ni paso de compilación.

1. Clonar el repositorio:
   ```
   git clone https://github.com/JuanPyStar/aulas-reserva.git
   cd aulas-reserva
   ```
2. Abrir `index.html` en el navegador (doble clic o arrastrarlo a la ventana).

Opcional, con un servidor local: `npx serve .` o la extensión Live Server de VS Code.

El sitio se publica con GitHub Pages desde `main` y la carpeta `/ (root)`: cada merge a `main` se ve en la dirección publicada en uno o dos minutos.

## Práctica de React

Cada integrante tiene su propio proyecto de React (Vite) en `react/<nombre>`: `react/juan`, `react/james`, `react/jostin` y `react/manuel`. Muestra la lista de aulas con el componente `TarjetaAula` y un buscador con `useState`. No forma parte del sitio publicado.

Necesita Node.js 20.19 o superior (o 22). Para ejecutar una carpeta:

```
cd react/juan
npm install
npm run dev
```

Abrir la dirección que aparece (normalmente `http://localhost:5173`) y probar el buscador: «b2» deja 1 aula, «1» deja 3 (A103, B201 y D110) y «zzz» muestra «No hay aulas que coincidan.». Se detiene con `Ctrl + C`.

`node_modules` y `dist` no se suben: los ignora el `.gitignore` de cada carpeta.

## Estructura

| Archivo | Contenido |
|---|---|
| `index.html` | Listado de aulas en tarjetas y filtro por nombre y capacidad (HU1, HU5) |
| `login.html` | Pantalla de inicio de sesión, solo interfaz (HU2) |
| `reserva.html` | Formulario de reserva: aula, fecha y franja horaria (HU3) |
| `css/` | Estilos compartidos y vista móvil (HU4) |
| `js/` | `datos.js` (aulas), `app.js` (listado), `filtro.js` (filtro) y `reserva.js` (formulario) |
| `docs/bitacora-ia.md` | Bitácora de uso de IA de cada integrante |
| `docs/pruebas-dia*.md` | Informes de pruebas de cada día; `pruebas-dia5.md` prueba el sitio publicado |
| `docs/demo-sprint1.md` | Guion de la demostración del Sprint 1 |
| `docs/retrospectiva-sprint1.md` | Retrospectiva del Sprint 1 y acuerdos |
| `react/` | Práctica de React de cada integrante (ver «Práctica de React») |

## Diseño

Mockups en Figma (enlace con permiso de ver): [ReservaFESC - Mockups](https://www.figma.com/design/stP9HnCTuZKEHMFdwkTuF1/ReservaFESC---Mockups?node-id=0-1)

| Frame en Figma | Historia | Tamaño |
|---|---|---|
| HU1 - Listado de aulas | HU1 | 1440 × 1024 |
| HU2 - Inicio de sesión | HU2 | 1440 × 1024 |
| HU3 - Formulario de reserva | HU3 | 1440 × 1024 |
| HU4 - Listado de aulas (móvil) | HU4 | 390 × 844 |

La tarjeta de aula es un componente («Tarjeta aula») que se reutiliza en el listado de escritorio y en el móvil. El archivo también tiene pantallas para historias futuras: mis reservas, registro, recuperar contraseña y panel de administrador.

## Reglas del equipo

1. `main` siempre funciona; nadie hace commit directo.
2. Cada tarea va en una rama `feature/<tema>`.
3. Nadie fusiona su propio PR; se necesita al menos una aprobación de otra persona.
4. Commits en inglés con el formato `tipo: descripción` (`feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`).
5. Nunca se suben contraseñas, claves ni archivos `.env`.

**Flujo de trabajo:** `git pull` en `main` → rama `feature/<tema>` → commits → push → PR → revisión de otra persona → merge.

**Definición de terminado:** la historia está en `main`, la revisó otra persona y funciona en el navegador.

## Conflicto resuelto en el laboratorio

**Qué pasó:** cada integrante agregó su nombre en la misma línea `Integrantes:` del README, en ramas distintas que salieron del mismo commit. Al fusionar el primer PR, los demás quedaron con conflicto, porque Git no sabe cuál de las versiones de esa línea dejar.

**Cómo se resolvió:** en el PR #2 se hizo `git pull origin main`, se dejó una sola línea con todos los nombres, se borraron los marcadores `<<<<<<<`, `=======` y `>>>>>>>`, y se hizo commit (`7b4ce35`) y push. Otro integrante aprobó y fusionó el PR.

**Cómo evitarlo:** hacer `git pull` de `main` antes de empezar, mantener las ramas cortas y repartir el trabajo para que dos personas no editen la misma línea al mismo tiempo.
