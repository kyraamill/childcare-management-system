import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API calls to the Java backend (childmanagement.ApiServer), so the front end
    // can call fetch("/api/...") without any CORS setup.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
