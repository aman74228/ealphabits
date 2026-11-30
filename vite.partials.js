// Tiny build-time include: <!-- @include contact p=bk source=modal variant=modal -->
// Injects src/partials/<name>.html with {{key}} placeholders replaced, so every page
// (homepage now, service pages later) gets the same static, crawlable markup.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function includePartials() {
  return {
    name: 'include-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<!--\s*@include\s+([\w-]+)((?:\s+[\w-]+=[^\s>]+)*)\s*-->/g, (_, name, args) => {
          const vars = Object.fromEntries([...args.matchAll(/([\w-]+)=([^\s>]+)/g)].map((m) => [m[1], m[2]]));
          const src = readFileSync(resolve('src/partials', `${name}.html`), 'utf8');
          return src.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
        });
      },
    },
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
