import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.VITE_API_URL ? null : 'http://localhost:3001'

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: apiTarget ? {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
        },
      } : {},
    },
    optimizeDeps: {
      include: ['react-icons/io5', 'react-icons/hi', 'recharts', 'framer-motion'],
    },
  }
})
