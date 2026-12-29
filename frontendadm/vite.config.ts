import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A porta 5174 é a que está liberada no Keycloak.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true, proxy: { '/api': 'http://localhost:8080' } },
})
