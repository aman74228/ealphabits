import { defineConfig } from 'vite';
import { includePartials, stagingGuard } from './vite.partials.js';

// Static build for Netlify / Cloudflare Pages. base './' = relative URLs, so the
// site works from any sub-path. Fonts and images live in /public and are copied as-is.
export default defineConfig({
  base: './',
  plugins: [includePartials(), stagingGuard()],
  server: { host: true, port: 5173 },
  build: {
    outDir: 'dist',
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
  },
});
