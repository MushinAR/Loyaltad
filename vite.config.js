import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Allows bare imports like: import { something } from '@/lib/...'
      '@': '/src',
    },
  },
  define: {
    // Some ethers.js internals need global
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['ethers'],
  },
})
