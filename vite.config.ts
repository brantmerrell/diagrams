import { defineConfig, loadEnv, Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Plugin to block serving .d2 files and let React Router handle them
const blockRawD2Plugin = (): Plugin => ({
  name: 'block-d2-files',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url?.startsWith('/api')) {
        return next()
      }
      // .md too: otherwise vite serves wiki/foo.md as raw text instead of the viewer
      if (req.url?.match(/\.(d2|md)(\?|$)/)) {
        req.url = '/index.html'
      }
      next()
    })
  }
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Picks up .env.local, where scripts/dev.sh writes the backend's
  // ephemeral port (falls back to :3002 for non-coordinated runs).
  const env = loadEnv(mode, process.cwd())
  const backendTarget = `http://localhost:${env.VITE_BACKEND_PORT || '3002'}`

  return {
    plugins: [blockRawD2Plugin(), react()],
    server: {
      proxy: {
        '/api': {
          target: backendTarget,
          changeOrigin: true,
        },
        // Diagram SVGs are d2's compiled output, served from disk by the backend.
        // Any repo-relative .svg path qualifies (diagrams are no longer confined
        // to tech/), but vite's own module/asset routes must not be intercepted.
        // The navigator's pointers.yaml, polled from the backend.
        '^/pointers\\.yaml': {
          target: backendTarget,
          changeOrigin: true,
        },
        // The viewer appends ?t=<timestamp> to bust caches, so allow a query string.
        '^/(?!@|src/|node_modules/|assets/|vite\\.svg).*\\.svg(\\?.*)?$': {
          target: backendTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
