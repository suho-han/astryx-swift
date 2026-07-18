import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const repoRoot = path.resolve(__dirname, '..');
const publicBase = process.env.VITE_PUBLIC_BASE?.trim() || '/';
const base = publicBase.endsWith('/') ? publicBase : `${publicBase}/`;

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    strictPort: true,
    fs: {
      allow: [repoRoot],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: path.join(__dirname, 'index.html'),
        fixture: path.join(__dirname, 'fixture.html'),
      },
    },
  },
});
