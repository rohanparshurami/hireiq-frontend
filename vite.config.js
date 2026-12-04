import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth':   'http://localhost:3000',
      '/jobs':   'http://localhost:3000',
      '/resume': 'http://localhost:3000',
      '/search': 'http://localhost:3000',
      '/agent':  'http://localhost:3000',
    },
  },
})
