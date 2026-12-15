import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// /api requests go to the Node.js server (server/dev.js) while developing.
const api = { '/api': { target: `http://localhost:${process.env.API_PORT || 4320}`, changeOrigin: false } }

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5320, strictPort: true, proxy: api },
  preview: { port: 5320, strictPort: true, proxy: api },
})
