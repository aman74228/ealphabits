# E-Alphabits service pages: shared rules and components

Applies to the three new service pages. Read this before any of the page specs.

| Page | File | Spec | Client review |
|---|---|---|---|
| Enterprise AI automation | `/enterprise-ai-automation.html` | `SPEC_ENTERPRISE_AI.md` | **1 Dec, 3:00 PM IST** |
| IoT services | `/iot-services.html` | `SPEC_IOT.md` | after Enterprise AI |
| Camera AI | `/camera-ai.html` | `SPEC_CAMERA_AI.md` | after IoT |

Build them in that order: it is the client's order.

## 1. Same system as the homepage

- Use the same design tokens (`BUILD_SPEC.md` §2), header, footer, buttons, tabs, accordion, booking modal, WhatsApp button and motion setup. **Do not fork or restyle them.** Turn the project into a Vite multi-page build (`build.rollupOptions.input`) so all pages share `src/styles` and `src/js`.
- Header nav: link Services → Enterprise AI Solution / IoT – Cyber security / Camera AI to the new pages (relative links). Keep the homepage working.
- **Client references are blue/navy-themed. Use them for layout only.** Restyle everything in brand colours: `--ink`, `--orange`, `--bg-cream`, `--bg-white`. Dark sections use `--ink` (#131313), never navy.
- Copy: use the brief text verbatim. If a reference image shows an eyebrow, label or sub-heading that is **not** in the brief, leave it out. Do not invent copy.
- Every interactive panel (tabs, steppers, sliders, accordions) keeps all its content in the static HTML, as on the homepage.
- Every booking-type button ("Discuss…", "Talk to…", "Book…", "Schedule…") opens the booking modal with a `data-source` naming the page and section (e.g. `eai-hero`, `iot-cta-1`, `cam-partner`).
- One H1 per page. Section headings are H2, item titles H3. Where the brief gives an `###` line that acts as an eyebrow (for example "Let's improve the way work gets done"), keep the semantic level from the brief but style it as an eyebrow.
- Per page: unique `<title>`, meta description (draft from the hero copy, `TODO(client): approve`), OG tags, canonical, FAQPage JSON-LD built from the page's FAQ text, and BreadcrumbList JSON-LD.

## 2. Consistency (client's "Important" note)

> "Maintain consistency across icon presentation and motion effects. Also, play with the font-size variations thoughtfully."

**Icons**
- One icon set only: **Lucide**, inline SVG, `stroke-width: 1.5`, 24px base.
- Icon tile: 44×44, radius 12, background `--orange-tint`, icon `--orange`. On dark sections, tile `rgba(255,255,255,0.06)`, icon `--orange`.
- Same tile size, radius and colour on every card, on every page. No emoji, no filled icons, no mixed sets.
- Keep an `icons.md` list: each concept → icon name, reused everywhere (e.g. document = `file-text`, integration = `arrow-left-right`, security = `shield-check`, alert = `bell-ring`, camera = `cctv`).

**Type scale ("font-size play")**
Use a deliberate contrast ladder, the same on every page:
- `--fs-display` clamp(40px → 72px): H1 only
- `--fs-h2` clamp(32px → 56px)
- `--fs-h3-lg` clamp(24px → 36px): statement titles (e.g. "Turn documents into usable data")
- `--fs-h3` 20px: card titles
- `--fs-eyebrow` 13px, uppercase, letter-spacing 0.08em, `--orange`: labels like "01 / Healthcare"
- `--fs-stat` clamp(56px → 112px): numbers (Camera AI by the numbers)
- `--fs-body-lg` 18px for intros, `--fs-body` 16px

Rule: each section pairs one big element with small, tight labels. Don't use three similar sizes side by side.

**Motion**
Reuse the homepage motion presets only. Put them in `src/js/motion/presets.js` and use nothing else:
- `reveal`: fade + 24px rise, stagger 0.08
- `drawLine`: scaleX from 0 (top rules, connectors)
- `countUp`: numbers
- `float`: ±6px loop, 4–6s, sine (diagrams)
- `orbit`: continuous rotation along a path (IoT hero)
- `flow`: dashed-line / dot travelling along a connector (pipelines)
- `panelSwap`: tab or step content change (0.3s out / 0.45s in)
All respect `prefers-reduced-motion` and pause off-screen (IntersectionObserver).

## 3. Shared components to build once

| Component | Used on |
|---|---|
| **Split hero** (text left, animated diagram right) | Enterprise AI, IoT, Camera AI (video variant) |
| **CTA band**: rounded rectangle, text left, button right; variants `light` (white) / `dark` (ink with orange glow) / `stacked` (big headline + line + button) | all three pages, 2–3 per page |
| **Icon card** (icon tile, title, body) | Enterprise AI s2 and s9, IoT s5 and s8, Camera AI s3 and s5 |
| **Step explorer**: clickable step tabs + detail panel + optional visual; autoplay through steps once when in view, then manual | Enterprise AI s5, IoT s6, Camera AI s7 |
| **Process row**: 5 numbered steps with connecting line that draws on scroll | Enterprise AI s8 |
| **Vertical tab panel**: numbered list left, content right | IoT s4 |
| **FAQ accordion**: single list (no domain tabs on service pages) | all three pages |

Desktop and mobile behaviour of each component is defined once and reused.

## 4. Assets

- Reuse homepage images where they fit (fob, enterprise visuals, camera visuals). No stock photos.
- Diagrams in hero sections are coded SVG/HTML (not images) so they can animate and stay sharp.
- Client-side asset owners: Ratna (designer) is supplying the **key fob and PKI token images** for the IoT page. The **EVIRA video** for the Camera AI hero is still needed. Until then, use placeholders marked `TODO(client)`.

## 5. Definition of done (per page)

Same as homepage `BUILD_SPEC.md` §8, plus:
- [ ] Icons, tile style, type scale and motion match the other pages (compare side by side)
- [ ] All CTAs open the booking modal with the right `data-source`
- [ ] Desktop 1440 + 375 screenshots of every section sent for review
- [ ] Netlify preview link works for the page (`/enterprise-ai-automation.html` etc.)
