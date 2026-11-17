import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
      '@components': path.resolve(__dirname, './components'),
      '@data': path.resolve(__dirname, './data'),
      '@styles': path.resolve(__dirname, './styles'),
      '@lab': path.resolve(__dirname, './lab'),
    },
  },
});
