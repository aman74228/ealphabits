// Rebuilds the homepage from the converter output only (Webflow class CSS + ealphabits.css + section HTML)
// and screenshots it next to the original build, per section, at 1440 and 375 → webflow/build/sim/
// usage: node webflow/tools/simulate.mjs [sectionName ...]
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const B = 'webflow/build';
const parts = readdirSync(B).filter((f) => /^\d\d-.*\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(join(B, f), 'utf8')));
const wfCss = parts.map((p) => p.css).join('\n');
const ext = readFileSync('webflow/ealphabits.css', 'utf8').replace(/https:\/\/ealphabits-homepage\.netlify\.app\/fonts\//g, '/fonts/');
const body = parts.map((p) => p.html);
const header = body[0]; const footerIdx = parts.findIndex((p) => p.name === 'footer');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>/* webflow class css */\n${wfCss}</style><style>${ext}</style></head><body class="home">
${header}<main id="main">${body.slice(1, footerIdx).join('\n')}</main>${body.slice(footerIdx).join('\n')}</body></html>`;
mkdirSync(`${B}/sim`, { recursive: true });
writeFileSync('dist/__wf-sim.html', html);

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = createServer((req, res) => {
  const p = join('dist', decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  try { const b = readFileSync(p); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); }
}).listen(5181);

const only = process.argv.slice(2);
const browser = await chromium.launch();
const out = []; let state = null;
for (const w of [1440, 375]) {
  for (const [label, url, js] of [['orig', 'http://localhost:5181/index.html', true], ['sim', 'http://localhost:5181/__wf-sim.html', false]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, javaScriptEnabled: js, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    // CDN images may be unreachable here: map them back to the local files
    await page.route('https://cdn.prod.website-files.com/**', async (route) => {
      const map = JSON.parse(readFileSync('webflow/tools/asset-map.json', 'utf8'));
      const hit = Object.entries(map).find(([, v]) => decodeURI(v.url) === decodeURI(route.request().url()));
      if (hit) route.fulfill({ body: readFileSync('public/' + hit[0]), contentType: types[extname(hit[0])] }); else route.abort();
    });
    await page.goto(url, { waitUntil: 'networkidle' });
    if (js) {
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); }); await page.waitForTimeout(800);
      // runtime state the Webflow script will reproduce: hidden panels + state classes, keyed by id
      state = await page.evaluate(() => [...document.querySelectorAll('[id]')].map((e) => ({ id: e.id, hidden: e.hidden, cls: e.getAttribute('class'), style: e.getAttribute('style') })));
    } else await page.evaluate((st) => {
      document.querySelectorAll('[loading="lazy"]').forEach((i) => i.removeAttribute('loading'));
      st.forEach((s) => { const e = document.getElementById(s.id); if (!e) return; e.hidden = s.hidden; if (s.cls) e.setAttribute('class', s.cls); if (s.style) e.setAttribute('style', s.style); });
      document.documentElement.classList.add('js');
    }, state);
    await page.waitForTimeout(400);
    const secs = await page.evaluate(() => [...document.querySelectorAll('body > header, main > section, body > footer')].map((s) => { const r = s.getBoundingClientRect(); return { id: s.id || s.tagName.toLowerCase(), h: Math.round(r.height), y: Math.round(r.top + scrollY) }; }));
    for (const s of secs) {
      if (only.length && !only.includes(s.id)) continue;
      out.push({ w, label, id: s.id, h: s.h });
      const el = await page.$(s.id === 'header' ? 'body > header' : s.id === 'footer' ? 'body > footer' : `#${s.id}`);
      if (el) await el.screenshot({ path: `${B}/sim/${s.id}-${w}-${label}.png` }).catch(() => {});
    }
    await ctx.close();
  }
}
await browser.close(); srv.close();
const rows = {}; out.forEach((o) => { const k = `${o.id}@${o.w}`; rows[k] = rows[k] || { section: o.id, w: o.w }; rows[k][o.label] = o.h; });
console.table(Object.values(rows).map((r) => ({ ...r, diff: (r.sim ?? 0) - (r.orig ?? 0) })));
