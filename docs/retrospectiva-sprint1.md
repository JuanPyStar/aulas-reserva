# Retrospectiva del Sprint 1

**Fecha:** 2026-12-18

**Participantes:** James Quintero Mosquera, Jostin Medina, Juan David Jáuregui, Manuel Torrado

## Iniciar

- Pedir la revisión del PR apenas se abre y revisar el PR que nos toca el mismo día. En el Lab 4, James y Manuel no revisaron ningún PR.
- Comentar en la tarjeta de la issue qué se hizo o qué falta antes de moverla. En el Lab 4 solo la #54 tuvo comentario, y llegó después de cerrarla; #53, #55 y #56 no tuvieron ninguno.
- Probar con los datos de prueba acordados antes de abrir el PR, no solo que la página cargue.

## Parar

- Cerrar issues antes de que su trabajo esté en `main`. #68 y #69 se cerraron con la retrospectiva todavía vacía.
- Abrir PR sin capturas. El PR #50 recibió «Request changes» solo por eso.
- Partir una rama de otra rama que aún no está fusionada. `feature/js-filtro` tuvo que salir de `feature/js-listado` y moverse después.

## Continuar

- Una rama por rol y nadie fusiona su propio PR. Así se trabajó en los 5 laboratorios.
- Revisar el PR contra los datos de prueba. En el PR #58 la revisión encontró B201 y C305 con libre/ocupada invertido antes de fusionar.
- Mensajes de commit y PR en inglés con `tipo: descripción`, y SonarCloud en verde antes de fusionar.

## Acuerdos

| Qué | Quién | Para cuándo | Cómo se verifica |
|---|---|---|---|
| Cada integrante revisa al menos un PR de otra persona en cada laboratorio | Todos (reparto en la issue de cierre) | Cada laboratorio del Módulo 2, desde el primer día | En cada PR fusionado aparece la aprobación de quien le tocaba |
| Una issue se cierra solo con `Closes #N` en el PR fusionado, o con un comentario que enlace el commit en `main` | Juan David (Scrum Master) lo revisa en el cierre | Desde el primer laboratorio del Módulo 2 | Ninguna issue cerrada sin PR fusionado enlazado |
| Corregir que «Personas» acepte decimales (2.5 da «Reserva enviada») | Manuel | Primer día del Módulo 2 | PR fusionado; probar 2.5 y que muestre un mensaje de error |
