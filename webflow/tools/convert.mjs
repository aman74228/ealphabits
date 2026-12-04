// Converts the built homepage (dist/index.html + compiled CSS) into Webflow-ready pieces:
//   webflow/build/<nn>-<section>.json  { html, css }  → fed to the WHTML builder, one per section
//   webflow/ealphabits.css             → everything Webflow classes can't express (hosted on Netlify)
//   webflow/build/report.json          → class chains, unresolved bits, stats
//
// Styling model
//  • Source CSS is mobile-first; Webflow is desktop-first with tiers D(≥992) T(768–991) L(480–767) P(<480).
//    For every class chain used in the HTML we compute the TRUE cascaded value per tier and emit only what's
//    needed so Webflow's generated CSS (combo > base, narrower tier > wider) reproduces it.
//  • Into Webflow: rules whose selector is classes only (`.a`, `.a.b`, optional :hover) in a media context that
//    maps cleanly onto whole tiers. Everything else goes to ealphabits.css unchanged.
//  • Static tokens (colours, radii, spacing) stay as var(--x) bound to Webflow variables with the same cssName;
//    responsive / non-variable tokens are resolved to literals per tier.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import postcss from 'postcss';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const OUT = 'webflow/build';
// classes that clash with existing site styles get an ea- prefix (HTML + every selector)
const RENAME = { 'faq-item': 'ea-faq-item' };
const renameSel = (sel) => sel.replace(/\.([A-Za-z_][\w-]*)/g, (m, c) => (RENAME[c] ? '.' + RENAME[c] : m));
mkdirSync(OUT, { recursive: true });
const cssFile = readdirSync('dist/assets').find((f) => /^style-.*\.css$/.test(f));
const root = postcss.parse(readFileSync(`dist/assets/${cssFile}`, 'utf8'));
root.walkRules((r) => { r.selector = renameSel(r.selector); });
const assetMap = JSON.parse(readFileSync('webflow/tools/asset-map.json', 'utf8'));

/* ---------------- tokens ------------------------------------------------------------- */
const TIERS = ['D', 'T', 'L', 'P'];
const tokens = { D: {}, T: {}, L: {}, P: {} };
const VAR_TOKENS = new Set(); // become Webflow variables (static across tiers)
const mediaTiers = (m) => {
  const q = (m || '').replace(/\s+/g, '');
  const map = {
    '': TIERS, '(min-width:768px)': ['D', 'T'], '(min-width:992px)': ['D'], '(max-width:767px)': ['L', 'P'],
    '(max-width:991px)': ['T', 'L', 'P'], '(max-width:479px)': ['P'], '(min-width:480px)': ['D', 'T', 'L'],
    '(min-width:768px)and(max-width:991px)': ['T'], '(hover:hover)': TIERS,
  };
  return map[q] ?? null;
};
const mediaOf = (node) => { const ms = []; for (let p = node.parent; p && p.type !== 'root'; p = p.parent) { if (p.type === 'atrule' && p.name === 'media') ms.push(p.params); else if (p.type === 'atrule') return { other: true }; } return { ms }; };
root.walkRules((r) => {
  if (r.selector.trim() !== ':root') return;
  const { ms, other } = mediaOf(r); if (other || ms.length > 1) return;
  const tiers = mediaTiers(ms[0] || ''); if (!tiers) return;
  r.walkDecls(/^--/, (d) => tiers.forEach((t) => { tokens[t][d.prop] = d.value; }));
});
for (const k of Object.keys(tokens.D)) {
  const v = tokens.D[k];
  const same = TIERS.every((t) => tokens[t][k] === v);
  if (same && (/^#[0-9a-f]{3,8}$/i.test(v) || /^rgba?\(/.test(v) || /^\d+px$/.test(v)) && /^--(bg|ink|text|ui|orange|border|whatsapp|on-dark|danger|radius|space)/.test(k)) VAR_TOKENS.add(k);
}
const resolveVars = (val, t, depth = 0) => val.replace(/var\((--[\w-]+)(?:,\s*([^()]*(?:\([^()]*\))*[^()]*))?\)/g, (m, name, fb) => {
  if (VAR_TOKENS.has(name)) return m;
  if (tokens[t][name] != null) return depth > 5 ? tokens[t][name] : resolveVars(tokens[t][name], t, depth + 1);
  return m; // runtime / scoped var: keep raw
});

/* ---------------- classify rules ------------------------------------------------------- */
const SIMPLE = /^((?:\.[A-Za-z_][\w-]*)+)(:hover)?$/;
const BAD_PROP = (p) => p.startsWith('-') || /^(text-wrap|container|content-visibility|scrollbar|overscroll|accent-color|text-underline-offset|text-decoration-thickness|scroll-margin|scroll-padding|field-sizing|interpolate-size|contain|isolation|will-change|backface-visibility|appearance|touch-action|user-select|hyphens|font-feature-settings|font-variant-numeric|text-rendering|inset)$/.test(p);
const simpleRules = []; // { classes:Set, hover, tiers, decls:[[p,v]], order }
const external = postcss.root();
let order = 0;
const htmlClasses = new Set(); // filled after DOM pass (needed to decide JS-only classes) → two-phase
const pending = [];
root.walk((node) => {
  if (node.type === 'atrule' && ['font-face', 'keyframes', 'property'].includes(node.name)) { pending.push({ ext: node.clone() }); return; }
  if (node.type !== 'rule') return;
  for (let q = node.parent; q && q.type !== 'root'; q = q.parent) if (q.type === 'atrule' && ['keyframes', 'font-face', 'property'].includes(q.name)) return;
  const { ms, other } = mediaOf(node);
  const extClone = () => { // clone keeping media wrappers
    let n = postcss.rule({ selector: node.selector }); node.each((d) => n.append(d.clone()));
    for (let p = node.parent; p && p.type !== 'root'; p = p.parent) if (p.type === 'atrule') { const a = postcss.atRule({ name: p.name, params: p.params }); a.append(n); n = a; }
    return n;
  };
  if (node.selector.trim() === ':root') { pending.push({ ext: extClone() }); return; }
  const tiers = other || ms.length > 1 ? null : mediaTiers(ms[0] || '');
  const sels = postcss.list.comma(node.selector).map((s) => s.trim());
  const o = order++;
  const decls = []; node.each((d) => { if (d.type === 'decl') decls.push(d); });
  const extSels = [];
  for (const s of sels) {
    const m = tiers && s.match(SIMPLE);
    if (!m) { extSels.push(s); continue; }
    const classes = m[1].slice(1).split('.');
    const keep = []; const rest = [];
    for (const d of decls) (d.important || BAD_PROP(d.prop) || d.prop.startsWith('--') ? rest : keep).push(d);
    pending.push({ simple: { classes, hover: !!m[2], tiers, decls: keep.map((d) => [d.prop, d.value]), order: o, sel: s, media: ms[0] || '' } });
    if (rest.length) pending.push({ extDecls: { sel: s, decls: rest, wrap: node } });
  }
  if (extSels.length) { const c = extClone(); let r = c; while (r.type !== 'rule') r = r.first; r.selector = extSels.join(','); pending.push({ ext: c }); }
});

/* ---------------- DOM pass (Playwright, JS disabled) ------------------------------------- */
const browser = await chromium.launch();
const ctx = await browser.newContext({ javaScriptEnabled: false });
const page = await ctx.newPage();
await page.goto('file://' + process.cwd() + '/dist/index.html');
const dom = await page.evaluate(([assetMap, rename]) => {
  const report = { missingImg: [], removed: [] };
  // images: <picture> → single <img> pointing at the Webflow CDN asset
  // candidates: largest first across img srcset/data-srcset, webp <source>s, src/data-src → first one uploaded
  const cands = (img, pic) => {
    const out = [];
    const add = (set) => set && set.split(',').map((s) => s.trim().split(/\s+/)).forEach(([u, d]) => out.push([u.replace(/^\//, ''), parseInt(d) || 1]));
    add(img.getAttribute('srcset')); add(img.getAttribute('data-srcset'));
    pic?.querySelectorAll('source').forEach((s) => { if (!/avif/.test(s.getAttribute('type') || '')) { add(s.getAttribute('srcset')); add(s.getAttribute('data-srcset')); } });
    out.sort((a, b) => b[1] - a[1]);
    for (const a of ['src', 'data-src']) if (img.getAttribute(a)) out.push([img.getAttribute(a).replace(/^\//, ''), 0]);
    return out.map((x) => x[0]).filter((u) => !/\.avif$/.test(u));
  };
  document.querySelectorAll('img').forEach((img) => {
    const pic = img.parentElement.tagName === 'PICTURE' ? img.parentElement : null;
    const list = cands(img, pic); const key = list.find((k) => assetMap[k]); const a = assetMap[key];
    if (!a) { report.missingImg.push(list[0]); return; }
    img.setAttribute('src', a.url); img.setAttribute('data-wf-asset', a.id);
    ['srcset', 'sizes', 'data-src', 'data-srcset'].forEach((x) => img.removeAttribute(x));
    // Webflow drops every <img> attribute except alt → per-image inline style rides on the parent for the script
    if (img.getAttribute('style')) { (pic || img.parentElement).setAttribute('data-ea-img-style', img.getAttribute('style')); img.removeAttribute('style'); }
    ['width', 'height', 'loading', 'decoding', 'fetchpriority'].forEach((x) => img.removeAttribute(x));
    if (pic) { // <picture> → <div class="… ea-pic"> wrapper (CSS `picture` selectors are rewritten to .ea-pic)
      const div = document.createElement('div');
      [...pic.attributes].forEach((at) => div.setAttribute(at.name, at.value));
      div.setAttribute('class', ((pic.getAttribute('class') || '') + ' ea-pic').trim());
      pic.querySelectorAll('source').forEach((s) => s.remove());
      div.appendChild(img); pic.replaceWith(div);
    }
  });
  // comments → collected (TODO(client) notes go to the guide)
  const todos = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT); const cs = [];
  while (w.nextNode()) cs.push(w.currentNode);
  cs.forEach((c) => { if (/TODO\(client\)/.test(c.data)) todos.push(c.data.trim()); c.remove(); });
  document.querySelectorAll('[class]').forEach((el) => { const l = el.getAttribute('class').split(/\s+/).map((c) => rename[c] || c); el.setAttribute('class', l.join(' ')); });
  const chains = new Set();
  document.body.querySelectorAll('[class]').forEach((el) => { const l = el.getAttribute('class').trim().split(/\s+/).filter(Boolean); if (l.length) chains.add(l.join(' ')); });
  const parts = [];
  const header = document.querySelector('body > header, [data-header]');
  if (header) parts.push(['header', header.outerHTML]);
  document.querySelectorAll('main > section').forEach((s) => parts.push([s.id || s.className.split(' ')[0], s.outerHTML]));
  const footer = document.querySelector('body > footer');
  if (footer) parts.push(['footer', footer.outerHTML]);
  document.querySelectorAll('body > dialog').forEach((d) => parts.push([d.id, d.outerHTML]));
  const extras = [...document.body.children].filter((e) => !['HEADER', 'MAIN', 'FOOTER', 'DIALOG', 'SCRIPT', 'NOSCRIPT'].includes(e.tagName) && !e.matches('[data-header]')).map((e) => e.outerHTML.slice(0, 200));
  return { parts, chains: [...chains], todos, report, extras, bodyClass: document.body.className, mainAttrs: [...document.querySelector('main').attributes].map((a) => [a.name, a.value]) };
}, [assetMap, RENAME]);
await browser.close();
dom.chains.forEach((c) => c.split(' ').forEach((x) => htmlClasses.add(x)));

/* ---------------- split simple rules: HTML classes → Webflow, JS-only classes → external --- */
const extDeclRoot = postcss.root();
for (const p of pending) {
  if (p.ext) { external.append(p.ext); continue; }
  if (p.extDecls) { const r = postcss.rule({ selector: p.extDecls.sel }); p.extDecls.decls.forEach((d) => r.append(d.clone())); let n = r; for (let q = p.extDecls.wrap.parent; q && q.type !== 'root'; q = q.parent) if (q.type === 'atrule') { const a = postcss.atRule({ name: q.name, params: q.params }); a.append(n); n = a; } external.append(n); continue; }
  const s = p.simple;
  const coverable = s.classes.every((c) => htmlClasses.has(c)) && [...dom.chains].some((ch) => { const set = new Set(ch.split(' ')); return s.classes.every((c) => set.has(c)); });
  if (!coverable) { // JS-state or unused: keep in external (unused ones are harmless; tree-shake unused)
    const used = s.classes.some((c) => htmlClasses.has(c));
    if (!used) continue;
    const r = postcss.rule({ selector: s.sel }); s.decls.forEach(([pp, v]) => r.append({ prop: pp, value: v }));
    external.append(s.media ? postcss.atRule({ name: 'media', params: s.media }).append(r) : r);
    continue;
  }
  simpleRules.push(s);
}

/* ---------------- per chain prefix: target cascade per tier → minimal Webflow emission ---- */
const spec = (r) => r.classes.length;
const INITIAL = { animation: 'none', 'background-size': 'auto', background: 'none', 'margin-inline': '0px', 'padding-inline': '0px', display: 'block', position: 'static', 'grid-template-columns': 'none', 'grid-template-rows': 'none', 'grid-column': 'auto', 'grid-row': 'auto', 'grid-area': 'auto', gap: '0px', 'row-gap': '0px', 'column-gap': '0px', 'flex-direction': 'row', 'flex-wrap': 'nowrap', 'justify-content': 'normal', 'align-items': 'normal', 'align-self': 'auto', order: '0', flex: '0 1 auto', width: 'auto', height: 'auto', 'max-width': 'none', 'min-width': '0px', 'max-height': 'none', 'min-height': '0px', margin: '0px', 'margin-top': '0px', 'margin-bottom': '0px', 'margin-left': '0px', 'margin-right': '0px', padding: '0px', 'padding-top': '0px', 'padding-bottom': '0px', 'padding-left': '0px', 'padding-right': '0px', top: 'auto', left: 'auto', right: 'auto', bottom: 'auto', transform: 'none', opacity: '1', 'text-align': 'start', 'border-radius': '0px', 'aspect-ratio': 'auto', 'overflow': 'visible', 'overflow-x': 'visible', 'overflow-y': 'visible', 'z-index': 'auto', 'background-color': 'transparent', 'box-shadow': 'none', border: '0px none', 'border-top': '0px none', 'border-bottom': '0px none', 'object-fit': 'fill', 'object-position': '50% 50%', 'pointer-events': 'auto', visibility: 'visible', 'white-space': 'normal' };
const target = (prefix, tier, hover) => { // true cascade for an element whose classes are exactly `prefix`
  const set = new Set(prefix); const out = {};
  simpleRules.filter((r) => r.tiers.includes(tier) && r.hover === hover && r.classes.every((c) => set.has(c)))
    .sort((a, b) => spec(a) - spec(b) || a.order - b.order)
    .forEach((r) => r.decls.forEach(([p, v]) => { out[p] = resolveVars(v, tier); }));
  return out;
};
const levels = new Map(); // key "a.b.c" → { prefix, D:{}, T:{}, L:{}, P:{}, hover:{} }
const chains = [...dom.chains].map((c) => c.split(' '));
for (const ch of chains) for (let k = 1; k <= ch.length; k++) { const key = ch.slice(0, k).join('.'); if (!levels.has(key)) levels.set(key, { prefix: ch.slice(0, k) }); }
const emitted = new Map(); // key → {D:{},T:{},L:{},P:{},H:{}}
const simulated = (key, tier, prop) => { // value Webflow's CSS gives at (level, tier)
  const parts = key.split('.');
  for (let k = parts.length; k >= 1; k--) {
    const e = emitted.get(parts.slice(0, k).join('.')); if (!e) continue;
    for (let i = TIERS.indexOf(tier); i >= 0; i--) if (e[TIERS[i]][prop] != null) return e[TIERS[i]][prop];
  }
  return undefined;
};
const sortedKeys = [...levels.keys()].sort((a, b) => a.split('.').length - b.split('.').length);
for (const key of sortedKeys) {
  const { prefix } = levels.get(key);
  const e = { D: {}, T: {}, L: {}, P: {}, H: {} }; emitted.set(key, e);
  const tg = Object.fromEntries(TIERS.map((t) => [t, target(prefix, t, false)]));
  const props = new Set(TIERS.flatMap((t) => Object.keys(tg[t])));
  // props this level is responsible for: any rule involving its last class contributes, or the parent sim differs
  for (const t of TIERS) for (const p of props) {
    const want = tg[t][p] ?? INITIAL[p] ?? 'unset';
    const have = simulated(key, t, p);
    if (have === want) continue;
    if (have === undefined && tg[t][p] == null) continue; // nothing set anywhere, browser default
    e[t][p] = want;
  }
  const h = target(prefix, 'D', true); const hParent = prefix.length > 1 ? target(prefix.slice(0, -1), 'D', true) : {};
  for (const [p, v] of Object.entries(h)) if (hParent[p] !== v) e.H[p] = v;
  // Webflow drops classes that carry no style → keep JS/CSS hook classes alive with a no-op declaration
  if (!['D', 'T', 'L', 'P', 'H'].some((t) => Object.keys(e[t]).length)) e.D['outline-offset'] = '0px';
}

/* ---------------- write per-section payloads ---------------------------------------------- */
const block = (sel, obj) => { const ds = Object.entries(obj).map(([p, v]) => `${p}:${v}`).join(';'); return ds ? `${sel}{${ds}}` : ''; };
const MQ = { T: '@media screen and (max-width: 991px)', L: '@media screen and (max-width: 767px)', P: '@media screen and (max-width: 479px)' };
const cssFor = (keys) => {
  const base = []; const h = []; const mq = { T: [], L: [], P: [] };
  for (const k of keys) { const e = emitted.get(k); if (!e) continue; const sel = '.' + k;
    base.push(block(sel, e.D)); h.push(block(sel + ':hover', e.H)); for (const t of ['T', 'L', 'P']) mq[t].push(block(sel, e[t])); }
  let css = [...base, ...h].filter(Boolean).join('\n');
  for (const t of ['T', 'L', 'P']) { const b = mq[t].filter(Boolean); if (b.length) css += `\n${MQ[t]}{\n${b.join('\n')}\n}`; }
  return css;
};
const done = new Set(); const manifest = [];
dom.parts.forEach(([name, html], i) => {
  const keys = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) { const l = m[1].trim().split(/\s+/); for (let k = 1; k <= l.length; k++) keys.add(l.slice(0, k).join('.')); }
  const own = [...keys].filter((k) => !done.has(k)); own.forEach((k) => done.add(k));
  const css = cssFor(own.sort((a, b) => a.split('.').length - b.split('.').length));
  const file = `${OUT}/${String(i).padStart(2, '0')}-${name}.json`;
  const min = html.replace(/>\s*\n\s*</g, '><').replace(/\n\s+/g, ' ').trim();
  const images = [...min.matchAll(/<img[^>]*data-wf-asset="([^"]+)"[^>]*>/g)].map((m) => ({ asset: m[1], alt: (m[0].match(/ alt="([^"]*)"/) || [, ''])[1] }));
  writeFileSync(file, JSON.stringify({ name, html: min, css, images }));
  manifest.push({ file, name, html: html.length, css: css.length, classes: own.length });
});

/* ---------------- external stylesheet -------------------------------------------------------- */
const head = `/* E-Alphabits — Webflow companion stylesheet (Home v3).\n   Holds what Webflow classes can't express: descendant/attribute/pseudo selectors, JS state classes,\n   keyframes, @font-face, tokens and non-tier media queries. Generated by webflow/tools/convert.mjs. */\n`;
const extCss = postcss.parse(head).append(external.nodes.map((n) => n.clone()));
extCss.walkRules((r) => { if (/\bpicture\b/.test(r.selector)) r.selector = r.selector.replace(/(^|[\s,>+~(])picture\b/g, '$1.ea-pic'); });
writeFileSync('webflow/ealphabits.css', extCss.toString().replace(/url\(\/fonts\//g, 'url(https://ealphabits-homepage.netlify.app/fonts/'));
writeFileSync(`${OUT}/report.json`, JSON.stringify({ manifest, varTokens: [...VAR_TOKENS].map((k) => [k, tokens.D[k]]), todos: dom.todos, missingImg: dom.report.missingImg, extras: dom.extras, bodyClass: dom.bodyClass, mainAttrs: dom.mainAttrs, chains: dom.chains.length, levels: levels.size, simpleRules: simpleRules.length }, null, 1));
console.table(manifest);
console.log('vars', VAR_TOKENS.size, 'levels', levels.size, 'simple', simpleRules.length, 'ext bytes', extCss.toString().length, 'missing img', dom.report.missingImg);
