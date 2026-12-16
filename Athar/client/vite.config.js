/* global process */
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Development only: where the Vite proxy forwards /api and /uploads.
// Override with VITE_DEV_API_TARGET if your backend runs elsewhere.
const target = process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:5000';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/uploads': { target, changeOrigin: true },
      '/api': { target, changeOrigin: true },
    },
  },
});
