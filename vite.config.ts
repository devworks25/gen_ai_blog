import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

export default defineConfig(({ mode }) => {
  // Vite doesn't load .env for this file by itself, so we ask for it.
  const environment = loadEnv(mode, process.cwd());
  const apiBaseUrl = environment.VITE_API_BASE_URL;
  // The MCP project with the chat's AI agents.
  const agentsUrl = 'http://127.0.0.1:8100';

  // Okta sends the browser to this address, which must open our React page.
  // The page then requests the same address as JSON, and that goes to FastAPI.
  const callbackProxy: ProxyOptions = {
    target: apiBaseUrl,
    bypass: (request) =>
      request.headers.accept?.includes('text/html') ? '/index.html' : undefined,
  };

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // Okta only knows port 5173. Without this, Vite would quietly move to another port.
      strictPort: true,
      // Signing in uses a cookie that belongs to this address, so these requests go through
      // the React dev server. All other requests go to FastAPI directly.
      proxy: {
        '/agents': agentsUrl,
        '/auth/user/login': apiBaseUrl,
        '/auth/user/signup': apiBaseUrl,
        '/auth/user/callback': callbackProxy,
        '/auth/agent/login': apiBaseUrl,
        '/auth/agent/callback': callbackProxy,
        '/auth/admin/login': apiBaseUrl,
        '/auth/admin/callback': callbackProxy,
      },
    },
  };
});
