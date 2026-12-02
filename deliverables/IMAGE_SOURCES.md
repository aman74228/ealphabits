# Image sources

Stock photos used until the client supplies real ones. **All are from Unsplash** (Unsplash License: free for commercial use, no attribution required). Downloaded and self-hosted; never hotlinked.

## How to replace an image
1. Put the new photo in `assets-src/stock/` with **the same file name** (JPEG).
2. Run `npm run images` (or `npm run images:stock`). All sizes (AVIF + WebP) regenerate in `public/images/stock/` with the shared colour grade.
3. If the subject sits off-centre, adjust its focal point (`position`) in `src/stock-manifest.json`. No CSS changes needed.

> The shared grade (≈15% desaturation, gentle contrast, warm highlights, cool shadows) lives in `scripts/stock-images.mjs`. Real client photos go through it too, so everything matches.

| File | Used on | Unsplash source | Photographer | Licence | Recommended replacement |
|---|---|---|---|---|---|
| `hero-1-detections.jpg` | Home › Hero, slide 1 "detections" | Power pylons at sunset: `https://images.unsplash.com/photo-1473341304170-971dccb5ac1e` | to confirm* | Unsplash License | ≥2400×1350; real EVIRA site (rig floor, plant, perimeter) at dusk, calm/dark right half |
| `hero-2-access.jpg` | Home › Hero, slide 2 "access" | Server racks, dark: `https://images.unsplash.com/photo-1558494949-ef010cbdcc31` | to confirm* | Unsplash License | ≥2400×1350; secure room / access door with key fob in use |
| `hero-3-documentation.jpg` | Home › Hero, slide 3 "documentation" | Hand signing documents: `https://images.unsplash.com/photo-1450101499163-c8848c66ca85` | to confirm* | Unsplash License | ≥2400×1350; documents + review screen, darker tones |
| `hero-4-workflows.jpg` | Home › Hero, slide 4 "workflows" | Code on monitors, orange keyboard glow: `https://images.unsplash.com/photo-1571171637578-41bc2dd41cd2` | to confirm* | Unsplash License | ≥2400×1350; operations/control room with dashboards |
| `wwd-gloves-rig.jpg` | Home › What we do › Camera AI › Oil and gas card | Bare hands on an angle grinder, sparks: `https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122` | to confirm* | Unsplash License | ≥1200×900; EVIRA detection still from a rig |
| `wwd-fire-bay.jpg` | Home › What we do › Camera AI › Manufacturing card | Warehouse racking with pallets: `https://images.unsplash.com/photo-1587293852726-70cdb56c2866` | to confirm* | Unsplash License | ≥1200×900; timber bay in a plant |
| `wwd-anpr-gate.jpg` | Home › What we do › Camera AI › Logistics and ports card | Truck in a yard at dusk under floodlight: `https://images.unsplash.com/photo-1592838064575-70ed626d3a0e` | to confirm* | Unsplash License | ≥1200×900; truck at an entry gate / boom barrier |
| `wwd-perimeter.jpg` | Home › What we do › Camera AI › Power and critical sites card | Wall of CCTV cameras: `https://images.unsplash.com/photo-1557597774-9d273605dfa9` | to confirm* | Unsplash License | ≥1200×900; perimeter fence at night with camera |
| `team-lab-banner.jpg` | Home › One company, one team › banner | Engineer at a hardware lab workstation: `https://images.unsplash.com/photo-1581091226825-a6a2a5aee158` | to confirm* | Unsplash License | ≥2400×800; E-Alphabits lab in Ahmedabad |
| `team-support.jpg` | Home › One company, one team › SUPPORT card | Engineers working at laptops around a table: `https://images.unsplash.com/photo-1522071820081-009f0129c71c` | to confirm* | Unsplash License | ≥1200×900; E-Alphabits engineering team |

\* The Unsplash photo pages sit behind a bot check from the build environment, so the photographer names could not be read automatically. Open each source URL in a browser to see the photo page and photographer. Credit is optional under the Unsplash License.

Not stock (kept as product images): key fob / PKI token (`hero-iot`, `what-we-do-iot`, `innovated-iot`), EVIRA device crop, enterprise AI visuals, client logos, certification badges, Hardik Kamothi photo.
