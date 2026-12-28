# Cliente de ReservaFESC

React, Vite y React Router. Necesita Node.js 20.19 o superior.

Primero, el servidor (necesita `server/.env`):

```
cd server
npm install
npm run dev
```

En otra terminal, el cliente (http://localhost:5173):

```
cd client
npm install
npm run dev
npm test
npm run lint
npm run build
```

- Las rutas se agregan en `src/App.jsx`, una pantalla por archivo en `src/paginas/`.
- Todas las llamadas al servidor pasan por `src/api.js` (`pedirApi` y `useApi`).
