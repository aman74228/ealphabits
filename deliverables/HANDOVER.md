# E-Alphabits homepage — Handover (v1.0)

Static homepage built from `BUILD_SPEC.md` and the client brief.
Stack: Vite 6 · plain HTML/CSS/vanilla JS (ES modules) · GSAP 3 + ScrollTrigger + SplitText · Lenis.

## What's in this folder

| File | What it is |
|---|---|
| `ealphabits-homepage-hosting.zip` | Contents of `/dist`. Upload to any static host (Netlify, Cloudflare Pages, S3, Webflow hosting via embed, cPanel). |
| `ealphabits-homepage-single.zip` | `index.html` with CSS, JS and fonts inlined, plus its `images/` folder. Unzip and **double-click `index.html`** — no server needed. Keep `images/` next to it. For review only; use the hosting build for production. |
| `lighthouse-mobile.html` | Lighthouse mobile report from the production build (homepage). |
| `CLIENT_REQUESTS.md` | Everything still needed from the client (assets, links, integrations, approvals). |
| `IMAGE_SOURCES.md` | Every stock photo: file → where it's used → Unsplash source → licence → what to replace it with. |

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173 (hot reload)
```

Requires Node 18+ (built and tested on Node 22).

## Build

```bash
npm run build        # → dist/        static site, relative paths, fonts + images included
npm run preview      # serves dist/ at http://localhost:4173
npm run build:file   # → dist-single/ single HTML file (CSS/JS/fonts inlined) + images/
npm run images       # regenerate AVIF/WebP in public/images (originals in assets-src/images) + stock
npm run images:stock # stock only: grade + resize assets-src/stock/*.jpg → public/images/stock/
```

## Deploy

**Netlify** — connect the repo. `netlify.toml` already sets build `npm run build`, publish `dist`, Node 22 and cache headers (`/assets/*` and `/fonts/*` 1 year immutable, `/images/*` 30 days + stale-while-revalidate).

**Cloudflare Pages** — build command `npm run build`, output directory `dist`. Headers come from `public/_headers` (copied into `dist`).

**Any other static host** — upload the contents of `ealphabits-homepage-hosting.zip`. All paths are relative, so it also works from a sub-folder.

**Staging guard (`STAGING`)** — builds default to `STAGING=true`: every page gets `<meta name="robots" content="noindex, nofollow">` and `robots.txt` is generated as `Disallow: /`. For production set `STAGING=false` (Netlify: Site settings → Environment variables, or edit `netlify.toml`); the meta tag disappears and `robots.txt` allows crawling. Logic lives in `vite.partials.js → stagingGuard()`.

Before going live: replace the staging URL in `index.html` (canonical, `og:url`, `og:image`, Organization JSON-LD) with the production domain, and add the sitemap URL in `stagingGuard()` (production robots.txt).

## Where to change things

| What | Where |
|---|---|
| WhatsApp number, social links, demo video URL, booking slot rules, founder photo, Turnstile key | `src/js/config.js` (single source; links in the page are filled from here) |
| All page copy | `index.html` — everything is static HTML (crawlable, readable without JS) |
| Colours, fonts, spacing tokens | `src/styles/tokens.css` |
| Section styles | `src/styles/sections/*.css` (one file per section) |
| Global polish (spacing overrides, heading case, centred tab sections, button sweep, link underline, card hover, Result spec panel) | `src/styles/polish.css` (loaded last) |
| Hero slide interval | `src/js/config.js` → `HERO_INTERVAL` (ms, default 3000) |
| Stock photos (crop focus, sizes, alt) | `src/stock-manifest.json` |
| Meta title/description, OG/Twitter tags, JSON-LD | `<head>` of `index.html` |
| FAQ answers | `index.html` §4.12 **and** the `FAQPage` JSON-LD in `<head>` — keep both identical |

## Service pages: internal hero

Service and detail pages use the **page hero** (`.page-hero` in `src/styles/sections/shared-components.css`), not the homepage hero: dark, compact (~640–680px with the header on desktop), 48px grid + one orange glow, breadcrumb → eyebrow pill → H1 (max 3 lines; font fitted to the column) → intro → two buttons, coded visual card on the right. Add `has-hero` to `<body>` and `data-page-hero` to the section and the header turns transparent over it, solid cream after. The entrance is CSS-only (no LCP delay). A button with `data-scroll-to` and `href="#id"` smooth-scrolls to that section and moves focus to it.

Enterprise AI page extras: the step explorer's status boxes are coded mini UIs (`[data-mini]`, animated in `src/js/components/step-explorer.js`); the hero workflow card is dark glass (`.eai-hero .wf-card`).

IoT services page (`iot-services.html`, `src/styles/pages/iot.css`, `src/js/pages/iot.js`): dark page hero with an orbit diagram (glass label boxes; static under reduced motion); S4 vertical tabs with a sticky list and 16:9 images; S5 dark product cards plus a light Part B; S6 uses the shared step explorer with IoT minis (`data-mini="understand|arch|code|validate|scale"`, animated in `src/js/components/step-explorer.js`); S8 stacked slabs scrubbed on scroll (plain stack under reduced motion and on small screens); S9 FAQ with FAQPage JSON-LD. Booking buttons use `data-source` `iot-hero`, `iot-cta-1`, `iot-cta-2`. Open items: CLIENT_REQUESTS.md §7.

Camera AI page (`camera-ai.html`, `src/styles/pages/camera-ai.css`, `src/js/pages/camera-ai.js`): dark page hero with a looping stock CCTV clip and a coded overlay (LIVE chip, detection box, WhatsApp toast). The video has `preload="none"` and its sources are attached after page load + idle, so the H1 stays the LCP element; it pauses off-screen and shows the poster only under reduced motion. Swap the clip by replacing `public/videos/cam-hero-placeholder.mp4/.webm` and the `cam-hero-poster-*` images. S2 canvas math visual + symptom `<table>` (stacks on mobile); S3 bento with mini visuals; S4 numbers (count-up / mask reveal); S5 detection boxes with a hover (fine pointer) or tap preview, Escape closes; S7 shared step explorer with Camera minis (`data-mini="connect|choose|detect|alert|improve"`) and a visually hidden full table for screen readers; S9 draggable slider (drag, swipe, arrows, ←/→ keys, progress bar, snap); S10 timeline with scroll-filled rail and a typed search demo; S12 FAQ with FAQPage JSON-LD. Booking buttons use `data-source` `cam-hero`, `cam-cta-1`, `cam-partner` (popup title from `data-book-title`), `cam-cta-3`; the inline form reports `cam-inline-footer`. Open items: CLIENT_REQUESTS.md §8. QA: TEST_REPORT.md.

`public/sitemap.xml` lists the 4 pages on the staging domain; update it with the production domain (CLIENT_REQUESTS K7).

## Stock images

Ten Unsplash photos (Unsplash License, self-hosted, never hotlinked) stand in until real photos arrive. **Replace stock images: see `IMAGE_SOURCES.md`.**

- Originals: `assets-src/stock/<name>.jpg` (≥2400 px wide for full-bleed).
- `npm run images:stock` (`scripts/stock-images.mjs`) applies one shared grade (≈15% desaturation, gentle S-curve, warm highlights) and writes AVIF + WebP: 768/1280/1920/2560 for full-bleed, 480/960 for cards → `public/images/stock/<name>-<w>.{avif,webp}`.
- `src/stock-manifest.json` holds each image's `object-position`, sizes and alt. Any `<picture data-stock="name">` gets `--focal` injected at build time, so a new crop is a one-line change.
- To swap: drop a new JPG under the same name, adjust its `position` if needed, run the script. No HTML changes.

## Hero

Four slides, all in static HTML (word, chip, sub-line, CTA, background photo). Layout: left-aligned, no side panel. From 790px the H1 is one line, "Smarter [word stack] Across Every Operation.", in a 1320px content box; its font is the largest that fits (`min(60px, 100cqi / 20.6)`, where 20.6em is the measured line width with "Documentation" in its box; re-measure and update `--hero-line-em` in `hero.css` if the words change). Below 790px it is three lines. Then the slide's chip (40px below the H1), sub-line and CTA. `src/js/hero-rotator.js` switches them: the glass stack sits in a fixed-width slot sized to the longest word, so the fixed words never move; the stack slides up one row (0.8s), the outgoing word blurs and fades to 40%, the active box gets an orange inner glow. The photo (symmetric 0.8s crossfade + 1 → 1.06 Ken Burns), word and copy are driven by one index and flip at the same midpoint, so they always belong to the same slide. Pauses on hover, focus, tap, the pause button, off-screen, hidden tab and open modals. Reduced motion shows slide 1, static. Slide 1's photo is preloaded (`fetchpriority="high"`); slides 2–4 load after `window.load`.

`src/js/boot.js` imports the main bundle only after the hero photo has painted, so script work never delays the LCP image.

## Contact form (modal + inline `#contact`)

One shared component, `src/partials/contact.html`, injected at build time by `vite.partials.js`:

```html
<!-- @include contact p=bk source=modal variant=modal -->        (inside the booking <dialog>)
<!-- @include contact p=ct source=inline-footer variant=inline -->  (section#contact, last section before the footer)
```

`p` prefixes every id, so a page can hold more than one instance. **Service pages**: add the same `section#contact` block with the inline include (and the `<dialog>` block if the page has booking CTAs) — nothing else to wire.

Flow: **step 1** details (name, company, email, phone, message) → `submitBooking()` captures the lead → **step 2 (optional)** pick a 30-min slot → `bookSlot()`, or **Skip** → **confirmation**. Every booking CTA (`[data-book]`) opens the modal and passes its `data-source` (e.g. `hero-detections`, `header-book-a-call`); the inline form sends `source="inline-footer"`.

## Connect the backend

All calls go through **`src/js/booking/adapter.js`**:

- `submitBooking(payload)` — step 1 lead. `payload = { name, company, email, countryCode, phone, message, source, timeZone, turnstileToken }`. Return `{ ok, leadId }`.
- `bookSlot({ leadId, slot, timeZone, source, email, name })` — step 2, `slot` = ISO UTC start. Return `{ ok }`.
- `fetchUnavailableSlots(dateISO)` — booked-out slot starts for an IST date (currently `[]`).

Provider notes (Cal.com, Calendly, HubSpot, Webflow) are in the file header.

**Cloudflare Turnstile**: set `CONFIG.TURNSTILE_SITE_KEY` in `src/js/config.js`. The widget then loads lazily into each form (`src/js/booking/turnstile.js`) and its token is sent as `turnstileToken`. **Verify it server-side** (`POST https://challenges.cloudflare.com/turnstile/v0/siteverify` with your secret) — the client-side token alone is not protection.

**Founder photo**: from the live site (newsletter section), cropped to a portrait (desktop card) and a square avatar (mobile) in `public/images/team/` (original in `assets-src/images/team/`). It loads only when the modal opens or the inline form nears the viewport. Replace those files when a hi-res photo arrives.

Slot rules (in `config.js → BOOKING`): Mon–Fri, 10:00–18:00 IST, 30-minute slots, next 30 days, earliest = next working day, shown in the visitor's local time with IST noted.

The newsletter form posts nowhere yet — hook in `initNewsletter()` in `src/js/main.js`.

## Notes for developers

- Inactive tab panels, hero slides and FAQ answers are all in the HTML; JS only toggles visibility (`hidden`, classes). Without JS every panel and answer is visible.
- Below-the-fold JS runs at browser idle; the section-motion module (with SplitText) is a separate chunk.
- Reduced motion: no autoplay, no parallax, no smooth scroll, static end states.
- `reference/` and `assets-src/` are source material and are not shipped.
