import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { Connect } from 'vite'
import { getDroneNews } from './server/droneNews'

// Serve /api/drone-news locally (dev + preview); in production a Vercel/Netlify function does it.
const droneNews: Connect.NextHandleFunction = (req, res, next) => {
  if (!req.url?.startsWith('/api/drone-news')) return next()
  getDroneNews()
    .then((d) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(d)) })
    .catch((e) => { res.statusCode = 500; res.end(JSON.stringify({ items: [], error: String(e) })) })
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    { name: 'drone-news-api', configureServer: (s) => { s.middlewares.use(droneNews) }, configurePreviewServer: (s) => { s.middlewares.use(droneNews) } },
  ],
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['gsap', 'framer-motion', 'lenis'],
        },
      },
    },
  },
})
