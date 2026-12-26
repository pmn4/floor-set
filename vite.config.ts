import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The 3D clips stay on GitHub Pages (~300 MB). This app only ships the player and catalog.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
})
