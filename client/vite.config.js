import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Las mismas cabeceras que pone Express (server/src/app.js).
    headers: { 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "frame-ancestors 'none'" },
    // Las llamadas a /api y /auth van al servidor de Express: así la cookie de sesión funciona en local.
    proxy: { '/api': 'http://localhost:3000', '/auth': 'http://localhost:3000' },
  },
})
