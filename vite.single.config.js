// `npm run build:file` → dist-single/index.html with CSS + JS inlined, so the page
// opens by double-click (file://) without a server. Fonts are inlined as data URIs
// too (browsers restrict file:// font loads); images stay as files next to the HTML.
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const inlinePublicFonts = () => ({
  name: 'inline-public-fonts',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('.css')) return null;
    return code.replace(/url\(['"]?\/fonts\/([^'")]+)['"]?\)/g, (_, file) => {
      const b64 = readFileSync(resolve('public/fonts', file)).toString('base64');
      return `url(data:font/woff2;base64,${b64})`;
    });
  },
  transformIndexHtml(html) {
    // Font preloads are pointless once fonts are inlined.
    return html.replace(/\s*<link rel="preload"[^>]+as="font"[^>]*>/g, '');
  },
});

export default defineConfig({
  base: './',
  plugins: [inlinePublicFonts(), viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    outDir: 'dist-single',
    emptyOutDir: true,
    target: 'es2020',
    copyPublicDir: true,
  },
});
