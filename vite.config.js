import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/ for more info about configuration options
export default ({ mode }) => {
  const env = loadEnv(mode, '.', '');

  return defineConfig({
    plugins: [react()],
    server: {
      port: 3001,
      proxy: {
        '/api': {
          // Fall back directly to the CTD server if the env variable isn't read
          target: env.VITE_TARGET || 'https://ctd-learns-node-l42tx.ondigitalocean.app',
          secure: false,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('proxyRes', (proxyRes) => {
              const cookies = proxyRes.headers['set-cookie'];

              if (!cookies) {
                return;
              }

              // Check if cookies is an array; if it's a string, wrap it in an array
              const cookieArray = Array.isArray(cookies) ? cookies : [cookies];
              
              proxyRes.headers['set-cookie'] = cookieArray.map((cookie) =>
                cookie
                  .replace(/; *Secure/gi, '')
                  .replace(/; *SameSite=None/gi, '')
                  .replace(/; *Domain=[^;]+/gi, '')
              );
            }); // Properly closed proxyRes listener
          },
        },
      },
    },
    preview: {
      port: 3001,
      host: '0.0.0.0',
    },
  });
};