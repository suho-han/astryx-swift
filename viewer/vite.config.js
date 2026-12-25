import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const repoRoot = path.resolve(__dirname, '..');
const publicBase = process.env.VITE_PUBLIC_BASE?.trim() || '/';
export default defineConfig({
  base: publicBase,
  plugins: [react()],
  server: {
    fs: {
      allow: [repoRoot],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
