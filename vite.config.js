import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import si from 'systeminformation';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'system-stats-server',
      configureServer(server) {
        server.middlewares.use('/api/system-stats', async (req, res, next) => {
          try {
            const [cpu, mem] = await Promise.all([
              si.currentLoad(),
              si.mem()
            ]);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              cpu: cpu.currentLoad,
              memory: {
                total: mem.total,
                used: mem.active,
                free: mem.available
              }
            }));
          } catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Failed to fetch system stats' }));
          }
        });
      }
    }
  ],
  server: {
    proxy: {
      '/v1': {
        target: 'http://127.0.0.1:8212',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
