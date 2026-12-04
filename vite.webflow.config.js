import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Single IIFE bundle for Webflow custom code: dist/webflow/ealphabits.js.
// Pair with webflow/ealphabits.css (copied next to it by `npm run build:webflow`).
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist/webflow',
    emptyOutDir: false,
    target: 'es2020',
    lib: { entry: resolve('webflow/src/entry.js'), name: 'EAlphabits', formats: ['iife'], fileName: () => 'ealphabits.js' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
