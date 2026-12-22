import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        villains: resolve(import.meta.dirname, 'villains.html'),
        surgery: resolve(import.meta.dirname, 'surgery.html'),
        crime: resolve(import.meta.dirname, 'crime.html'),
        feedback: resolve(import.meta.dirname, 'form.html'),
        tasks: resolve(import.meta.dirname, 'tasks.html'),
      },
    },
  },
})
