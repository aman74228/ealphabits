// Uploads image bytes to Webflow's S3 using create_asset results saved from the MCP tool,
// then writes webflow/ASSET_MAP.md + webflow/tools/asset-map.json (local src → Webflow asset id + CDN URL).
// usage: node webflow/tools/upload-assets.mjs <tool-result.txt>... [--first <json>]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const images = JSON.parse(readFileSync('webflow/tools/images.json', 'utf8'));
const nameOf = (src) => 'ea-' + src.replace(/^images\//, '').replace(/\//g, '-');
const mapFile = 'webflow/tools/asset-map.json';
const map = existsSync(mapFile) ? JSON.parse(readFileSync(mapFile, 'utf8')) : {};

const results = [];
for (const f of process.argv.slice(2)) {
  const raw = JSON.parse(readFileSync(f, 'utf8'));
  for (const block of raw) for (const line of block.text.split('\n')) {
    const t = line.trim(); if (!t.startsWith('{')) continue;
    try { const o = JSON.parse(t); if (o.result?.uploadDetails) results.push(o.result); } catch {}
  }
}
const field = { acl: 'acl', bucket: 'bucket', xAmzAlgorithm: 'X-Amz-Algorithm', xAmzCredential: 'X-Amz-Credential', xAmzDate: 'X-Amz-Date', key: 'key', policy: 'Policy', xAmzSignature: 'X-Amz-Signature', successActionStatus: 'success_action_status', contentType: 'Content-Type', cacheControl: 'Cache-Control' };
for (const r of results) {
  const img = images.find((i) => nameOf(i.src) === r.originalFileName);
  if (!img) { console.log('no match', r.originalFileName); continue; }
  const args = ['-sS', '-o', '/dev/null', '-w', '%{http_code}', r.uploadUrl];
  for (const [k, v] of Object.entries(r.uploadDetails)) args.push('--form-string', `${field[k] || k}=${v}`);
  args.push('-F', `file=@${img.file};type=${r.contentType}`);
  const code = execFileSync('curl', args).toString();
  console.log(code, r.originalFileName);
  if (code === '201') map[img.src] = { id: r.id, url: r.hostedUrl, alt: img.alt };
}
writeFileSync(mapFile, JSON.stringify(map, null, 1));
const rows = images.map((i) => `| \`${i.src}\` | ${map[i.src]?.id ?? '—'} | ${map[i.src]?.url ?? 'NOT UPLOADED'} | ${i.alt || '(decorative)'} |`);
writeFileSync('webflow/ASSET_MAP.md', `# Webflow asset map — homepage (Home v3)\n\nOne file per image is uploaded (the largest WebP); Webflow generates its own responsive sizes.\nFile names are prefixed \`ea-\` so they're easy to find in the Assets panel.\n\n| Local file (public/) | Webflow asset id | CDN URL | Alt text |\n|---|---|---|---|\n${rows.join('\n')}\n`);
console.log(Object.keys(map).length, '/', images.length, 'mapped');
