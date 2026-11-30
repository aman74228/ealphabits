import { defineConfig } from 'vite';

// Static build for Netlify / Cloudflare Pages. base './' = relative URLs, so the
// site works from any sub-path. Fonts and images live in /public and are copied as-is.
export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  build: {
    outDir: 'dist',
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
  },
});
