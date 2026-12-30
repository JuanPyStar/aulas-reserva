# Documento de ingeniería

## Reservas por día

HU-18 cuenta las reservas por el campo `fecha`, es decir, por el día de uso y no por el día en que se hizo la solicitud (`creado_en`). La consulta incluye únicamente reservas aprobadas y devuelve todos los días del rango, con `0` cuando no existen reservas.

## Tasa de aprobación

HU-19 considera decididas las reservas cuyo campo `decidida_en` pertenece al rango en hora de Colombia (`America/Bogota`, UTC-5). Se cuentan como aprobadas las reservas cuyo estado final es `aprobada` o `cancelada`, porque una reserva cancelada conserva la decisión anterior en `decidida_en`. Si no existe ninguna decidida, la respuesta contiene `porcentaje: null` y el mensaje «Sin datos».

## Ocupación

HU-17 usa reservas aprobadas. El porcentaje por aula es:

`reservas aprobadas del aula / (días calendario inclusivos del rango × 7 franjas)`

El detalle por franja usa reservas aprobadas en esa franja divididas entre los días calendario inclusivos del rango. Se incluyen aulas sin reservas con 0 %. Los rangos se validan antes de consultar.

La pantalla muestra la misma ocupación en un gráfico por aula y en una tabla accesible con el detalle por franja.

## Pruebas de reglas

Las pruebas automáticas del servidor cubren RN-02 (duplicados activos), RN-03 (fecha posterior), RN-04 (personas válidas y capacidad), RN-05 (transición desde pendiente) y RN-06 (cancelación pendiente o aprobada hasta la fecha). También cubren los permisos de estudiante, docente y administrador, y el acceso sin sesión con un solo comando `npm test` dentro de `server/`.
