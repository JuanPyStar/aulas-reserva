# Demostración del Sprint 1 · ReservaFESC

**Meta del Sprint 1:** ver las aulas, buscar una y pedir la reserva desde el celular.

**Sitio publicado:** https://juanpystar.github.io/aulas-reserva/
**Duración:** 5 minutos.

## Guion

| Minuto | Quién habla | Qué muestra | Datos de prueba |
|---|---|---|---|
| 0:00-0:30 | Juan David | Meta del Sprint, tablero «MVP aula» con las HU en Hecho y la dirección publicada | — |
| 0:30-1:30 | James | HU1: listado generado desde `js/datos.js` y vista en celular | 5 tarjetas; DevTools a 390 px, una columna |
| 1:30-2:30 | Juan David | HU5: buscador, mensaje sin resultados, capacidad mínima y «Solo libres» | «b2» → B201; «zzz» → «No se encontraron aulas»; capacidad 30 → A103, C305, E402 |
| 2:30-3:30 | Manuel | HU3: formulario de reserva (con fecha elegida) | B201 con 10 → «Aula ocupada»; A103 con 40 → «Sin cupo»; A103 con 20 → «Reserva enviada»; envío vacío |
| 3:30-4:15 | Jostin | Qué se probó en el sitio publicado y en el celular ([pruebas-dia5.md](pruebas-dia5.md)) | — |
| 4:15-5:00 | James | Qué no quedó y un aprendizaje del equipo | — |

## Qué no quedó

- El inicio de sesión es solo interfaz (HU2): al enviar, va a una ruta que no existe.
- Las reservas no se guardan: no hay servidor ni base de datos (Módulo 2).
- El campo «Personas» acepta decimales (2.5 da «Reserva enviada»).
- La versión en React es una práctica individual y todavía no reemplaza al sitio.

## Aprendizaje del equipo

Los datos de prueba acordados son parte del requisito. En el PR #58, `B201` y `C305` tenían el estado libre/ocupada invertido; la revisión lo encontró antes de la fusión, porque la prueba «B201 → Aula ocupada» dependía de ese dato.

## Plan B

Si falla internet, abrir `index.html` desde la carpeta local del repositorio (no necesita servidor).

## Ensayo

- [ ] Ensayar una vez con cronómetro y ajustar tiempos.
- [ ] Confirmar con cada integrante su parte.
