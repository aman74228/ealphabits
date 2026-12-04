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
| `iot-tab-hardware.jpg` | IoT › What we build › 01 Hardware engineering (tab image, 16:9) | PCB macro, dark: `https://images.unsplash.com/photo-1518770660439-4636190af475` | to confirm* | Unsplash License | ≥1600×900; an E-Alphabits PCB / board under test |
| `iot-tab-firmware.jpg` | IoT › What we build › 02 Software and firmware engineering | Code on a dark editor: `https://images.unsplash.com/photo-1515879218367-8466d910aaa4` | to confirm* | Unsplash License | ≥1600×900; firmware on screen next to a dev board (no brand marks) |
| `iot-tab-enclosure.jpg` | IoT › What we build › 03 Enclosure engineering | 3D printer, printed parts, CAD on laptop: `https://images.unsplash.com/photo-1563520239648-a24e51d4b570` | to confirm* | Unsplash License | ≥1600×900; an E-Alphabits enclosure prototype or CAD render |
| `iot-tab-experience.jpg` | IoT › What we build › 04 Experience engineering | Phone app in hand, laptop behind: `https://images.unsplash.com/photo-1551650975-87deedd944c3` | to confirm* | Unsplash License | ≥1600×900; the client's own device app + dashboard |
| `prob-camera-ai.jpg` | Home › Problem › Camera AI card (dark, brightness .62) | Large operations floor with monitors: `https://images.unsplash.com/photo-1504384308090-c894fdcc538d` | to confirm* | Unsplash License | ≥1280×1600; a real CCTV control room / video wall |
| `prob-iot.jpg` | Home › Problem › IoT and Cybersecurity card | Smart lock opened with a phone: `https://images.unsplash.com/photo-1558002038-1055907df827` | to confirm* | Unsplash License | ≥1280×1600; shared login terminal or access card reader |
| `prob-enterprise-ai.jpg` | Home › Problem › Enterprise AI card | Forms and paperwork on a desk: `https://images.unsplash.com/photo-1554224155-6726b3ff858f` | to confirm* | Unsplash License | ≥1280×1600; stacks of documents beside a review screen |

\* The Unsplash photo pages sit behind a bot check from the build environment, so the photographer names could not be read automatically. Open each source URL in a browser to see the photo page and photographer. Credit is optional under the Unsplash License.

Solution collapsed cards (`public/images/solution/xcard-*`): not stock; made from the existing E-Alphabits images (`industry.png`, `hero-iot.png`, `what-we-do-enterprise-ai.png`) with blur + darkening baked in by `scripts/solution-cards.mjs`.

Not stock (kept as product images): key fob / PKI token (`hero-iot`, `what-we-do-iot`, `innovated-iot`), EVIRA device crop, enterprise AI visuals, client logos, certification badges, Hardik Kamothi photo.

### IoT page: not stock
- **Biometric key fob** (S5): the existing E-Alphabits fob image (`assets-src/images/hero-iot.png`, originally `hero-section-iot-cyber-security.png`). TODO(client): Ratna's product photo.
- **USB PKI token** (S5): a coded, unbranded render (inline SVG). No unbranded USB security-key photo was found on Unsplash's open CDN; any Unsplash photo can replace it (add it to `src/stock-manifest.json` as `iot-usb-token`). TODO(client): Ratna's product photo.

### Camera AI page
| File | Used on | Source | Photographer | Licence | Recommended replacement |
|---|---|---|---|---|---|
| `public/videos/cam-hero-placeholder.{mp4,webm}` + `cam-hero-poster-*` | Camera AI › Hero video (8.2 s seamless loop, 1280×720, graded, no audio) | Pexels video 4281239 "Men Working Inside A Hardware Warehouse" (high-angle warehouse view): `https://www.pexels.com/video/working-men-warehouse-box-4281239/` | to confirm* | Pexels License (free for commercial use, no attribution required) | **TODO(client): EVIRA video** (MP4 + WebM, ≤8 MB, 1080p, 8–12 s loop). Drop it in `public/videos/` with the same names; the coded overlay stays on top. |
| `cam-detect-ppe.jpg` | Camera AI › What it can detect › Safety and PPE (hover preview) | Construction crew from above: `https://images.unsplash.com/photo-1504307651254-35680f356dfd` | to confirm* | Unsplash License | EVIRA still: PPE violation on site |
| `cam-detect-fire.jpg` | › Fire and hazard | Welding sparks / hot work: `https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1` | to confirm* | Unsplash License | EVIRA still: flame / smoke detection |
| `cam-detect-leaks.jpg` | › Leaks and spills | Industrial pipework: `https://images.unsplash.com/photo-1513828583688-c52646db42da` | to confirm* | Unsplash License | EVIRA still: oil or water leak |
| `cam-detect-perimeter.jpg` | › Area and perimeter security | Refinery site: `https://images.unsplash.com/photo-1516937941344-00b4e0337589` | to confirm* | Unsplash License | EVIRA still: fence / tripwire at night |
| `cam-detect-people.jpg` | › People and behavior | Crowd in a dark hall: `https://images.unsplash.com/photo-1540575467063-178a50c2df87` | to confirm* | Unsplash License | EVIRA still: crowd counting |
| `cam-detect-vehicles.jpg` | › Vehicles and site operations | Warehouse floor with stock lanes: `https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d` | to confirm* | Unsplash License | EVIRA still: forklift / ANPR gate |
| `cam-detect-traffic.jpg` | › Road and traffic | City street traffic: `https://images.unsplash.com/photo-1449824913935-59a10b8d2000` | to confirm* | Unsplash License | EVIRA still: road camera |
| `cam-detect-housekeeping.jpg` | › Housekeeping and hygiene | Row of waste bins: `https://images.unsplash.com/photo-1532996122724-e3c354a0b15b` | to confirm* | Unsplash License | EVIRA still: bin overflow |
| `cam-detect-identity.jpg` | › Identity and access | Face with safety glasses: `https://images.unsplash.com/photo-1581093588401-fbb62a02f120` | to confirm* | Unsplash License | EVIRA still: face capture at an entry (with consent) |
| `cam-team-safety.jpg` | Camera AI › Who uses it › Safety and HSE (slider card) | Worker in hard hat: `https://images.unsplash.com/photo-1621905252507-b35492cc74b4` | to confirm* | Unsplash License | client HSE team on site |
| `cam-team-security.jpg` | › Security teams | Control room operators at monitors: `https://images.unsplash.com/photo-1581092795360-fd1ca04f0952` | to confirm* | Unsplash License | client security control room |
| `cam-team-operations.jpg` | › Plant and operations managers | Robotic assembly line: `https://images.unsplash.com/photo-1567789884554-0b844b597180` | to confirm* | Unsplash License | client plant floor |
| `cam-team-it.jpg` | › IT and infrastructure | Engineer with tablet in a server corridor: `https://images.unsplash.com/photo-1573164713988-8665fc963095` | to confirm* | Unsplash License | client IT / network room |
| `cam-team-compliance.jpg` | › Compliance and audit | Reviewing drawings and records at a desk: `https://images.unsplash.com/photo-1581092160562-40aa08e78837` | to confirm* | Unsplash License | audit review with EVIRA reports |
| `cam-team-leadership.jpg` | › Leadership and site owners | Leadership meeting with presenter: `https://images.unsplash.com/photo-1542744173-8e7e53415bb0` | to confirm* | Unsplash License | client leadership review |

Not stock: S6 uses the existing EVIRA camera visual (`public/images/hero-camera-ai.*`) with a coded detection overlay.
