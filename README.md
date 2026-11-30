# E-Alphabits — Homepage rebuild

**v1.0 handover:** see [`deliverables/HANDOVER.md`](deliverables/HANDOVER.md) and [`deliverables/CLIENT_REQUESTS.md`](deliverables/CLIENT_REQUESTS.md).

Vite + plain HTML/CSS/vanilla JS, GSAP 3 + ScrollTrigger, Lenis. Spec: `BUILD_SPEC.md`.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # static site → dist/ (relative paths, fonts + images included)
npm run preview      # serve dist/ locally
npm run build:file   # dist-single/index.html with CSS/JS (and fonts) inlined — opens by double-click
npm run images       # regenerate AVIF/WebP in public/images from assets-src/images
```

## Deploy
- **Netlify:** connect the repo; `netlify.toml` sets build `npm run build`, publish `dist`, and cache headers.
- **Cloudflare Pages:** build command `npm run build`, output directory `dist`. Headers come from `public/_headers`.

## Where things live
- All page copy is in `index.html` (static, crawlable). JS only adds behaviour.
- Client-supplied values (WhatsApp, socials, demo video, booking rules): `src/js/config.js`.
- Booking backend hook: `src/js/booking/adapter.js` (`submitBooking`, `fetchUnavailableSlots`).
- Image originals: `assets-src/images` (not shipped). Optimised copies: `public/images`.
- Open client items: `grep -rn "TODO(client)" index.html src`.
- `reference/` holds the brief and screenshots; it is not shipped.
