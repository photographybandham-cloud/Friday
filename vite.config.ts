import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: '127.0.0.1',
    allowedHosts: ['.ts.net'],
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    strictPort: true,
    allowedHosts: ['localhost', '127.0.0.1', '.ts.net'],
  },
})
