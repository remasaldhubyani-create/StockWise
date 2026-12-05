import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// "/api" requests go to the PHP server.
// PHP runs in MAMP (Apache, port 8888)
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8888',
    },
  },
});
