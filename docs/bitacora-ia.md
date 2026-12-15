# Bitácora de uso de IA

**Equipo:** aulas-reserva

Este archivo vive en el repositorio del equipo, en `docs/bitacora-ia.md`. Cada integrante tiene su propia sección y la mantiene al día. Los cambios se suben con commits propios, por ejemplo: `docs: add prompt log entry`.

## Reglas

1. Escribe la entrada **cuando uses la IA**, no al final del día.
2. Una entrada por cada uso importante. No hace falta registrar cada pregunta pequeña.
3. Lo más importante es lo que **verificaste o corregiste**. Si no puedes explicar lo que la IA te dio, no lo entregues.
4. Cualquier código entregado se defiende oralmente, con o sin IA.

## Semáforo

- **Rojo:** se hace a mano, sin IA. No se registra, porque no se usa.
- **Amarillo:** la IA explica o revisa, pero tú decides y escribes.
- **Verde:** la IA acelera algo que ya dominas (datos de prueba, código repetitivo, documentación). Siempre lo revisas y lo entiendes.

## Formato de cada entrada

Copia este bloque, pégalo debajo de tu nombre y llénalo:

```
### AAAA-MM-DD · Herramienta · Semáforo: Amarillo o Verde
- **Qué pregunté:**
- **Qué respondió (resumen):**
- **Qué verifiqué o corregí:**
- **Qué aprendí:**
```

## Ejemplos

### 2026-12-07 · Claude · Semáforo: Amarillo
- **Qué pregunté:** «Me sale el error `failed to push some refs` al hacer git push. ¿Qué significa?»
- **Qué respondió (resumen):** que mi rama local no tiene los últimos cambios del remoto y que debía traerlos con `git pull`.
- **Qué verifiqué o corregí:** leí el mensaje completo de Git, que decía lo mismo. Ejecuté `git pull`, resolví un conflicto en el README y volví a hacer push.
- **Qué aprendí:** el push se rechaza cuando el remoto tiene commits que yo no tengo.

### 2026-12-09 · Claude · Semáforo: Verde
- **Qué pregunté:** «Genera un arreglo JavaScript con 5 aulas de ejemplo: id, nombre y capacidad.»
- **Qué respondió (resumen):** un arreglo con cinco objetos y datos inventados.
- **Qué verifiqué o corregí:** cambié los nombres para que coincidan con los de la FESC, revisé que los `id` no se repitan y que la capacidad sea un número.
- **Qué aprendí:** conviene revisar siempre los tipos de datos antes de usarlos en el formulario.

---

## James Quintero Mosquera

### 2026-12-13 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que resolviera la HU4 (vista en celular): menú hamburguesa, tarjetas en una columna y controles de al menos 44 px, y que subiera el PR.
- **Qué respondió (resumen):** creó la rama `feature/hu4-mobile-view`, agregó `js/menu.js` y las reglas responsive en `css/styles.css` y `css/login.css`, y abrió el PR #21.
- **Qué verifiqué o corregí:** la IA no pudo probarlo en el navegador a 390 px, así que quedó como pendiente en el PR. Jostin y Juan David lo revisaron y se fusionó. SonarCloud marcó 7,9 % de duplicación por el botón del menú repetido en los tres HTML.
- **Qué aprendí:** un menú accesible necesita `aria-expanded`, `aria-controls` y cerrarse con Escape, no solo CSS.

### 2026-12-13 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que actualizara el PR #21 porque otro compañero había fusionado la HU3 y chocaba con mis cambios.
- **Qué respondió (resumen):** hizo `git rebase` sobre `main`, resolvió el conflicto en `index.html` y `reservar.html` conservando `datos-aulas.js` y `reserva.js`, y subió con `--force-with-lease`.
- **Qué verifiqué o corregí:** comprobé que no quedaran marcadores de conflicto, que los scripts pasaran `node --check` y que GitHub mostrara el PR sin conflictos antes de pedir la aprobación.
- **Qué aprendí:** al rebasar una rama propia hay que forzar el push, y `--force-with-lease` evita pisar cambios ajenos.

## Jostin Medina

### 2026-12-13 · Cursor · Semáforo: Verde
- **Qué pregunté:** que desarrollara la HU3 (formulario de reserva) en `reservar.html`: selector de aula, fecha sin días pasados y franja horaria con solo las opciones disponibles, y que validara los campos antes de confirmar.
- **Qué respondió (resumen):** movió el arreglo de aulas a `js/datos-aulas.js` para compartirlo con el listado, creó `js/reserva.js` con los selectores y la validación, y pasó los estilos de `.campo` a `css/styles.css`. Lo dejó en tres commits en la rama `feature/hu3-booking-form-jstin` y abrí el PR #22.
- **Qué verifiqué o corregí:** la fecha mínima se calculaba con `toISOString()`, que usa UTC y en la noche de Colombia devuelve el día siguiente; quedó con la fecha local. Probé en el navegador que los domingos no salen franjas, que con un campo vacío aparece el error debajo y no se envía nada, y que el listado y el login siguen igual. Juan David revisó, aprobó y fusionó el PR.
- **Qué aprendí:** `aria-describedby` y `aria-invalid` hacen que el lector de pantalla lea el error del campo, y el texto se inserta con `textContent` para no meter HTML desde los datos.

### 2026-12-13 · Cursor · Semáforo: Amarillo
- **Qué pregunté:** que me ayudara a revisar el PR #23 (HU5, filtro por nombre y capacidad) de Juan David antes de aprobarlo.
- **Qué respondió (resumen):** resumió los cambios en `index.html`, `js/aulas.js` y `css/styles.css` y señaló qué probar: búsqueda sin tildes ni mayúsculas, capacidad mínima y el mensaje «No se encontraron aulas».
- **Qué verifiqué o corregí:** probé yo mismo esos casos en el navegador y comprobé que SonarCloud estaba en verde y que no había conflictos con `main`. Luego aprobé y fusioné el PR, porque el autor no puede fusionar el suyo.
- **Qué aprendí:** como QA no basta con leer el código: hay que probar cada criterio de aceptación en el navegador antes de aprobar.

## Manuel Torrado

(Escribe aquí tus entradas.)

## Juan David Jáuregui

### Laboratorio 1 (Día 1: Git y GitHub)

#### 2026-12-13 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que verificara el entorno del Paso 0 e instalara lo que faltara.
- **Qué respondió (resumen):** `git`, `node` y VS Code ya estaban; faltaba GitHub CLI y lo instaló con `winget`. El inicio de sesión lo dejó para mí.
- **Qué verifiqué o corregí:** inicié sesión yo mismo en el navegador y comprobé con `gh auth status` que la cuenta era JuanPyStar. La captura `0.entorno.png` la generó la IA a partir de la salida real de los comandos; no es un pantallazo de mi terminal.
- **Qué aprendí:** `gh` es una herramienta distinta de `git`: se instala y se autentica aparte, y sus permisos (`scopes`) se amplían con `gh auth refresh`.

#### 2026-12-13 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que revisara los PR, los colaboradores y el tablero «MVP aula» contra la rúbrica.
- **Qué respondió (resumen):** 4 PR fusionados, 3 colaboradores aceptados y 5 HU con 2 criterios cada una. Detectó 5 columnas en el tablero cuando la rúbrica pide 4.
- **Qué verifiqué o corregí:** primero afirmó que los PR #3 y #4 se habían autofusionado. Era falso: al consultar con `gh` quién fusionó cada PR, ninguno lo fue. Eliminé yo mismo la columna «Todo» y comprobé que las HU no se movieron.
- **Qué aprendí:** lo que dice la IA hay que contrastarlo con los datos reales de GitHub antes de darlo por cierto.

#### 2026-12-13 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que asignara las HU a los integrantes según el reparto del equipo.
- **Qué respondió (resumen):** asignó con `gh issue edit`: HU1 y HU2 a Manuel, HU3 a Jostin, HU4 a James y HU5 a mí.
- **Qué verifiqué o corregí:** primero asignó con una propuesta suya y después la cambió, lo que dejó eventos extra de asignación en el historial de los issues. Se comprobó con la API de GitHub que el estado final era el correcto.
- **Qué aprendí:** el reparto se decide con el equipo antes de asignar, porque cada cambio queda registrado y notifica a la persona.

#### 2026-12-13 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que revisara el PR #21 (HU4) de James y me diera el texto para aprobarlo.
- **Qué respondió (resumen):** que el código cumplía los dos criterios de aceptación, pero que SonarCloud fallaba por 7,9 % de duplicación, porque el botón del menú se repite en los tres HTML. Redactó la aprobación con observaciones no bloqueantes.
- **Qué verifiqué o corregí:** pedí el texto en inglés, después en tono profesional y sin emojis. Lo publiqué como aprobación en el PR.
- **Qué aprendí:** un PR puede estar bien y tener un check en rojo; en la revisión hay que decirlo para que el equipo decida antes del merge.

#### 2026-12-13 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que desarrollara HU5 (filtrar aulas por nombre y capacidad mínima) y abriera el PR a mi nombre.
- **Qué respondió (resumen):** agregó el formulario de filtros en `index.html`, la función `filtrarAulas` en `js/aulas.js` y los estilos en `css/styles.css`. Lo probó en Node y en el navegador a 390 px y abrió el PR #23.
- **Qué verifiqué o corregí:** pedí que el commit y el PR quedaran solo a mi nombre y con la descripción en inglés. Jostin revisó, aprobó y fusionó el PR; SonarCloud pasó en verde.
- **Qué aprendí:** `normalize("NFD")` permite buscar sin importar las tildes, y el evento `input` actualiza la lista mientras se escribe.

#### 2026-12-13 · Claude Code · Semáforo: Rojo (incumplido)
- **Qué pregunté:** que hiciera por mí A1, A2 y la opción B5 de la tarea individual, que eran de semáforo rojo.
- **Qué respondió (resumen):** advirtió que eran partes para hacer a mano. Aun así, midió los tres sitios de A1, creó el repo local `conflicto-casero` con el conflicto y su resolución, redactó el borrador de A2 y armó el PDF de entrega.
- **Qué verifiqué o corregí:** tomé yo las capturas de DevTools en Brave y ajusté la tabla de A1 con mis códigos y tiempos reales. Completé el tiempo de Wikipedia y YouTube, revisé A2 y quité una fila, y escribí «Qué aprendí» de B5. Creé la cuenta de Figma y tomé la captura.
- **Qué aprendí:** al leer las capturas entendí redirecciones que no conocía: el 307 por HSTS de Wikipedia y el 302 de YouTube hacia la versión móvil. Esta parte no cumple la regla del semáforo rojo y la declaro aquí.

### Laboratorio 2 (Día 2: HTML5 semántico y Figma)

#### 2026-12-15 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que me ayudara a hacer el Rol 2: `reserva.html` con el formulario de la HU3.
- **Qué respondió (resumen):** armó la página con el mismo `header` y `footer` de `index.html` y el formulario con `label`/`for`, `name` y los tres campos. La pasó por el validador de W3C.
- **Qué verifiqué o corregí:** comparé el `header` y el `footer` con el `index.html` del PR #36 y revisé que el validador diera 0 errores y 0 advertencias. El PR #37 lo aprobó y fusionó otra persona.
- **Qué aprendí:** el `for` del `label` tiene que coincidir con el `id` del campo, y el `name` es el nombre con el que el dato llega al servidor.

#### 2026-12-15 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que revisara el PR #39 (pruebas de navegación) y me diera el texto en inglés para aprobarlo.
- **Qué respondió (resumen):** comparó el informe con `main` y confirmó los 9 enlaces y las tres observaciones. Avisó que el PR no decía `Closes #34` y que la descripción del #35 era una copia de la del #34.
- **Qué verifiqué o corregí:** aprobé y fusioné yo el PR y moví el #34 a Hecho a mano. Pedí que corrigiera la descripción del #35.
- **Qué aprendí:** `Closes #n` en la descripción del PR es lo que cierra el issue solo al fusionar.

#### 2026-12-15 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que agregara el campo de personas a `reserva.html` (opción B5 de la tarea) y lo probara.
- **Qué respondió (resumen):** agregó `type="number"` con `min="1"`, `max="45"`, `step="1"` y `required`, y probó vacío, 0, 46 y 2.5.
- **Qué verifiqué o corregí:** la primera captura no mostraba el mensaje del navegador y hubo que repetirla con el navegador abierto en pantalla. El cambio quedó en una rama local, sin PR, porque `reserva.html` es del equipo.
- **Qué aprendí:** el `max` del HTML se puede saltar con DevTools o con un POST directo, así que el servidor tiene que validar otra vez.

#### 2026-12-15 · Claude Code · Semáforo: Rojo (incumplido)
- **Qué pregunté:** que armara completo el documento de entrega de la tarea, incluidas las partes que debía escribir yo.
- **Qué respondió (resumen):** descargó del Figma del equipo los frames HU2 y HU4, sacó las capturas y escribió los principios de diseño, la explicación de por qué valida el servidor y la bitácora del Día 2.
- **Qué verifiqué o corregí:** revisé el documento antes de entregarlo. Los frames de Figma no son míos: los hizo James y ya existían desde el Laboratorio 1, y así lo dice la entrega. La IA había propuesto hacer las pantallas desde cero sin revisar el archivo; al revisarlo vimos que ya estaban.
- **Qué aprendí:** antes de pedir que se haga algo hay que mirar qué existe. Esta parte no cumple la regla del semáforo rojo y la declaro aquí.
