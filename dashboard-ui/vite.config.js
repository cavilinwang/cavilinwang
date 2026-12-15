import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' so the built files work from any path the Python server mounts them on.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false, assetsInlineLimit: 0, chunkSizeWarningLimit: 600 },
})
