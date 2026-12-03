// Homepage Solution cards: collapsed-card photos with the blur + darkening baked in
// (no live CSS filters → no per-frame re-rasterising while the cards animate).
// Run: npm run images (or node scripts/solution-cards.mjs)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const SRC = {
  'camera-ai': ['assets-src/images/industry.png', 'right'],
  iot: ['assets-src/images/hero-iot.png', 'centre'],
  'enterprise-ai': ['assets-src/images/what-we-do-enterprise-ai.png', 'centre'],
};
await mkdir('public/images/solution', { recursive: true });
for (const [key, [file, position]] of Object.entries(SRC)) {
  const base = sharp(file).resize({ width: 900, height: 1200, fit: 'cover', position }).blur(2.4).modulate({ brightness: 0.5, saturation: 0.85 });
  await base.clone().webp({ quality: 70 }).toFile(`public/images/solution/xcard-${key}.webp`);
  await base.clone().avif({ quality: 45 }).toFile(`public/images/solution/xcard-${key}.avif`);
  console.log('✓ xcard', key);
}
