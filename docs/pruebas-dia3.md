# Pruebas de responsive · Día 3 (Lab 3, Rol 4)

- **Fecha:** 16/12/2026
- **Responsable:** Jostin Medina
- **Versión probada:** `main` en `36973fc` (incluye PR #47 base, PR #48 tarjetas y PR #49 formulario) más la sección 5 de la rama `feature/css-responsive`
- **Cómo se probó:** se sirvió el repo con `python -m http.server` y se abrió `index.html` y `reserva.html` en el modo dispositivo de DevTools (`Ctrl + Shift + M`) a 320, 390, 600, 768, 1024 y 1280 px. En cada ancho se revisó si había barra de desplazamiento horizontal, cuántas columnas de tarjetas había y si algún texto o campo quedaba cortado.

## 1. `index.html`

| Ancho | Columnas de tarjetas | Barra horizontal | Estado |
|---|---|---|---|
| 320 px | 1 | No (había antes de corregir, ver hallazgo 2) | ✅ |
| 390 px | 1 | No | ✅ |
| 600 px | 1 | No | ✅ |
| 768 px | 2 (la tercera tarjeta baja) | No | ✅ |
| 1024 px | 3 | No | ✅ |
| 1280 px | 3 | No | ✅ |

## 2. `reserva.html`

| Ancho | Campos | Barra horizontal | Estado |
|---|---|---|---|
| 320 px | Ancho completo, sin cortes | No (había antes de corregir, ver hallazgo 2) | ✅ |
| 390 px | Ancho completo, sin cortes | No | ✅ |
| 600 a 1280 px | Limitados a `28rem` (sección 4) | No | ✅ |

## 3. Hallazgos y correcciones

1. **El contenido tocaba los bordes de la pantalla.** Antes del cambio, el `h1`, las tarjetas, el formulario y el pie empezaban en el píxel 0, mientras que el logo del `header` tenía margen. En celular las tarjetas se pegaban al borde.
   **Corrección (sección 5):** `main` y `footer` con `padding-inline: calc(var(--espacio) * 1.5)`, el mismo margen lateral que ya tiene el `header`. Ahora todo empieza a 24 px del borde y queda alineado con el logo.
2. **A 320 px el menú se salía de la pantalla.** El `nav` terminaba en el píxel 357, así que «Ingresar» quedaba cortado y aparecía una barra de desplazamiento horizontal en las dos páginas. 320 px es el ancho de los celulares más pequeños que aún se usan.
   **Corrección (sección 5):** `header { flex-wrap: wrap; }`. Si no cabe, el menú baja debajo de la marca. A 390 px o más sigue en una sola fila.
3. **Las tarjetas ocupaban todo el ancho en escritorio.** A 1280 px cada tarjeta medía 1265 px, una debajo de otra.
   **Corrección (sección 5):** la media query `@media (min-width: 768px)` con `repeat(auto-fit, minmax(15rem, 1fr))`. Ahora hay 2 columnas a 768 px y 3 desde 1024 px.

## 4. Otras comprobaciones

| Comprobación | Resultado |
|---|---|
| `styles.css` en la pestaña Network | `200` en las dos páginas |
| `!important` en `css/styles.css` | 0 |
| `style="` en `index.html` y `reserva.html` | 0 |

## 5. Contraste (WCAG 2.1, texto normal pide 4,5:1)

| Texto | Fondo | Contraste | Resultado |
|---|---|---|---|
| `--color-texto` `#3c3c3b` | `--color-fondo` `#f5f5f4` | 10,12:1 | ✅ Pasa |
| `--color-texto` `#3c3c3b` | tarjeta `#ffffff` | 11,04:1 | ✅ Pasa |
| Botón: blanco `#ffffff` | `--color-primario` `#e30513` | 4,89:1 | ✅ Pasa |
| Botón en hover: blanco `#ffffff` | `--color-texto` `#3c3c3b` | 11,04:1 | ✅ Pasa |
| Marca `--color-primario` `#e30513` | header `#ffffff` | 4,89:1 | ✅ Pasa |

## Observaciones (fuera de la sección 5)

1. `login.html` todavía usa `css/sprint1.css` y `css/login.css`, no `styles.css`. Pasarlo a `styles.css` es la parte A de la tarea.
2. Siguen las dos páginas de reserva (`reserva.html` y `reservar.html`), como se anotó en `pruebas-dia2.md`.
