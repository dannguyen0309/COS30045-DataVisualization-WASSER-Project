import { defineConfig } from 'vite';
import brief from './api/brief.js';

export default defineConfig({
  // No dashboard environment files are needed after AI retirement.
  envDir: false,
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  plugins: [{ name: 'wasser-local-api', configureServer(server) {
    server.middlewares.use('/api/brief', (req, res) => { void brief(req, res); });
  } }],
});
