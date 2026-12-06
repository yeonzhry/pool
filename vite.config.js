import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// In `npm run dev`, serve the Loop page's lamp maker (api/loop.js) at /api/loop, with the
// key from .env (CF_ACCOUNT_ID, CF_API_TOKEN…, never prefixed VITE_, so it never reaches the browser).
// When deployed on Vercel, api/loop.js runs as a serverless function instead.
function loopApi() {
  return {
    name: 'loop-api',
    configureServer(server) {
      Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''));
      server.middlewares.use('/api/loop', async (req, res) => {
        const { default: handler } = await server.ssrLoadModule('/api/loop.js');
        handler(req, res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), loopApi()],
});
