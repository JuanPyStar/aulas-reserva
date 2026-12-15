# Pruebas de navegación · Día 2 (Lab 2, Rol 4)

- **Fecha:** 15/12/2026
- **Responsable:** James Quintero
- **Versión probada:** `main` en `7ed5519` (incluye PR #36 `index.html` y PR #37 `reserva.html`)
- **Cómo se probó:** se sirvió el repo con `python -m http.server` y se abrió en el navegador (`http://localhost:5510/index.html`). Se hizo clic en cada enlace y se revisó la página a la que llegó (URL, título y encabezado `h1`).

## 1. Menú en `index.html`

| Enlace | Destino esperado | Resultado | Estado |
|---|---|---|---|
| Aulas | `index.html` | Abre «Aulas disponibles» | ✅ Funciona |
| Reservar | `reserva.html` | Abre «Reservar un aula» | ✅ Funciona |
| Ingresar | `login.html` | Abre «Iniciar sesión» | ✅ Funciona |

## 2. Menú en `reserva.html`

| Enlace | Destino esperado | Resultado | Estado |
|---|---|---|---|
| Aulas | `index.html` | Abre «Aulas disponibles» | ✅ Funciona |
| Reservar | `reserva.html` | Se queda en «Reservar un aula» | ✅ Funciona |
| Ingresar | `login.html` | Abre «Iniciar sesión» | ✅ Funciona |

## 3. Enlaces «Reservar» del listado (`index.html`)

| Aula | Destino esperado | Resultado | Estado |
|---|---|---|---|
| A103 | `reserva.html` | Abre «Reservar un aula» | ✅ Funciona |
| B201 | `reserva.html` | Abre «Reservar un aula» | ✅ Funciona |
| C305 | `reserva.html` | Abre «Reservar un aula» | ✅ Funciona |

## Resumen

- **Probados:** 9 enlaces (3 del menú en cada página y 3 del listado).
- **Funcionan:** 9 de 9. Ningún enlace roto ni error 404.
- **Fallos:** ninguno.

## Observaciones (no son fallos de navegación)

1. Los tres «Reservar» del listado llevan a `reserva.html` sin indicar el aula, así que el formulario siempre abre con **A103** seleccionada, aunque se haya elegido B201 o C305. Se podría pasar el aula en el enlace (por ejemplo `reserva.html?aula=B201`).
2. En el repo hay dos formularios: `reserva.html` (Lab 2, HTML sin estilos) y `reservar.html` (HU3, con estilos y JavaScript, al que enlaza `js/aulas.js` con `?aula=`). Conviene que el equipo decida cuál queda para no tener dos páginas de reserva.
3. `index.html` y `reserva.html` no cargan `css/styles.css`, mientras que `login.html` sí tiene estilos, así que al pasar de una página a otra cambia el aspecto.
