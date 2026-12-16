import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {alias: {'@': path.resolve(__dirname, './src')}},
  build: {
    // Frame sequence and loop video live in public/ and are served as-is.
    target: 'es2020',
    rollupOptions: {input: {main: 'index.html', work: 'work.html'}},
  },
});
