// Source originals live in /assets-src/images (not shipped).
// This writes optimised AVIF + WebP into /public/images (shipped). Run: npm run images
import sharp from 'sharp';
import { readdir, stat, mkdir, copyFile } from 'node:fs/promises';
import { join, extname, dirname, relative } from 'node:path';

const SRC = 'assets-src/images';
const OUT = 'public/images';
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

for (const file of await walk(SRC)) {
  const rel = relative(SRC, file);
  const ext = extname(file).toLowerCase();
  const target = join(OUT, rel);
  await mkdir(dirname(target), { recursive: true });
  if (!RASTER.has(ext)) { await copyFile(file, target); console.log('→', rel); continue; } // svg etc.
  const base = target.slice(0, -ext.length);
  const width = MAX_W[rel.split('/')[0]] ?? MAX_W.default;
  const img = sharp(file).resize({ width, withoutEnlargement: true });
  await img.clone().webp({ quality: 78 }).toFile(`${base}.webp`);
  await img.clone().avif({ quality: 55 }).toFile(`${base}.avif`);
  console.log('✓', rel);
}
