// Lists every image the homepage uses and picks ONE file per image for Webflow
// (Webflow builds its own responsive variants): the largest WebP candidate, else the <img> src.
// Output: webflow/tools/images.json  [{ key, file, alt, w, h }]
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const html = readFileSync('index.html', 'utf8');
const out = new Map();
const largest = (srcset) => srcset.split(',').map((s) => s.trim().split(/\s+/)).map(([u, d]) => [u, parseInt(d) || 1]).sort((a, b) => b[1] - a[1])[0][0];

// <picture> blocks: prefer the webp <source>
for (const m of html.matchAll(/<picture[\s\S]*?<\/picture>/g)) {
  const blk = m[0];
  const webp = blk.match(/<source[^>]*type="image\/webp"[^>]*srcset="([^"]+)"/) || blk.match(/<source[^>]*srcset="([^"]+\.webp[^"]*)"/);
  const img = blk.match(/<img[^>]*>/)[0];
  const src = (webp ? largest(webp[1]) : (img.match(/\ssrc="([^"]+)"/) || [])[1]);
  const alt = (img.match(/\salt="([^"]*)"/) || [, ''])[1];
  if (src) out.set(src, { alt });
}
// plain <img> outside pictures
const noPic = html.replace(/<picture[\s\S]*?<\/picture>/g, '');
for (const m of noPic.matchAll(/<img[^>]*>/g)) {
  const tag = m[0];
  const srcset = tag.match(/\ssrcset="([^"]+)"/);
  const src = srcset ? largest(srcset[1]) : (tag.match(/\ssrc="([^"]+)"/) || [])[1];
  if (!src || src.startsWith('data:')) continue;
  out.set(src, { alt: (tag.match(/\salt="([^"]*)"/) || [, ''])[1] });
}
const list = [...out].map(([src, v]) => {
  const file = 'public' + (src.startsWith('/') ? src : '/' + src);
  const buf = readFileSync(file);
  return { src, file, alt: v.alt, bytes: statSync(file).size, md5: createHash('md5').update(buf).digest('hex'), name: src.split('/').pop() };
});
writeFileSync('webflow/tools/images.json', JSON.stringify(list, null, 1));
console.log(list.length, 'images,', Math.round(list.reduce((a, x) => a + x.bytes, 0) / 1024), 'KB');
