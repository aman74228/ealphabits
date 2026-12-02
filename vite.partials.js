// Tiny build-time include: <!-- @include contact p=bk source=modal variant=modal -->
// Injects src/partials/<name>.html with {{key}} placeholders replaced, so every page
// (homepage now, service pages later) gets the same static, crawlable markup.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Lucide icon (single icon set, SPEC_SHARED §2): <!-- @icon file-text --> → inline SVG, stroke 1.5.
function lucide(name) {
  const svg = readFileSync(resolve('node_modules/lucide-static/icons', `${name}.svg`), 'utf8');
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg[^>]*>/, `<svg class="icon icon--${name}" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">`)
    .replace(/\s*\n\s*/g, '')
    .trim();
}

function expand(html, depth = 0) {
  if (depth > 5) throw new Error('include depth > 5');
  let out = html.replace(/<!--\s*@include\s+([\w-]+)((?:\s+[\w-]+=[^\s>]+)*)\s*-->/g, (_, name, args) => {
    const vars = Object.fromEntries([...args.matchAll(/([\w-]+)=([^\s>]+)/g)].map((m) => [m[1], m[2]]));
    let src = readFileSync(resolve('src/partials', `${name}.html`), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
    if (vars.current) src = src.replace(`data-nav="${vars.current}"`, `data-nav="${vars.current}" aria-current="page"`);
    return expand(src, depth + 1);
  });
  out = out.replace(/<!--\s*@icon\s+([\w-]+)\s*-->/g, (_, name) => lucide(name));
  // Stock image focal points from src/stock-manifest.json → style="--focal: X Y" (no CSS edits to re-crop)
  const manifest = JSON.parse(readFileSync(resolve('src/stock-manifest.json'), 'utf8'));
  out = out.replace(/data-stock="([\w-]+)"/g, (m, name) => (manifest[name]?.position ? `${m} style="--focal: ${manifest[name].position}"` : m));
  return out;
}

export function includePartials() {
  return {
    name: 'include-partials',
    transformIndexHtml: { order: 'pre', handler: (html) => expand(html) },
  };
}

// Staging guard. STAGING=true (default): every page gets <meta name="robots" content="noindex, nofollow">
// and robots.txt disallows everything. Production builds run with STAGING=false.
export const isStaging = () => (process.env.STAGING ?? 'true').toLowerCase() !== 'false';

export function stagingGuard() {
  const staging = isStaging();
  const robots = staging
    ? 'User-agent: *\nDisallow: /\n'
    : 'User-agent: *\nAllow: /\n\n# TODO(client): add the production sitemap URL\n# Sitemap: https://www.example.com/sitemap.xml\n';
  return {
    name: 'staging-guard',
    transformIndexHtml(html) {
      if (!staging) return html;
      return html.replace(/<meta name="viewport"[^>]*>/, (m) => `${m}\n  <meta name="robots" content="noindex, nofollow" /> <!-- STAGING=true -->`);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
    configureServer(server) {
      server.middlewares.use('/robots.txt', (_, res) => { res.setHeader('Content-Type', 'text/plain'); res.end(robots); });
    },
  };
}
