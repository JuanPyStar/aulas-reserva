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

### 2026-12-27 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que empezara el #82 (base del cliente en React) y abriera el PR.
- **Qué respondió (resumen):** creó `client/` con Vite y React Router, pasó los estilos de `css/styles.css`, armó el diseño común, `src/api.js`, el proxy `/api` y la página 404, y abrió el PR #116.
- **Qué verifiqué o corregí:** la IA corrió 4 pruebas, lint y build, comprobó `/api/salud` por el proxy y vio la portada y la 404 en el navegador (la 404 también a 320 px). Mi revisión en local está pendiente.
- **Qué aprendí:** con el proxy de Vite el cliente llama a `/api` como si fuera la misma dirección, y así la cookie de sesión funciona en local.

## Jostin Medina

### 2026-12-30 · Copilot SDK en VS Code · Semáforo: Verde
- **Qué pregunté:** que completara y verificara la documentación OpenAPI asignada en el issue #103.
- **Qué respondió (resumen):** agregó pruebas que comprueban Swagger UI, el JSON OpenAPI, todas las operaciones de `/api` y el flujo de ingreso y salida.
- **Qué verifiqué o corregí:** comparé el documento con las rutas registradas en el servidor y comprobé que cada operación tuviera resumen, descripción y respuestas.
- **Qué aprendí:** una especificación OpenAPI debe probarse contra el servidor real, no solo abrirse para revisar el formato.

### 2026-12-30 · Copilot SDK en VS Code · Semáforo: Verde
- **Qué pregunté:** que completara los pendientes de ocupación por aula, aprobación/cancelación y cobertura automática de las reglas RN-02 a RN-06.
- **Qué respondió (resumen):** agregó el gráfico de ocupación junto a la tabla, pruebas de aprobación sin datos y aprobado/cancelado, y pruebas unitarias de las reglas de reserva.
- **Qué verifiqué o corregí:** revisé el cálculo de porcentajes, la zona horaria de aprobación, los estados permitidos y ejecuté las pruebas del servidor y la compilación del cliente.
- **Qué aprendí:** las pruebas de reglas deben reflejar las transiciones reales y no solo verificar constantes o rutas simuladas.

### 2026-12-28 · Copilot SDK en VS Code · Semáforo: Verde
- **Qué pregunté:** que implementara las estadísticas abiertas asignadas a Jostin, sus pruebas, la documentación OpenAPI y el flujo de CI.
- **Qué respondió (resumen):** creó los endpoints de ocupación, reservas por día, aprobación, top de uso y CSV; agregó la pantalla React, pruebas, OpenAPI, documentación y el workflow de pull requests.
- **Qué verifiqué o corregí:** corregí con la revisión el cálculo inclusivo de días, agregué aulas sin reservas con 0 %, validación de fechas reales, límites de aprobación en hora de Colombia y cobertura OpenAPI de las rutas existentes. Agregué casos con siete reservas aprobadas en un día, una reserva cancelada con decisión conservada y fechas inválidas; ejecuté las 20 pruebas del servidor.
- **Qué aprendí:** una fecha inclusiva debe calcularse por días calendario y no por la duración entre inicio de día y fin de día; las decisiones con hora se deben filtrar con límites de la zona horaria del negocio.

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

### 2026-12-27 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la tarea de base de datos (#81): esquema con Prisma, migración, datos de prueba y PR.
- **Qué respondió (resumen):** creó las tablas `usuarios`, `aulas` y `reservas`, el índice único parcial de RN-02 en SQL dentro de la migración, los datos de prueba y `docs/base-de-datos.md`.
- **Qué verifiqué o corregí:** la IA no encontraba las franjas de RN-01 y proponía horarios inventados; le pasé la especificación y usó las reales, además del campo `ubicacion` que le faltaba. Las pruebas las ejecutó la IA en un PostgreSQL temporal: la segunda reserva activa igual falla y, con la primera cancelada, funciona.
- **Qué aprendí:** (pendiente: lo escribe Manuel)

### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-07 (#92): `POST /api/reservas`, el formulario en React, las pruebas y el PR.
- **Qué respondió (resumen):** creó la ruta con sus capas, el formulario con las 7 franjas y `server/pruebas/reservas.test.js`. El 409 de RN-02 sale del índice único y no de una consulta previa. También movió `fechaValida` de las estadísticas a `server/src/servicios/fechas.js` para usarla en los dos lados.
- **Qué verifiqué o corregí:** (pendiente: lo escribe Manuel). La IA ejecutó las pruebas en un PostgreSQL temporal y probó el formulario en el navegador, también a 390 px. Una prueba suya de RN-03 falló al principio porque la cookie vencía al cambiar el reloj, y la corrigió.
- **Qué aprendí:** (pendiente: lo escribe Manuel)

### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-08 (#93): `GET /api/reservas/mias`, la pantalla «Mis reservas», la prueba y el PR.
- **Qué respondió (resumen):** agregó la ruta, que toma el usuario de la sesión y no de un parámetro, y la pantalla con aula, fecha, franja y estado. La fecha se muestra en UTC para que no salga el día anterior.
- **Qué verifiqué o corregí:** (pendiente: lo escribe Manuel). La IA ejecutó las pruebas en un PostgreSQL temporal, entre ellas que un usuario no ve las reservas de otro, y revisó la pantalla en el navegador, también a 390 px y sin reservas.
- **Qué aprendí:** (pendiente: lo escribe Manuel)

### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que siguiera con la HU-09 (#94): cancelar una reserva, con confirmación y pruebas, en una rama que saliera de la de la HU-08.
- **Qué respondió (resumen):** agregó `PATCH /api/reservas/:id/cancelar` y el botón «Cancelar» en «Mis reservas», que pregunta antes. Las condiciones de RN-06 van en el mismo `UPDATE` y se conservan `decidida_por` y `decidida_en`.
- **Qué verifiqué o corregí:** (pendiente: lo escribe Manuel). La IA ejecutó las pruebas en un PostgreSQL temporal y probó el botón en el navegador. Ahí vio que un error quedaba fuera de la vista al cancelar una reserva del final de la lista, y lo corrigió.
- **Qué aprendí:** (pendiente: lo escribe Manuel)

### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-12 (#95): la bandeja de reservas pendientes para el administrador, con su prueba y el PR.
- **Qué respondió (resumen):** agregó `GET /api/reservas?estado=pendiente`, solo para administrador, y la pantalla «Reservas pendientes» con aula, fecha, solicitante, personas y motivo. Pasó el texto de la fecha a `client/src/franjas.js` para usarlo también en «Mis reservas».
- **Qué verifiqué o corregí:** (pendiente: lo escribe Manuel). La IA ejecutó las pruebas en un PostgreSQL temporal y revisó la pantalla en el navegador, también a 390 px. Con la sesión de un estudiante, la pantalla dice que no tiene permiso y la API responde 403.
- **Qué aprendí:** (pendiente: lo escribe Manuel)

### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que siguiera con la HU-13 (#96) en la misma rama: aprobar y rechazar reservas, con pruebas de RN-05.
- **Qué respondió (resumen):** agregó `PATCH /api/reservas/:id/decision` y los botones «Aprobar» y «Rechazar», que preguntan antes. Guarda quién decidió y cuándo. Que siga pendiente se comprueba en el mismo `UPDATE`: si dos personas deciden a la vez, la segunda recibe 409.
- **Qué verifiqué o corregí:** (pendiente: lo escribe Manuel). La IA ejecutó las pruebas en un PostgreSQL temporal y probó en el navegador aprobar, rechazar y decidir una reserva que ya se había decidido.
- **Qué aprendí:** (pendiente: lo escribe Manuel)

### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que completara `docs/base-de-datos.md` con todos los apartados del issue #104.
- **Qué respondió (resumen):** agregó la consulta que ayuda cada índice, las consultas SQL de las estadísticas explicadas (HU-17 a HU-20) y las reglas que valida el servidor. Las consultas salen del código de Jostin en `server/src/rutas/estadisticas.js`.
- **Qué verifiqué o corregí:** (pendiente: lo escribe Manuel). La IA creó una base desde cero con los pasos del documento, comparó el diccionario y los índices con las tablas reales, y las seis consultas con las respuestas de la API.
- **Qué aprendí:** (pendiente: lo escribe Manuel)

## Juan David Jáuregui

### Laboratorio 1 (Día 1: Git y GitHub)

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

### Laboratorio 3 (Día 3: CSS, Flexbox, Grid y responsive)

#### 2026-12-16 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que revisara el PR #48 de Manuel (tarjetas con Grid) y me diera el texto en inglés para aprobarlo.
- **Qué respondió (resumen):** revisó el diff, confirmó que las variables existían en `main` y calculó el contraste del botón: 4,89:1 normal y 11,04:1 en hover.
- **Qué verifiqué o corregí:** le pregunté si lo había revisado todo o por encima. Aclaró que no lo había abierto en el navegador ni pasado por el validador. Aprobé el PR sabiendo eso.
- **Qué aprendí:** una revisión debe decir qué se probó y qué no; leer el diff no es lo mismo que ver la página.

### Laboratorio 4 (Día 4: JavaScript y el DOM)

#### 2026-12-17 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera mi rol del laboratorio (#54): el filtro por nombre en `js/filtro.js` con el mensaje «sin resultados».
- **Qué respondió (resumen):** escribió el filtro con el evento `input`, `toLowerCase`, `filter` e `includes`, reutilizando `mostrar()` de `js/app.js`. Lo probó con «1», «b2», «B2», un texto inexistente y el campo vacío.
- **Qué verifiqué o corregí:** la rama salió de `feature/js-listado` porque la base aún no estaba en `main`; después del merge del #58 la pasé sobre `main` y repetí las pruebas con los datos corregidos. Jostin aprobó y fusionó el PR #59.
- **Qué aprendí:** el filtro no crea tarjetas, solo decide qué aulas le pasa a `mostrar()`; por eso separar datos y presentación ayuda a reutilizar código.

#### 2026-12-17 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera las partes A y B2 de la tarea: filtro por capacidad mínima y casilla «solo libres», combinados con el de nombre.
- **Qué respondió (resumen):** agregó los dos campos en `index.html` y una sola función `aplicarFiltros()` que une las tres condiciones con `&&`. Probó 11 combinaciones en el navegador y tomó las capturas.
- **Qué verifiqué o corregí:** pedí el commit y el PR solo a mi nombre y en inglés. Subí las capturas al PR #62 a mano y quité la de `node`, que no era del código. Jostin aprobó y fusionó el PR.
- **Qué aprendí:** `Number("")` da 0, así que un campo de capacidad vacío no descarta ninguna aula; la casilla usa el evento `change` y no `input`.

#### 2026-12-17 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que tomara la captura de `node --version` y `npm --version` y que redactara los textos de la entrega (explicación de B2, daily y bitácora del día).
- **Qué respondió (resumen):** tomó la captura con un script de PowerShell y escribió los textos en el documento de entrega.
- **Qué verifiqué o corregí:** el script imprimía las líneas del comando con `Write-Host`; solo los números eran la salida real. Corrí los dos comandos yo y salieron las mismas versiones. Corregí los textos y quité dos filas de la tabla de prompts antes de generar el PDF.
- **Qué aprendí:** una captura hecha por la IA hay que mirarla con cuidado: puede mostrar algo que nadie escribió en la terminal.

### Laboratorio 5 (Día 5: React, publicación y cierre del Sprint 1)

#### 2026-12-18 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera mi rol del laboratorio (#65): activar GitHub Pages, agregar «Sitio publicado:» al README y crear mi práctica de React en `react/juan`.
- **Qué respondió (resumen):** activó Pages desde `main` y la raíz, probó las tres páginas publicadas y escribió `datos.js`, `TarjetaAula.jsx` y el buscador con `useState` en `App.jsx`. Lo probó con «b2», «1» y «zzz» y a 375 px.
- **Qué verifiqué o corregí:** abrí la dirección pública y revisé que las tres páginas cargaran con estilos. Antes del commit revisé con `git status` que no subieran `node_modules` ni `dist`. Subí las capturas al PR #70 a mano. Jostin lo aprobó y lo fusionó.
- **Qué aprendí:** una prop es el dato que el padre le pasa al hijo (`App` le pasa cada `aula` a `TarjetaAula`), y `key` le dice a React qué tarjeta es cuál cuando la lista cambia al filtrar.

#### 2026-12-18 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que me ayudara a revisar algunos PRs antes de aprobarlos, y que revisara el sitio publicado para el cierre del Sprint (#69).
- **Qué respondió (resumen):** probó cada carpeta de React con `npm ci`, `oxlint` y `vite build`, repitió las búsquedas de la guía y comparó los documentos con el código de `main`. En el sitio dijo que `favicon.ico` daba 404 y abrió el PR #75 para agregarlo.
- **Qué verifiqué o corregí:** el 404 del favicon solo salía al pedir el archivo a mano. Chrome lo busca en la raíz del dominio y no en `/aulas-reserva/`, así que el archivo no arreglaba nada. Recargué el sitio con la pestaña Network abierta, no apareció ningún 404 y cerré el #75 sin fusionar. Aprobé #71 a #74 yo mismo en GitHub.
- **Qué aprendí:** antes de arreglar un error hay que reproducirlo como lo vería un usuario; si no aparece al cargar la página, no hay nada que arreglar.

### Proyecto final

#### 2026-12-28 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que desarrollara mis tareas #84 y #85: ingreso con Google y solo cuentas institucionales.
- **Qué respondió (resumen):** escribió el flujo con `state`, la sesión en PostgreSQL, `GET /api/yo`, la pantalla de ingreso, las pruebas y `docs/backend.md`.
- **Qué verifiqué o corregí:** la IA ejecutó las pruebas en un PostgreSQL temporal con Google simulado. (pendiente: ingreso real con una cuenta `@fesc.edu.co`, lo hace Juan David)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-28 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que desarrollara mis tareas #86 y #87: cerrar sesión, menú y permisos por rol.
- **Qué respondió (resumen):** agregó `POST /auth/salir`, el proveedor de sesión y las rutas protegidas en React, el menú por rol y una prueba que recorre la tabla de permisos.
- **Qué verifiqué o corregí:** la IA probó los tres roles contra un PostgreSQL temporal. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-28 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que desarrollara mi tarea #88: usuarios y cambio de rol.
- **Qué respondió (resumen):** agregó la lista de usuarios, el cambio de rol con RN-08 dentro de una transacción, la pantalla y las pruebas.
- **Qué verifiqué o corregí:** la IA probó diez veces seguidas dos cambios simultáneos en un PostgreSQL temporal: siempre quedó un administrador. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que revisara el PR #135 y que corrigiera el error de zona horaria que encontró al probarlo.
- **Qué respondió (resumen):** la conexión de Prisma ahora pide `TimeZone=UTC`. Agregó una prueba y, en `docs/base-de-datos.md`, cómo corregir las horas ya guardadas.
- **Qué verifiqué o corregí:** la IA ejecutó las pruebas en PostgreSQL temporales en UTC y en hora de Colombia, y comparó las estadísticas con las consultas del documento. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que completara `docs/backend.md` (#105), que estaba asignada a Manuel.
- **Qué respondió (resumen):** agregó las estadísticas con ejemplos, los códigos de error, cómo ejecutar el servidor y la excepción de `estadisticas.js` a las capas.
- **Qué verifiqué o corregí:** la IA levantó el servidor con los datos de prueba y copió los ejemplos de sus respuestas. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que completara `docs/ingenieria.md` y el README (#107).
- **Qué respondió (resumen):** organizó las decisiones que ya estaban anotadas, agregó alcance, historias, arquitectura, seguridad, pruebas y limitaciones, y reescribió la instalación del README.
- **Qué verifiqué o corregí:** la IA siguió el README en una copia nueva, midió los tiempos de respuesta, buscó claves en el historial y ejecutó las pruebas. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-10 (#109), que estaba asignada a Manuel: ver qué franjas están libres.
- **Qué respondió (resumen):** agregó `GET /api/aulas/:id/franjas` por capas y, en el formulario de reserva, las siete franjas con su estado en lugar de la lista desplegable.
- **Qué verifiqué o corregí:** la IA ejecutó las pruebas con PostgreSQL 16 y probó el formulario en el navegador. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-15 (#110), que estaba asignada a James: bloquear un aula por mantenimiento.
- **Qué respondió (resumen):** agregó la tabla `bloqueos`, tres rutas para el administrador, la pantalla «Bloqueos» y la comprobación al reservar.
- **Qué verifiqué o corregí:** la IA ejecutó las pruebas con PostgreSQL 16, entre ellas una reserva y un bloqueo simultáneos, y probó la pantalla en el navegador. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-16 (#111): ver el historial de cambios de una reserva.
- **Qué respondió (resumen):** agregó la tabla `cambios_reserva`, que se escribe en la misma transacción que cada cambio, la ruta para consultarla y la pantalla «Historial».
- **Qué verifiqué o corregí:** la IA ejecutó las pruebas con PostgreSQL 16, comprobó la migración sobre reservas que ya existían y probó la pantalla en el navegador. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que corrigiera el límite de la HU-15: un bloqueo solo listaba las reservas afectadas.
- **Qué respondió (resumen):** agregó un botón para cancelarlas juntas, con el motivo en el historial y en «Mis reservas».
- **Qué verifiqué o corregí:** la IA ejecutó las pruebas con PostgreSQL 16 y probó el recorrido en el navegador. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que corrigiera tres limitaciones anotadas en `docs/ingenieria.md`.
- **Qué respondió (resumen):** una reserva de un día que ya pasó no se puede aprobar, un texto con el carácter nulo responde 400 y `_` ya no es comodín en los nombres de aula.
- **Qué verifiqué o corregí:** la IA escribió una prueba para cada caso y comprobó que fallan con el código anterior. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que separara `rutas/estadisticas.js` en capas, como el resto del servidor (RNF-08).
- **Qué respondió (resumen):** movió las consultas a `datos/`, las cuentas a `servicios/` y las respuestas a `controladores/`, sin cambiar lo que responde la API.
- **Qué verifiqué o corregí:** la IA comparó las cinco respuestas antes y después con los mismos datos: son iguales. Las pruebas no se modificaron. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que verificara el proyecto contra los laboratorios y la especificación final, con las guías de ECC.
- **Qué respondió (resumen):** revisó requisitos, permisos, dependencias y accesibilidad. Encontró que las estadísticas aceptaban un rango de 9999 años (5,5 s de respuesta) que dos botones tenían un nombre accesible distinto de su texto y que el gráfico de ocupación no se podía desplazar con el teclado. Corrigió los tres y agregó al README la línea del sitio publicado.
- **Qué verifiqué o corregí:** la IA corrió las pruebas del servidor y del cliente, 49 comprobaciones contra la API y axe-core en las pantallas con los tres roles. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que revisara un error al ingresar con Google en local.
- **Qué respondió (resumen):** encontró que `node --watch` reiniciaba el servidor en pleno ingreso: en Windows, leer `node_modules` cambia la fecha de acceso y Node lo toma por una edición. Quitó `--watch` de `npm run dev`.
- **Qué verifiqué o corregí:** la IA reprodujo el corte con archivos de fecha de acceso antigua y comprobó que sin `--watch` no ocurre. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-31 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que probara cada pantalla, botón y fallo en mi navegador, con la guía `browser-qa` de ECC.
- **Qué respondió (resumen):** recorrió la aplicación local en Brave con los tres roles, sin servidor y con la sesión vencida. Corrigió cinco detalles de la interfaz: Estadísticas no avisaba que estaba cargando, dejaba las cifras anteriores tras un error y mostraba códigos en vez de horas; el aviso de cierre fallido no se quitaba, y una capacidad enorme daba un mensaje confuso.
- **Qué verifiqué o corregí:** la IA repitió cada caso corregido salvo el límite de capacidad, comprobó los datos en la base y borró los de prueba. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribe Juan David)

#### 2026-12-28 · Claude Code · Semáforo: Amarillo
- **Qué pregunté:** que hiciera la HU-05 (#89): `GET /api/aulas` por capas y la pantalla de tarjetas.
- **Qué respondió (resumen):** escribió primero la prueba, luego las cuatro capas, la documentación OpenAPI y la pantalla con mensajes de carga, error y lista vacía. La probó en el navegador con los datos de la semilla y una sesión simulada, porque el ingreso aún no está en `main`.
- **Qué verifiqué o corregí:** pedí el commit y el PR solo a mi nombre. Inicié sesión en GitHub para que la captura quedara en el PR #122 y revisé con la IA qué faltaba: pasan `server`, `client` y SonarCloud; falta la aprobación de un compañero.
- **Qué aprendí:** una petición pasa por ruta, controlador, servicio y datos, y cada capa hace una sola cosa. El 401 lo pone `exigirSesion` antes de tocar la base. El campo `libre` no sirve, porque que un aula esté ocupada depende de la fecha y la franja.

#### 2026-12-29 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-06 (#90): filtrar las aulas por nombre y capacidad mínima.
- **Qué respondió (resumen):** agregó los dos filtros, el contador y el mensaje sin resultados, con pruebas de la función de filtrado.
- **Qué verifiqué o corregí:** la IA corrió lint, build y las pruebas, y probó los filtros en el navegador a 375 px. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribo)

#### 2026-12-29 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-11 (#91): crear, editar y desactivar aulas.
- **Qué respondió (resumen):** agregó `POST` y `PATCH` solo para el administrador, la pantalla de administración y pruebas de permisos, validación y nombre repetido.
- **Qué verifiqué o corregí:** la IA corrió las pruebas en un PostgreSQL desechable y probó la pantalla en el navegador. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribo)

#### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-23 (#101): mensajes de error claros.
- **Qué respondió (resumen):** agregó el componente `MensajeError`, los textos de error y el aviso de sesión vencida.
- **Qué verifiqué o corregí:** la IA corrió lint, build y las pruebas, y probó en el navegador el servidor apagado y la sesión vencida. (pendiente: mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribo)

#### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que hiciera la HU-22 (#102): uso desde el celular y accesibilidad.
- **Qué respondió (resumen):** ajustó el gráfico de estadísticas a 390 px, agregó foco visible y botones de 44 px, y cambió el rol de usuario para que se guarde con un botón.
- **Qué verifiqué o corregí:** la IA corrió lint, build y las pruebas del cliente, y revisó en el navegador que las pantallas no se desplacen de lado a 390, 768 y 1280 px. (pendiente: Firefox y mi revisión en local)
- **Qué aprendí:** (pendiente: lo escribo)

#### 2026-12-30 · Claude Code · Semáforo: Verde
- **Qué pregunté:** que escribiera mi documento de frontend (#106).
- **Qué respondió (resumen):** creó `docs/frontend.md` a partir del código del cliente.
- **Qué verifiqué o corregí:** la IA contrastó el documento con `App.jsx`, `permisos.js`, `api.js` y los estilos. (pendiente: mi revisión)
- **Qué aprendí:** (pendiente: lo escribo)
