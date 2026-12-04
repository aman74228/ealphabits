// Splits a large converted part into smaller WHTML inserts: the shell (with the first panel) + extra panels.
// usage: node webflow/tools/split-part.mjs 07-result res-panel-iot res-panel-enterprise-ai
import { readFileSync, writeFileSync } from 'node:fs';
const [name, ...ids] = process.argv.slice(2);
const d = JSON.parse(readFileSync(`webflow/build/${name}.json`, 'utf8'));
let html = d.html.replace(/ data-wf-asset="[^"]*"/g, '');
// cut out a balanced <div ... id="X"> ... </div>
const cut = (src, id) => {
  const start = src.indexOf(`<div class="tabs__panel" role="tabpanel" id="${id}"`);
  let i = start, depth = 0; const re = /<(\/?)div\b[^>]*>/g; re.lastIndex = start; let m;
  while ((m = re.exec(src))) { depth += m[1] ? -1 : 1; if (!depth) { i = re.lastIndex; break; } }
  return [src.slice(0, start) + src.slice(i), src.slice(start, i)];
};
const pieces = [];
for (const id of ids) { const [rest, piece] = cut(html, id); html = rest; pieces.push({ id, html: piece }); }
const all = [{ id: 'shell', html }, ...pieces];
const classSets = all.map((p) => [...p.html.matchAll(/class="([^"]+)"/g)].map((m) => new Set(m[1].split(/\s+/))));
const out = all.map(() => []);
let mq = null; const lines = d.css.split('\n');
for (const line of lines) {
  if (line.startsWith('@media')) { mq = line; continue; }
  if (line === '}') { mq = null; continue; }
  if (!line.trim()) continue;
  const sel = line.slice(0, line.indexOf('{')).replace(/:hover$/, '');
  const cls = sel.split('.').filter(Boolean);
  let idx = classSets.findIndex((sets) => sets.some((s) => cls.every((c) => s.has(c))));
  if (idx < 0) idx = 0;
  out[idx].push([mq, line]);
}
const toCss = (rules) => { let s = ''; let cur = null; for (const [m, l] of rules) { if (m !== cur) { if (cur) s += '}\n'; if (m) s += m + '\n'; cur = m; } s += l + '\n'; } if (cur) s += '}\n'; return s.trim(); };
// keep base rules before media blocks
all.forEach((p, i) => { const r = out[i].filter(([m]) => !m).concat(out[i].filter(([m]) => m)); writeFileSync(`webflow/build/split/${name}-${i}-${p.id}.json`, JSON.stringify({ html: p.html, css: toCss(r), imgs: (p.html.match(/<img /g) || []).length })); console.log(i, p.id, p.html.length, toCss(r).length, (p.html.match(/<img /g) || []).length); });
