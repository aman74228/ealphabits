// `npm run build:file` → dist-single/index.html with CSS + JS inlined, so the page
// opens by double-click (file://) without a server. Fonts are inlined as data URIs
// too (browsers restrict file:// font loads); images stay as files next to the HTML.
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { includePartials, stagingGuard } from './vite.partials.js';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

// One page per build (vite-plugin-singlefile needs a single entry); npm run build:file loops over pages.
const PAGE = process.env.PAGE || 'index.html';

const fontDataUri = (file) => `data:font/woff2;base64,${readFileSync(resolve('public/fonts', file)).toString('base64')}`;

// Runs once the build has finished writing (after vite-plugin-singlefile inlined the CSS):
// swap font URLs for data URIs, drop font preloads, and remove the now-unused fonts folder.
const inlineFontsInHtml = () => ({
  name: 'inline-fonts-in-html',
  apply: 'build',
  closeBundle() {
    const file = resolve('dist-single', PAGE);
    let html = readFileSync(file, 'utf8');
    html = html.replace(/url\(['"]?(?:\.\/|\/)?fonts\/([^'")]+\.woff2)['"]?\)/g, (_, f) => `url(${fontDataUri(f)})`);
    html = html.replace(/\s*<link rel="preload"[^>]*as="font"[^>]*>/g, '');
    writeFileSync(file, html);
    rmSync(resolve('dist-single/fonts'), { recursive: true, force: true });
    rmSync(resolve('dist-single/_headers'), { force: true });
  },
});

export default defineConfig({
  base: './',
  plugins: [includePartials(), stagingGuard(), viteSingleFile({ removeViteModuleLoader: true }), inlineFontsInHtml()],
  build: {
    outDir: 'dist-single',
    emptyOutDir: PAGE === 'index.html',
    rollupOptions: { input: resolve(PAGE) },
    target: 'es2020',
    copyPublicDir: true,
  },
});
