import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

export default defineConfig(({ command, mode }) => {
  // Vite doesn't load .env for this file by itself, so we ask for it.
  // The empty text means all settings, not only the ones that start with VITE_.
  const environment = loadEnv(mode, process.cwd(), '');
  function readSetting(name: string): string {
    const value = environment[name];
    if (!value) {
      throw new Error(`${name} is missing in .env. See .env.example.`);
    }
    return value;
  }

  const apiBaseUrl = readSetting('VITE_API_BASE_URL');
  if (command === 'build') {
    return { plugins: [react()] };
  }
  // The MCP project with the chat's AI agents.
  const agentsUrl = readSetting('AGENTS_URL');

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
      port: Number(readSetting('WEBSITE_PORT')),
      // Okta only knows this port. Without this, Vite would quietly move to another port.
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
