// Stock pipeline: assets-src/stock/<name>.jpg → public/images/stock/<name>-<w>.{avif,webp}
// One shared grade so mixed sources feel like one shoot: ~15% desaturation, gentle contrast,
// cool shadows, warm (orange) highlights. Run: npm run images (also runs the product images).
import sharp from 'sharp';
import { readFile, mkdir, access } from 'node:fs/promises';

const manifest = JSON.parse(await readFile('src/stock-manifest.json', 'utf8'));
await mkdir('public/images/stock', { recursive: true });

async function grade(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    let r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // desaturate 15%
    r = l + (r - l) * 0.85; g = l + (g - l) * 0.85; b = l + (b - l) * 0.85;
    // gentle S-curve contrast
    const s = (x) => x + 0.12 * (x - 0.5) * (1 - Math.abs(2 * x - 1));
    r = s(r); g = s(g); b = s(b);
    // split tone: warm highlights (toward #E8622A), cool shadows
    const hi = Math.max(0, (l - 0.55) / 0.45), sh = Math.max(0, (0.45 - l) / 0.45);
    r += 0.06 * hi - 0.015 * sh; g += 0.02 * hi; b -= 0.04 * hi - 0.03 * sh;
    data[i] = Math.max(0, Math.min(255, r * 255)); data[i + 1] = Math.max(0, Math.min(255, g * 255)); data[i + 2] = Math.max(0, Math.min(255, b * 255));
  }
  return sharp(data, { raw: info });
}

for (const [name, cfg] of Object.entries(manifest)) {
  if (name.startsWith('_')) continue;
  const src = `assets-src/stock/${name}.jpg`;
  try { await access(src); } catch { console.warn('missing', src); continue; }
  const graded = await (await grade(src)).jpeg({ quality: 92 }).toBuffer();
  for (const w of cfg.sizes) {
    const img = sharp(graded).resize({ width: w, withoutEnlargement: true });
    await img.clone().avif({ quality: 52 }).toFile(`public/images/stock/${name}-${w}.avif`);
    await img.clone().webp({ quality: 76 }).toFile(`public/images/stock/${name}-${w}.webp`);
  }
  console.log('✓', name);
}
