// Generates AVIF + WebP siblings for every raster in /public/images.
// Run: npm run images. Originals are kept as <picture> fallbacks.
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';

const ROOT = 'public/images';
const MAX_W = { clients: 320, certs: 480, blog: 1000, default: 1400 };
const RASTER = new Set(['.png', '.jpg', '.jpeg', '.webp']);

async function walk(dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

for (const file of await walk(ROOT)) {
  const ext = extname(file).toLowerCase();
  if (!RASTER.has(ext) || /\.(min)\./.test(file)) continue;
  const base = file.slice(0, -ext.length);
  const group = file.split('/')[2];
  const width = MAX_W[group] ?? MAX_W.default;
  const img = sharp(file).resize({ width, withoutEnlargement: true });
  if (ext !== '.webp') await img.clone().webp({ quality: 78 }).toFile(`${base}.webp`);
  else await img.clone().webp({ quality: 78 }).toFile(`${base}.min.webp`);
  await img.clone().avif({ quality: 55 }).toFile(`${base}.avif`);
  console.log('✓', file);
}
