import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// With a site key in the environment, the build publishes the line TensorPass looks for to list the site in Explore.
function siteKeyLine(key: string | undefined): Plugin {
  return {
    name: 'tensorpass-site-line',
    generateBundle() {
      if (key) {
        this.emitFile({ type: 'asset', fileName: '.well-known/tensorpass-site.txt', source: `tensorpass-key=${key}\n` });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, import.meta.dirname), ...process.env };
  return {
    // GitHub Pages serves a project site under /<repository>/, so its build sets VITE_BASE=/fineprint/.
    base: env.VITE_BASE || '/',
    plugins: [react(), siteKeyLine(env.VITE_TENSORPASS_SITE_KEY)],
    server: { port: 4620 },
    build: {
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        input: { main: resolve(import.meta.dirname, 'index.html'), callback: resolve(import.meta.dirname, 'callback.html') },
      },
    },
  };
});
