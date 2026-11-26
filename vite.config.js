import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React app lives in client/. During development Vite runs on 5173
// and forwards /api calls to Express on 4000. A production build lands in
// Source_Code/dist, which Express then serves on the same port as the API.
export default defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});
