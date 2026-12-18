# Pruebas del sitio publicado · Día 5 (Lab 5, Rol 2)

- **Fecha:** 18/12/2026
- **Responsable:** Jostin Medina
- **Dirección probada:** https://juanpystar.github.io/aulas-reserva/
- **Versión publicada:** `main` en `ec6280e` (después del PR #70)
- **Navegador:** Chromium (navegador integrado), sin sesión iniciada en GitHub
- **Cómo se probó:** se abrió la dirección pública (no `localhost` ni el archivo). En cada página se revisaron la pestaña **Console** y la pestaña **Network**. La vista de celular se probó en modo dispositivo a 390 × 844 px.

## Resultados

| Página | Qué probó | Resultado | Hallazgo |
|---|---|---|---|
| `index.html` | Carga con estilos y salen las 5 tarjetas | A103, B201, C305, D110 y E402 con `styles.css` aplicado | — |
| `index.html` | Buscador: «b2» y «B2» | Solo B201 | — |
| `index.html` | Buscador: «1» | A103, B201 y D110 | — |
| `index.html` | Buscador: «zzz» y luego borrar | «No se encontraron aulas»; al borrar vuelven las 5 | — |
| `index.html` | Capacidad mínima 30 | A103, C305 y E402 | — |
| `index.html` | Casilla «Solo libres» | A103, C305 y D110 | — |
| `index.html` | Capacidad mínima 30 + «Solo libres» | A103 y C305 (los dos filtros se suman) | — |
| `reserva.html` | A103, 20 personas, sin fecha | «Elija una fecha» | — |
| `reserva.html` | A103, personas vacío | «Indique cuántas personas» | — |
| `reserva.html` | B201 con 10 | «Aula ocupada» | — |
| `reserva.html` | A103 con 40 | «Sin cupo» | — |
| `reserva.html` | A103 con 20 | «Reserva enviada»; la URL no cambia (no se recarga) | — |
| `reserva.html` | A103 con 2.5 | «Reserva enviada» | Hallazgo 1 |
| `login.html` | Carga con estilos y formulario | Título «Iniciar sesión», campos de correo y contraseña, botón | Hallazgo 2 |
| Las tres | Menú desde cada página (Aulas, Reservar, Ingresar) | Los 9 enlaces llevan a la página correcta (`200`) | — |
| Las tres | Consola | Sin errores en rojo | — |
| Las tres | Network | `styles.css`, `datos.js`, `app.js`, `filtro.js` y `reserva.js` con `200`; ningún 404 | — |
| Las tres | 390 px (modo dispositivo) | Sin scroll horizontal; en `index.html` las tarjetas quedan en una columna | Hallazgos 3 y 4 |

## Hallazgos (para el Módulo 2)

1. **`reserva.html`, campo «Personas»: acepta decimales.** 2.5 personas da «Reserva enviada». Es el mismo hallazgo del informe del Día 4 y sigue en el sitio publicado. Sugerencia: agregar `!Number.isInteger(personas)` a la condición de `js/reserva.js` (línea 20).
2. **`login.html`, formulario: `action="/login"` y `method="post"`.** Al enviar, el navegador va a `https://juanpystar.github.io/login` (la `/` inicial se sale de `/aulas-reserva/`). Esa dirección da `404`, y con POST GitHub Pages responde `405`. No es un error de hoy, porque el inicio de sesión llega con el servidor del Módulo 2, pero hay que cambiar la ruta cuando exista el backend.
3. **`index.html`, filtros a 390 px.** «Buscar aula», «Capacidad mínima» y sus campos quedan en línea, sin estilo, y la casilla queda separada de su texto «Solo libres» (la casilla al final de una línea y el texto en la siguiente). Sugerencia: darle a los filtros el mismo estilo de campo que tiene el formulario de reserva (`label` arriba y campo al 100 %).
4. **Menú en celular: enlaces pequeños para el dedo.** «Aulas», «Reservar» e «Ingresar» miden unos 16 px de alto a 390 px, por debajo del mínimo de 24 × 24 px de WCAG 2.2 (criterio 2.5.8). Sugerencia: `padding` en los enlaces del `nav` para que el área táctil sea de al menos 44 px de alto.

## Teléfono real

- Se abrió la dirección pública en mi teléfono (Jostin): las tres páginas cargan con estilos, las tarjetas salen en una columna, no hay scroll horizontal y el menú se puede usar. Coincide con lo visto a 390 px en modo dispositivo.
