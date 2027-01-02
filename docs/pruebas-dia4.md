# Pruebas de JavaScript · Día 4 (Lab 4, Rol 4)

- **Fecha:** 17/12/2026
- **Responsable:** Jostin Medina
- **Versión probada:** `main` en `394314a` (incluye PR #58 base y listado, PR #59 filtro y PR #60 validación)
- **Cómo se probó:** se sirvió el repo con `python -m http.server` y se abrieron `index.html` y `reserva.html` en Chrome con la consola abierta (`F12`). Después de cada caso se revisó la pestaña **Console** y, al final, la pestaña **Network**.

## 1. Listado (HU1) · `index.html`

| Caso | Pasos | Resultado esperado | Resultado obtenido | ¿Pasa? |
|---|---|---|---|---|
| L1 | Abrir `index.html` | 5 tarjetas generadas desde `js/datos.js` | A103, B201, C305, D110 y E402 | ✅ |
| L2 | Revisar el estado de cada tarjeta | «Libre» u «Ocupada» según `datos.js` | A103, C305 y D110 «Libre»; B201 y E402 «Ocupada» | ✅ |
| L3 | Revisar el texto de una tarjeta | «Aula A103», «Capacidad: 30 puestos · Libre» y enlace «Reservar» | Igual al esperado | ✅ |

## 2. Buscador (HU5) · `index.html`

| Caso | Pasos | Resultado esperado | Resultado obtenido | ¿Pasa? |
|---|---|---|---|---|
| F1 | Escribir «1» | A103, B201 y D110 | A103, B201 y D110 | ✅ |
| F2 | Escribir «a» | Solo A103 (es el único nombre con «a») | A103 | ✅ |
| F3 | Escribir «b2» | B201 | B201 | ✅ |
| F4 | Escribir «B2» (mayúscula) | B201, igual que en minúscula | B201 | ✅ |
| F5 | Escribir «xyz» | Lista vacía y mensaje de sin resultados | Lista vacía y «No se encontraron aulas» | ✅ |
| F6 | Borrar el texto | Vuelven las 5 aulas y el mensaje desaparece | 5 aulas, mensaje vacío | ✅ |

## 3. Formulario (HU3) · `reserva.html`

Todos los casos con fecha 20/12/2026, salvo V9.

| Caso | Pasos | Resultado esperado | Resultado obtenido | ¿Pasa? |
|---|---|---|---|---|
| V1 | A103 con 20 personas | «Reserva enviada» | «Reserva enviada» | ✅ |
| V2 | A103 con 30 (igual a la capacidad) | «Reserva enviada» | «Reserva enviada» | ✅ |
| V3 | A103 con 40 | «Sin cupo» | «Sin cupo» | ✅ |
| V4 | B201 con 5 | «Aula ocupada» | «Aula ocupada» | ✅ |
| V5 | E402 con 10 | «Aula ocupada» | «Aula ocupada» | ✅ |
| V6 | C305 con 45 (igual a la capacidad) | «Reserva enviada» | «Reserva enviada» | ✅ |
| V7 | A103 con el campo Personas vacío | Mensaje de campo obligatorio | «Indique cuántas personas» | ✅ |
| V8 | A103 con 0 y con -3 | Mensaje de campo obligatorio | «Indique cuántas personas» | ✅ |
| V9 | A103 con 20 y sin fecha | Mensaje de fecha | «Elija una fecha» | ✅ |
| V10 | A103 con 2.5 | Rechazar decimales (no hay media persona) | «Reserva enviada» | ⚠️ Ver hallazgo 1 |
| V11 | Enviar el formulario en cualquiera de los casos | La página no se recarga | La URL no cambia y los campos conservan lo escrito | ✅ |

## 4. Otras comprobaciones

| Comprobación | Resultado | ¿Pasa? |
|---|---|---|
| Errores en rojo en la consola de `index.html` | 0 abriendo con doble clic (ver hallazgo 2) | ✅ |
| Errores en rojo en la consola de `reserva.html` | 0 abriendo con doble clic (ver hallazgo 2) | ✅ |
| Buscar `innerHTML` en `js/` | 0 resultados | ✅ |
| Buscar ` == ` y ` != ` (sin el tercer `=`) en `js/` | 0 resultados | ✅ |
| Network en `index.html` | `datos.js`, `app.js` y `filtro.js` con `200` | ✅ |
| Network en `reserva.html` | `datos.js` y `reserva.js` con `200` | ✅ |

## 5. Hallazgos

1. **El formulario acepta personas con decimales.** Con 2.5 personas en A103 muestra «Reserva enviada». No sale ningún error en la consola: `Number("2.5")` da `2.5`, que pasa las dos comparaciones de `js/reserva.js` (línea 20, `personas < 1`, y línea 29, `personas > aula.capacidad`). El `input` no tiene `step`, pero como el `form` lleva `novalidate`, el navegador tampoco lo frena.
   **Sugerencia:** agregar `!Number.isInteger(personas)` a la condición de la línea 20. **Aviso:** rol 3 (validación), con un comentario en el PR #60. No bloquea el laboratorio: los casos de la guía pasan. **Corregido el 2027-01-02.**

2. **Con `python -m http.server` la consola muestra un error de `favicon.ico`.** Chrome pide `/favicon.ico` por su cuenta y el servidor responde `404 (File not found)`. No viene de nuestro código: el proyecto no tiene favicon y ningún HTML lo pide. Abriendo las páginas con doble clic (`file://`), que es como se usa el proyecto, la consola queda sin errores. Las capturas del PR están tomadas así.
   **Sugerencia (opcional):** agregar un favicon al proyecto. No se le asigna a ningún rol.

No hubo errores de código que reportar a los roles 1 y 2.
