import { Router } from "express";
import { ESTADOS, FRANJAS } from "../datos/reservas.js";

const rutas = Router();
const rangoParametros = [
  { name: "desde", in: "query", required: true, description: "Fecha inicial inclusiva en formato AAAA-MM-DD.", schema: { type: "string", format: "date" } },
  { name: "hasta", in: "query", required: true, description: "Fecha final inclusiva en formato AAAA-MM-DD.", schema: { type: "string", format: "date" } },
];
const erroresRango = {
  400: { description: "Faltan fechas, el formato no es válido, la fecha no existe, desde es posterior a hasta o el rango pasa de 366 días." },
  401: { description: "Debe iniciar sesión." },
  403: { description: "El rol de la sesión no tiene permiso." },
  500: { description: "Error inesperado del servidor." },
};

const cuerpoAula = (obligatorios) => ({
  required: true,
  content: {
    "application/json": {
      schema: {
        type: "object",
        ...(obligatorios.length && { required: obligatorios }),
        properties: {
          nombre: { type: "string", maxLength: 100 },
          capacidad: { type: "integer", minimum: 1 },
          ubicacion: { type: "string", maxLength: 100 },
          activa: { type: "boolean" },
        },
      },
    },
  },
});

const documento = {
  openapi: "3.0.3",
  info: { title: "ReservaFESC API", version: "1.0.0" },
  servers: [{ url: "/api" }],
  paths: {
    "/salud": {
      get: {
        summary: "Consultar la salud del servidor",
        description: "Endpoint público para comprobar que el servidor está disponible.",
        responses: { 200: { description: "Servidor disponible." } },
      },
    },
    "/aulas": {
      get: {
        summary: "Listar las aulas",
        description: "Requiere sesión. Devuelve id, nombre, capacidad, ubicacion, activa y bloqueos (desde, hasta y motivo de los actuales y próximos) de cada aula, ordenadas por nombre.",
        responses: {
          200: { description: "Lista de aulas." },
          401: { description: "Debe iniciar sesión." },
          500: { description: "Error inesperado del servidor." },
        },
      },
      post: {
        summary: "Crear un aula",
        description: "Solo administrador.",
        requestBody: cuerpoAula(["nombre", "capacidad", "ubicacion"]),
        responses: {
          201: { description: "El aula creada." },
          400: { description: "Algún dato no es válido." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
          409: { description: "Ya existe un aula con ese nombre." },
        },
      },
    },
    "/aulas/{id}": {
      patch: {
        summary: "Editar, desactivar o activar un aula",
        description: "Solo administrador. Cambia solo los campos enviados. Desactivar no borra (RN-07).",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: cuerpoAula([]),
        responses: {
          200: { description: "El aula actualizada." },
          400: { description: "El id o algún dato no son válidos." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
          404: { description: "El aula no existe." },
          409: { description: "Ya existe un aula con ese nombre." },
        },
      },
    },
    "/aulas/{id}/franjas": {
      get: {
        summary: "Consultar las franjas de un aula en una fecha",
        description: "Requiere sesión. Devuelve las siete franjas con su estado: libre, ocupada (pendiente o aprobada) o bloqueada por mantenimiento. No dice quién la reservó.",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } },
          { name: "fecha", in: "query", required: true, schema: { type: "string", format: "date" } },
        ],
        responses: {
          200: { description: "Lista de siete franjas con franja y estado." },
          400: { description: "El id o la fecha no son válidos." },
          401: { description: "Debe iniciar sesión." },
          404: { description: "El aula no existe." },
        },
      },
    },
    "/reservas/{id}/decision": {
      patch: {
        summary: "Aprobar o rechazar una reserva",
        description: "Solo administrador. Solo si sigue pendiente. Si su fecha ya pasó, o el aula está desactivada o bloqueada ese día, solo se puede rechazar. Guarda quién decidió y cuándo (RN-05).",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["estado"],
                properties: { estado: { type: "string", enum: ["aprobada", "rechazada"] } },
              },
            },
          },
        },
        responses: {
          200: { description: "La reserva con su nuevo estado, decidida_por y decidida_en." },
          400: { description: "El id o el estado no son válidos." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
          404: { description: "La reserva no existe." },
          409: { description: "La reserva ya no está pendiente, o se quiso aprobar una cuya fecha ya pasó o cuya aula está desactivada o bloqueada." },
        },
      },
    },
    "/reservas/{id}/cancelar": {
      patch: {
        summary: "Cancelar una reserva propia",
        description: "Requiere sesión. Solo pendientes o aprobadas, hasta el mismo día de uso (RN-06). Conserva decidida_por y decidida_en.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "La reserva cancelada." },
          400: { description: "El id no es válido." },
          401: { description: "Debe iniciar sesión." },
          404: { description: "La reserva no existe o es de otra persona." },
          409: { description: "Ya está rechazada o cancelada, o su fecha pasó." },
        },
      },
    },
    "/reservas/{id}/historial": {
      get: {
        summary: "Consultar el historial de cambios de una reserva",
        description: "Solo administrador. Cada estado que tuvo la reserva, con fecha y responsable, del más antiguo al más reciente.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Lista de cambios con id, estado, motivo, creado_en y el nombre del responsable." },
          400: { description: "El id no es válido." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
          404: { description: "La reserva no existe." },
        },
      },
    },
    "/reservas/mias": {
      get: {
        summary: "Consultar mis reservas",
        description: "Requiere sesión. Solo las de quien tiene la sesión, en cualquier estado, ordenadas por fecha y franja. motivo_cancelacion dice por qué la canceló un administrador, o es null. nueva dice si otra persona la cambió desde la última vez que se vio la lista.",
        responses: {
          200: { description: "Lista de reservas con el nombre del aula. Vacía si no tiene." },
          401: { description: "Debe iniciar sesión." },
        },
      },
    },
    "/reservas/novedades": {
      get: {
        summary: "Contar las reservas sin ver",
        description: "Requiere sesión. mias: las propias que otra persona cambió. pendientes: las solicitudes nuevas, siempre 0 si no es administrador.",
        responses: {
          200: { description: "Los conteos mias y pendientes." },
          401: { description: "Debe iniciar sesión." },
        },
      },
      patch: {
        summary: "Marcar una lista como vista",
        description: "Requiere sesión. Lo que cambie después vuelve a contar como nuevo.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["lista"], properties: { lista: { type: "string", enum: ["mias", "pendientes"] } } },
            },
          },
        },
        responses: {
          200: { description: "Los conteos mias y pendientes, ya actualizados." },
          400: { description: "La lista no es válida." },
          401: { description: "Debe iniciar sesión." },
        },
      },
    },
    "/reservas": {
      get: {
        summary: "Consultar las reservas de un estado",
        description: "Solo administrador. Ordenadas por fecha y franja, con el aula, el solicitante y creado_en. nueva dice si es una pendiente que llegó desde la última vez que se vieron.",
        parameters: [{ name: "estado", in: "query", required: true, schema: { type: "string", enum: ESTADOS } }],
        responses: {
          200: { description: "Lista de reservas. Vacía si no hay ninguna." },
          400: { description: "Falta el estado o no es válido." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
        },
      },
      post: {
        summary: "Solicitar una reserva",
        description: "Requiere sesión. La reserva queda pendiente y a nombre de quien tiene la sesión.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["aula_id", "fecha", "franja", "personas", "motivo"],
                properties: {
                  aula_id: { type: "integer" },
                  fecha: { type: "string", format: "date", description: "Posterior a hoy en Colombia (RN-03)." },
                  franja: { type: "string", enum: FRANJAS },
                  personas: { type: "integer", minimum: 1, description: "No supera la capacidad del aula (RN-04)." },
                  motivo: { type: "string", maxLength: 200 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "La reserva creada, en estado pendiente." },
          400: { description: "Algún dato no es válido o el aula está desactivada." },
          401: { description: "Debe iniciar sesión." },
          409: { description: "El aula ya está reservada en esa fecha y franja (RN-02), está bloqueada por mantenimiento, o la persona ya tiene 20 reservas pendientes." },
        },
      },
    },
    "/bloqueos": {
      get: {
        summary: "Consultar los bloqueos actuales y próximos",
        description: "Solo administrador. Ordenados por fecha inicial, con el nombre del aula y las reservas activas afectadas desde hoy.",
        responses: {
          200: { description: "Lista de bloqueos. Vacía si no hay ninguno." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
        },
      },
      post: {
        summary: "Bloquear un aula por mantenimiento",
        description: "Solo administrador. Impide nuevas reservas entre desde y hasta, incluidos. Las existentes no cambian: se devuelven en afectadas.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["aula_id", "desde", "hasta", "motivo"],
                properties: {
                  aula_id: { type: "integer" },
                  desde: { type: "string", format: "date", description: "Hoy o después, en Colombia." },
                  hasta: { type: "string", format: "date" },
                  motivo: { type: "string", maxLength: 200 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "El bloqueo, con la lista de reservas activas afectadas." },
          400: { description: "Algún dato no es válido." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
        },
      },
    },
    "/bloqueos/{id}": {
      delete: {
        summary: "Quitar un bloqueo",
        description: "Solo administrador. El aula se puede reservar otra vez.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          204: { description: "Bloqueo quitado." },
          400: { description: "El id no es válido." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
          404: { description: "El bloqueo no existe." },
        },
      },
    },
    "/bloqueos/{id}/cancelar-reservas": {
      patch: {
        summary: "Cancelar las reservas afectadas por un bloqueo",
        description: "Solo administrador. Cancela las pendientes y aprobadas del rango, desde hoy, y lo anota en su historial con el motivo.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Cuántas se cancelaron, en canceladas." },
          400: { description: "El id no es válido." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
          404: { description: "El bloqueo no existe." },
        },
      },
    },
    "/auth/google": {
      servers: [{ url: "/" }],
      get: {
        summary: "Ingresar con Google",
        description: "Pública. La abre el navegador, no se llama con fetch.",
        responses: { 302: { description: "Lleva a Google o, si falla, a /ingresar?error=google." } },
      },
    },
    "/auth/google/callback": {
      servers: [{ url: "/" }],
      get: {
        summary: "Regreso de Google",
        description: "Pública. Comprueba state, el correo verificado y el dominio (RN-09), crea el usuario si no existe y abre la sesión.",
        parameters: [
          { name: "state", in: "query", required: true, schema: { type: "string" } },
          { name: "code", in: "query", schema: { type: "string" } },
          { name: "error", in: "query", schema: { type: "string" } },
        ],
        responses: { 302: { description: "Lleva a / con la sesión abierta, o a /ingresar?error=dominio, inactivo, cancelado o google." } },
      },
    },
    "/auth/salir": {
      servers: [{ url: "/" }],
      post: {
        summary: "Cerrar la sesión",
        description: "Borra la sesión en el servidor y la cookie. Sin sesión responde igual.",
        responses: { 204: { description: "Sesión cerrada." } },
      },
    },
    "/yo": {
      get: {
        summary: "Consultar quién tiene la sesión abierta",
        description: "Requiere sesión. Devuelve los datos básicos del usuario leído de la base de datos.",
        responses: {
          200: { description: "id, nombre, correo y rol." },
          401: { description: "Debe iniciar sesión." },
        },
      },
    },
    "/usuarios": {
      get: {
        summary: "Listar los usuarios con su rol",
        description: "Solo administrador.",
        responses: {
          200: { description: "Lista con id, correo, nombre, rol y activo, ordenada por nombre." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
        },
      },
    },
    "/usuarios/{id}/rol": {
      patch: {
        summary: "Cambiar el rol de un usuario",
        description: "Solo administrador. No permite quitar el último administrador activo (RN-08).",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rol"],
                properties: { rol: { type: "string", enum: ["estudiante", "docente", "administrador"] } },
              },
            },
          },
        },
        responses: {
          200: { description: "El usuario con su nuevo rol." },
          400: { description: "El id o el rol no son válidos." },
          401: { description: "Debe iniciar sesión." },
          403: { description: "El rol de la sesión no tiene permiso." },
          404: { description: "El usuario no existe." },
          409: { description: "Es el último administrador." },
        },
      },
    },
    "/estadisticas/ocupacion": {
      get: {
        summary: "Consultar ocupación por aula y franja",
        description: "Requiere sesión de docente o administrador. Incluye todas las aulas, incluso las que tienen 0 % de ocupación.",
        parameters: rangoParametros,
        responses: { 200: { description: "Porcentaje de ocupación y detalle por franja." }, ...erroresRango },
      },
    },
    "/estadisticas/por-dia": {
      get: {
        summary: "Consultar reservas aprobadas por día de uso",
        description: "Requiere sesión de docente o administrador. Los días sin reservas se devuelven con cantidad 0.",
        parameters: rangoParametros,
        responses: { 200: { description: "Conteo de reservas aprobadas para cada fecha del rango." }, ...erroresRango },
      },
    },
    "/estadisticas/aprobacion": {
      get: {
        summary: "Consultar la tasa de aprobación",
        description: "Solo administrador. El rango de decidida_en se interpreta con la zona horaria America/Bogota. Aprobadas incluye reservas canceladas que conservaron su decisión.",
        parameters: rangoParametros,
        responses: {
          200: { description: "Tasa y conteos, o porcentaje null con mensaje Sin datos." },
          ...erroresRango,
        },
      },
    },
    "/estadisticas/top": {
      get: {
        summary: "Consultar las cinco personas y aulas con más reservas",
        description: "Solo administrador. Cuenta reservas aprobadas por fecha de uso.",
        parameters: rangoParametros,
        responses: { 200: { description: "Listas ordenadas de personas y aulas con sus cantidades." }, ...erroresRango },
      },
    },
    "/estadisticas/exportar.csv": {
      get: {
        summary: "Exportar las estadísticas a CSV",
        description: "Solo administrador. Las mismas secciones de la pantalla y el detalle de las reservas del rango en todos los estados, separado por punto y coma. Los valores que podrían interpretarse como fórmulas se neutralizan.",
        parameters: rangoParametros,
        responses: {
          200: { description: "Archivo CSV.", content: { "text/csv": { schema: { type: "string" } } } },
          ...erroresRango,
        },
      },
    },
    "/estadisticas/exportar.xlsx": {
      get: {
        summary: "Exportar las estadísticas a Excel",
        description: "Solo administrador. Los mismos datos del CSV, con formato y en tres hojas: Estadísticas (con gráficos), Reservas y Datos.",
        parameters: rangoParametros,
        responses: {
          200: {
            description: "Libro de Excel.",
            content: { "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": { schema: { type: "string", format: "binary" } } },
          },
          ...erroresRango,
        },
      },
    },
    "/docs": {
      get: {
        summary: "Abrir la interfaz Swagger UI",
        description: "Interfaz interactiva para explorar esta API.",
        responses: { 200: { description: "Página HTML de Swagger UI." } },
      },
    },
    "/docs/openapi.json": {
      get: {
        summary: "Obtener esta especificación OpenAPI",
        description: "Devuelve públicamente el documento OpenAPI usado por Swagger UI.",
        responses: { 200: { description: "Documento OpenAPI en formato JSON." } },
      },
    },
  },
};

rutas.get("/openapi.json", (req, res) => res.json(documento));
// Versión exacta y con su huella: si el archivo del CDN cambia, el navegador no lo ejecuta. Al subirla, cambian las dos huellas.
rutas.get("/", (req, res) => res.type("html").send(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>ReservaFESC API</title><link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.36.0/swagger-ui.css" integrity="sha384-z/AtSaOHGn5MJ5auAHXUypohywlIWLBZo1jeGmhdpVIbCnFhxAH92cwdV41oyINc" crossorigin="anonymous"></head><body><div id="swagger-ui"></div><script src="https://unpkg.com/swagger-ui-dist@5.36.0/swagger-ui-bundle.js" integrity="sha384-fUpRgC19yPykTqzdrUbdAg8NTiu16NEKf9U12J+IJWCg8/1mEI8f2+PEIz60Wyd+" crossorigin="anonymous"></script><script>SwaggerUIBundle({url:"/api/docs/openapi.json",dom_id:"#swagger-ui"});</script></body></html>`));

export default rutas;
