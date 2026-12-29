# Documento de ingeniería

## Reservas por día

HU-18 cuenta las reservas por el campo `fecha`, es decir, por el día de uso y no por el día en que se hizo la solicitud (`creado_en`). La consulta incluye únicamente reservas aprobadas y devuelve todos los días del rango, con `0` cuando no existen reservas.

## Tasa de aprobación

HU-19 considera decididas las reservas cuyo campo `decidida_en` pertenece al rango en hora de Colombia (`America/Bogota`, UTC-5). Se cuentan como aprobadas las reservas cuyo estado final es `aprobada` o `cancelada`, porque una reserva cancelada conserva la decisión anterior en `decidida_en`. Si no existe ninguna decidida, la respuesta contiene `porcentaje: null` y el mensaje «Sin datos».

## Ocupación

HU-17 usa reservas aprobadas. El porcentaje por aula es:

`reservas aprobadas del aula / (días calendario inclusivos del rango × 7 franjas)`

El detalle por franja usa reservas aprobadas en esa franja divididas entre los días calendario inclusivos del rango. Se incluyen aulas sin reservas con 0 %. Los rangos se validan antes de consultar.

## Listado de aulas

HU-05 separa `GET /api/aulas` en ruta, controlador, servicio y datos. Requiere sesión y devuelve `id`, `nombre`, `capacidad`, `ubicacion` y `activa`, ordenadas por nombre. Incluye las aulas inactivas; la tarjeta indica su estado. Ya no existe el campo `libre`, porque la ocupación depende del aula, la fecha y la franja.

HU-06 filtra en el cliente la lista ya cargada (son pocas aulas): por parte del nombre, sin distinguir mayúsculas, y por capacidad mínima. Los dos filtros se combinan.

HU-11: solo el administrador crea y edita aulas. El nombre no se repite (409) sin distinguir mayúsculas, la capacidad es un entero mayor que 0 y desactivar solo cambia `activa`: no hay borrado (RN-07).
