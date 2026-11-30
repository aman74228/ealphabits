import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { includePartials, stagingGuard } from './vite.partials.js';

// Static multi-page build for Netlify / Cloudflare Pages. base './' = relative URLs, so the
// site works from any sub-path. Fonts and images live in /public and are copied as-is.
export default defineConfig({
  base: './',
  plugins: [includePartials(), stagingGuard()],
  server: { host: true, port: 5173 },
  build: {
    outDir: 'dist',
    target: 'es2020',
    cssCodeSplit: false,
    // Multi-page build: every page shares src/styles + src/js (SPEC_SHARED §1).
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        enterpriseAi: resolve('enterprise-ai-automation.html'),
        // iotServices: resolve('iot-services.html'),   // next
        // cameraAi: resolve('camera-ai.html'),         // after IoT
      },
    },
    assetsInlineLimit: 0,
  },
});
