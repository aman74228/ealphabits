# E-Alphabits homepage — Handover (v1.0)

Static homepage built from `BUILD_SPEC.md` and the client brief.
Stack: Vite 6 · plain HTML/CSS/vanilla JS (ES modules) · GSAP 3 + ScrollTrigger + SplitText · Lenis.

## What's in this folder

| File | What it is |
|---|---|
| `ealphabits-homepage-hosting.zip` | Contents of `/dist`. Upload to any static host (Netlify, Cloudflare Pages, S3, Webflow hosting via embed, cPanel). |
| `ealphabits-homepage-single.zip` | `index.html` with CSS, JS and fonts inlined, plus its `images/` folder. Unzip and **double-click `index.html`** — no server needed. Keep `images/` next to it. For review only; use the hosting build for production. |
| `lighthouse-mobile.html` | Lighthouse mobile report from the production build. |
| `CLIENT_REQUESTS.md` | Everything still needed from the client (assets, links, integrations, approvals). |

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
npm run images       # regenerate AVIF/WebP in public/images from originals in assets-src/images
```

## Deploy

**Netlify** — connect the repo. `netlify.toml` already sets build `npm run build`, publish `dist`, Node 22 and cache headers (`/assets/*` and `/fonts/*` 1 year immutable, `/images/*` 30 days + stale-while-revalidate).

**Cloudflare Pages** — build command `npm run build`, output directory `dist`. Headers come from `public/_headers` (copied into `dist`).

**Any other static host** — upload the contents of `ealphabits-homepage-hosting.zip`. All paths are relative, so it also works from a sub-folder.

Before going live: replace the staging URL in `index.html` (canonical, `og:url`, `og:image`, Organization JSON-LD) with the production domain, and add the sitemap URL to `public/robots.txt`.

## Where to change things

| What | Where |
|---|---|
| WhatsApp number, social links, demo video URL, booking slot rules | `src/js/config.js` (single source; links in the page are filled from here) |
| All page copy | `index.html` — everything is static HTML (crawlable, readable without JS) |
| Colours, fonts, spacing tokens | `src/styles/tokens.css` |
| Section styles | `src/styles/sections/*.css` (one file per section) |
| Meta title/description, OG/Twitter tags, JSON-LD | `<head>` of `index.html` |
| FAQ answers | `index.html` §4.12 **and** the `FAQPage` JSON-LD in `<head>` — keep both identical |

## Connect the booking backend

Every CTA (except "See how it works", blog links and "Watch the Demo") opens the booking modal and passes a `source` value (e.g. `hero-detections`, `what-we-do-cta`, `final-cta-consultation`) for lead attribution.

All backend calls go through **`src/js/booking/adapter.js`**:

- `fetchUnavailableSlots(dateISO)` → return booked-out slot start times (ISO strings) for an IST date. Currently returns `[]` (everything available).
- `submitBooking(payload)` → send the booking. Currently logs to the console and returns `{ ok: true }`.

`payload` = `{ name, company, email, countryCode, phone, slot (ISO UTC start), timeZone (visitor), source }`.

Integration notes are in the file header:
- **Cal.com**: `POST /v2/bookings` (attendee + metadata `{ company, source }`); availability via `GET /v2/slots`.
- **Calendly**: no booking-create API — replace step 2 with the Calendly embed and prefill name/email/company/phone + `utm_source=source`.
- **HubSpot**: Meetings scheduler, or Forms API v3 with the slot as a property.
- **Webflow**: post to a native Webflow form; store the slot as text.

Slot rules (in `config.js → BOOKING`): Mon–Fri, 10:00–18:00 IST, 30-minute slots, next 30 days, earliest = next working day, shown in the visitor's local time with IST noted.

The newsletter form posts nowhere yet — hook in `initNewsletter()` in `src/js/main.js`.

## Notes for developers

- Inactive tab panels, hero slides and FAQ answers are all in the HTML; JS only toggles visibility (`hidden`, classes). Without JS every panel and answer is visible.
- Below-the-fold JS runs at browser idle; the section-motion module (with SplitText) is a separate chunk.
- Reduced motion: no autoplay, no parallax, no smooth scroll, static end states.
- `reference/` and `assets-src/` are source material and are not shipped.
