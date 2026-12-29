import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Em desenvolvimento, /api vai para o backend local.
export default defineConfig({
  plugins: [react()],
  server: { port: 5175, strictPort: true, proxy: { '/api': 'http://localhost:8080' } },
})
