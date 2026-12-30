// Builds the app as one classic script, so the smoke test can run it in jsdom.
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.url': '"http://localhost:4620/app.js"',
    'import.meta.env.VITE_TENSORPASS_SITE_KEY': '"tpk_smokeSiteKey00000000000"' },
  build: {
    outDir: resolve(import.meta.dirname, 'out'),
    emptyOutDir: true,
    lib: { entry: resolve(import.meta.dirname, '../src/main.tsx'), formats: ['iife'], name: 'FinePrint', fileName: () => 'app.js' },
    rolldownOptions: { output: { inlineDynamicImports: true } },
  },
});
