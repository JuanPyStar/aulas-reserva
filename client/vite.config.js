import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Las llamadas a /api van al servidor de Express: así la cookie de sesión funciona en local.
    proxy: { '/api': 'http://localhost:3000' },
  },
})
