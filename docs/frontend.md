# Frontend de ReservaFESC

Cliente en `client/`: React 19, Vite y React Router 7, sin más librerías. Los estilos son CSS propio.

Este documento da por fusionados los PR de HU-23 (mensajes de error, #101) y HU-22 (celular y accesibilidad, #102).

## Carpetas

```
client/
├── index.html          Página única
├── vite.config.js      Proxy de /api y /auth hacia el servidor
├── public/             favicon
├── pruebas/            Pruebas con node --test
└── src/
    ├── main.jsx        Arranque: router y proveedor de sesión
    ├── App.jsx         Rutas
    ├── paginas/        Una pantalla por archivo
    ├── Diseno.jsx      Encabezado, menú y pie
    ├── Protegida.jsx   Guardia de sesión y rol
    ├── api.js          Único punto que habla con el servidor
    ├── permisos.js     Menú y rol que abre cada pantalla
    └── estilos.css     Todos los estilos, por secciones numeradas
```

## Pantallas y rutas

| Ruta | Pantalla | Quién la abre |
|---|---|---|
| `/ingresar` | Iniciar sesión | Cualquiera sin sesión (con sesión va a `/`) |
| `/` | Aulas, con filtros | Estudiante, docente, administrador |
| `/reservar` | Solicitar una reserva, con las franjas libres del aula | Estudiante, docente, administrador |
| `/mis-reservas` | Mis reservas y cancelar | Estudiante, docente, administrador |
| `/estadisticas` | Estadísticas (CSV solo administrador) | Docente, administrador |
| `/admin/reservas` | Aprobar o rechazar | Administrador |
| `/admin/historial` | Reservas por estado y sus cambios | Administrador |
| `/admin/aulas` | Crear, editar y desactivar aulas | Administrador |
| `/admin/bloqueos` | Bloquear un aula por mantenimiento | Administrador |
| `/usuarios` | Cambiar roles | Administrador |
| `*` | Página no encontrada | Cualquiera |

Sin sesión, una ruta protegida redirige a `/ingresar`. Con un rol sin permiso muestra «No tiene permiso». Esto solo orienta al usuario: el servidor repite la comprobación en cada petición.

## Componentes principales

| Componente | Qué hace | Recibe |
|---|---|---|
| `ProveedorSesion` | Pregunta `GET /api/yo` antes de mostrar pantallas; ofrece reintentar si falla | `children` |
| `Diseno` | Encabezado, menú según el rol, cerrar sesión y pie | Sesión; la pantalla entra por `<Outlet />` |
| `Protegida` | Deja pasar o redirige | Sesión y la ruta actual |
| `MensajeError` | Único mensaje de error (`role="alert"`) | El texto como `children`; vacío no muestra nada |
| `FranjasLibres` | Las siete franjas de un aula en una fecha; solo deja escoger las libres | `aulaId` y `fecha` |

Las páginas no reciben props: piden sus datos a la API.

## Manejo del estado

- **Sesión:** contexto de React. `useSesion()` entrega `{ usuario, salir, recargar }`; sin sesión, `usuario` es `null`.
- **Datos del servidor:** `useApi(ruta)` entrega `{ datos, error, cargando, recargar }` y cancela la petición al salir de la pantalla. `recargar()` vuelve a pedirlos, por ejemplo si otra persona cambió la reserva.
- **Formularios, filtros y avisos:** `useState` en cada página. No hay store global.

## Consumo de la API, carga y errores

Todo pasa por `src/api.js`: `useApi` para leer al abrir una pantalla y `pedirApi(ruta, { method, cuerpo })` para enviar. La cookie de sesión viaja sola porque `/api` es la misma dirección que la página.

- **Carga:** mensaje «Cargando...» y botones desactivados mientras se guarda.
- **Error del servidor:** se muestra el texto del campo `error` de la respuesta.
- **Sin conexión:** «No se pudo conectar con el servidor. Revise su conexión e intente de nuevo.»
- **Sesión vencida (401):** se vuelve a `/ingresar` con un aviso.

## Guía de estilos

| Variable | Valor | Uso |
|---|---|---|
| `--color-primario` | `#e30513` | Marca, botones y foco |
| `--color-fondo` | `#f5f5f4` | Fondo de página |
| `--color-texto` | `#3c3c3b` | Texto |
| `--color-borde` | `#e5e5e3` | Líneas y tarjetas |
| `--espacio` | `1rem` | Separación base |

Fuente: Inter, con Helvetica Neue y Arial de respaldo. Clases comunes: `.tarjeta`, `.boton`, `.formulario`, `.error`, `.acciones`. Las aulas se acomodan con Grid y el diseño amplía columnas desde 768 px.

## Accesibilidad y compatibilidad

| Qué se revisó | Cómo | Resultado |
|---|---|---|
| Sin desplazamiento lateral a 390, 768 y 1280 px | Navegador Chromium, todas las rutas como administrador | Correcto |
| Campos con etiqueta | Comprobación en el navegador sobre todas las rutas | Sin campos sin etiqueta |
| Contraste, etiquetas y nombres accesibles | axe-core (WCAG 2.2 A y AA) en todas las rutas con los tres roles, a 390 px (estudiante) y 1280 px | Dos botones tenían un nombre distinto de su texto y el gráfico de ocupación no se podía desplazar con el teclado a 390 px; corregidos. Sin otros errores |
| Foco visible | Tecla Tab | Contorno rojo de 2 px |
| Botones y enlaces del menú | CSS | Alto mínimo de 44 px |

El gráfico de estadísticas se oculta a los lectores de pantalla porque la tabla de abajo tiene los mismos datos.

**Pendiente:** revisión en Firefox (RNF-07) y recorrido completo con teclado.

## Cómo ejecutar el cliente

Necesita Node.js 20.19 o superior y el servidor corriendo con su `server/.env` (ver `docs/backend.md`).

```
cd server
npm install
npm run dev
```

En otra terminal, el cliente en http://localhost:5173:

```
cd client
npm install
npm run dev
```

Comprobaciones: `npm test`, `npm run lint` y `npm run build`.
