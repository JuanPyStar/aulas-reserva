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
    ├── BotonTema.jsx   Botón de modo oscuro
    ├── semanas.js      Semanas y rangos de fechas
    ├── novedades.js    Reservas sin ver: resaltar y apagar el punto
    ├── confirmar.js    Pregunta de confirmación
    ├── api.js          Único punto que habla con el servidor
    ├── permisos.js     Menú y rol que abre cada pantalla
    └── estilos.css     Todos los estilos, por secciones numeradas
```

## Pantallas y rutas

| Ruta | Pantalla | Quién la abre |
|---|---|---|
| `/ingresar` | Iniciar sesión | Cualquiera sin sesión (con sesión va a `/`) |
| `/` | Aulas, con filtros; si una no está disponible, el motivo | Estudiante, docente, administrador |
| `/reservar` | Solicitar una reserva en cuatro pasos; `?aula=id` la trae escogida | Estudiante, docente, administrador |
| `/mis-reservas` | Mis reservas por semana o fecha, y cancelar | Estudiante, docente, administrador |
| `/estadisticas` | Estadísticas por semana o entre dos fechas (Excel y CSV solo administrador) | Docente, administrador |
| `/admin/reservas` | Aprobar o rechazar, por semana o fecha | Administrador |
| `/admin/historial` | Reservas por estado y fecha, y sus cambios | Administrador |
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
| `BotonTema` | Cambia entre claro y oscuro y recuerda la elección | Nada |
| `FranjasLibres` | Las siete franjas de un aula en una fecha; solo deja escoger las libres | `aulaId`, `fecha`, `franja` y `alEscoger` |
| `FiltroFechas` | Semana anterior, actual o siguiente, y una fecha. En Estadísticas, `children` cambia la fecha por «Desde» y «Hasta» | `rango`, `alCambiar`, `conTodas` y `children` |
| `TarjetaReserva` | Una reserva en una lista, igual en las tres pantallas | `reserva`, `estado`, `nueva`, `abierta` y los botones como `children` |
| `Icono` | Símbolo junto a un texto; los lectores de pantalla no lo leen | `nombre` |

`confirmar(texto, accion)` abre un `<dialog>` del navegador y devuelve una promesa con `true` o `false`. El foco empieza en «Volver» y Escape cierra sin cambiar nada.

Las páginas no reciben props: piden sus datos a la API.

## Manejo del estado

- **Sesión:** contexto de React. `useSesion()` entrega `{ usuario, salir, recargar, novedades, marcarVistas }`; sin sesión, `usuario` es `null`.
- **Novedades:** `ProveedorSesion` pregunta cada minuto cuántas reservas hay sin ver, y el menú pone un punto en «Mis reservas» o «Reservas pendientes». Al abrir la pantalla se resaltan y el punto se apaga.
- **Semana:** va de lunes a domingo, con la hora de Colombia. Las listas abren en la semana actual; debajo salen las próximas semanas y, de las anteriores, las pendientes sin decidir o las que cambiaron. El filtro se aplica en el navegador.
- **Datos del servidor:** `useApi(ruta)` entrega `{ datos, error, cargando, recargar }` y cancela la petición al salir de la pantalla. `recargar()` vuelve a pedirlos, por ejemplo si otra persona cambió la reserva.
- **Formularios, filtros y avisos:** `useState` en cada página. No hay store global.

## Consumo de la API, carga y errores

Todo pasa por `src/api.js`: `useApi` para leer al abrir una pantalla y `pedirApi(ruta, { method, cuerpo })` para enviar. La cookie de sesión viaja sola porque `/api` es la misma dirección que la página.

- **Carga:** mensaje «Cargando...» y botones desactivados mientras se guarda.
- **Error del servidor:** se muestra el texto del campo `error` de la respuesta.
- **Sin conexión:** «No se pudo conectar con el servidor. Revise su conexión e intente de nuevo.»
- **Sesión vencida (401):** se vuelve a `/ingresar` con un aviso.

## Guía de estilos

El diseño está en Figma: [ReservaFESC - Mockups, página «Sistema de diseño»](https://www.figma.com/design/stP9HnCTuZKEHMFdwkTuF1/ReservaFESC---Mockups?node-id=95-83), con las mismas variables, los componentes y las pantallas en claro y oscuro. Si cambia un color, se cambia en los dos sitios.

| Variable | Claro | Oscuro | Uso |
|---|---|---|---|
| `--color-primario` | `#e30513` | igual | Marca, botón principal y barras |
| `--color-primario-fuerte` | `#b8040f` | igual | Botón principal con el puntero encima |
| `--color-acento` | `#c70411` | `#ff8a8f` | Página abierta en el menú y foco |
| `--color-fondo` | `#f5f5f4` | `#161616` | Fondo de página |
| `--color-superficie` | `#ffffff` | `#212121` | Tarjetas y encabezado |
| `--color-texto` | `#3c3c3b` | `#f2f2f0` | Texto |
| `--color-texto-suave` | `#626260` | `#b4b4b0` | Texto secundario |
| `--color-borde` | `#e5e5e3` | `#383837` | Líneas y tarjetas |
| `--color-campo` | `#858583` | `#8a8a87` | Borde de campos y botones |
| `--color-exito`, `--color-error`, `--color-aviso` | ver `estilos.css` | ver `estilos.css` | Alertas y estados; cada uno tiene su `-fondo` |
| `--espacio`, `--radio`, `--radio-tarjeta` | `1rem`, `8px`, `12px` | igual | Separación y esquinas |
| `--duracion` | `160ms` | igual | Todas las animaciones |

- **Ingreso:** panel rojo de la página «Diseño v2» de Figma. El formulario de correo y contraseña se cambió por el botón de Google (HU-01), y registro y recuperar contraseña no se hacen: la clave la maneja Google.
- **Botones:** `.boton` para la acción principal, `.secundario` para el resto, `.peligro` para cancelar, rechazar o quitar.
- **Alertas:** `<output className="exito">` y `MensajeError`. Llevan símbolo además del color.
- **Estados:** `.estado` más el nombre del estado (`aprobada`, `pendiente`, `rechazada`).
- **Modo oscuro:** cada color se declara con `light-dark()`. Al entrar se sigue el tema del equipo; el botón del encabezado lo cambia y guarda la elección en el navegador.
- **Animaciones:** solo si la persona no pidió menos movimiento en su equipo.

Fuente: Inter, incluida en el proyecto con el paquete `@fontsource-variable/inter` (licencia OFL); Helvetica Neue y Arial quedan de respaldo. El diseño amplía columnas desde 768 px.

### Estadísticas

Abre en la semana actual. La pantalla va de lo general al detalle: tres cifras, una tabla de aulas por franja, las reservas por día y las dos listas de cinco. En la tabla, cada casilla muestra el número de reservas y el rojo sube con él; el tono se compara con la casilla más usada del rango, no con el 100 %. La ocupación general se calcula en el cliente: reservas aprobadas entre aulas × 7 franjas × días.

## Accesibilidad y compatibilidad

| Qué se revisó | Cómo | Resultado |
|---|---|---|
| Sin desplazamiento lateral a 390, 768 y 1280 px | Navegador Chromium, todas las rutas como administrador | Correcto |
| Campos con etiqueta | Comprobación en el navegador sobre todas las rutas | Sin campos sin etiqueta |
| Contraste, etiquetas y nombres accesibles | axe-core (WCAG 2.2 A y AA) en todas las rutas con los tres roles, a 390 px (estudiante) y 1280 px | Dos botones tenían un nombre distinto de su texto y el gráfico de ocupación no se podía desplazar con el teclado a 390 px; corregidos. Sin otros errores |
| Contraste de los dos temas | Cálculo en el navegador a 390, 768 y 1280 px, como administrador (2026-12-31) | Todo el texto llega a 4,5:1 |
| Foco visible | Tecla Tab | Contorno rojo de 2 px |
| Botones y enlaces del menú | CSS | Alto mínimo de 44 px |

El gráfico de reservas por día se oculta a los lectores de pantalla porque la tabla desplegable de abajo tiene los mismos datos. La tabla de ocupación se desplaza con el teclado cuando no cabe.

Con el estilo nuevo se repitió axe-core (WCAG 2.0 y 2.1, A y AA) en todas las pantallas del menú y en el ingreso, con los tres roles, los dos temas, a 390 y 1280 px, en Chromium y Firefox (2027-01-02): sin errores ni desplazamiento lateral. El ingreso con Google se simuló, y en Firefox se usó la versión compilada (`npm run build`).

Con las tarjetas, el filtro de fechas y el formulario nuevos se repitió axe-core (mismas reglas) a 390, 768 y 1280 px en los dos temas, en Chromium, y a 390 y 1280 px en Firefox con la versión compilada (2027-01-02): sin errores ni desplazamiento lateral.

En esas mismas pantallas se recorrió todo con la tecla Tab, con los tres roles, en Chromium y Firefox (2027-01-02): se llega a todos los controles y el foco se ve.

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
