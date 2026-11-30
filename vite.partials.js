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
