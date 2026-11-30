# E-Alphabits — Homepage rebuild

Vite + plain HTML/CSS/vanilla JS, GSAP 3 + ScrollTrigger, Lenis. Spec: `BUILD_SPEC.md`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run images   # regenerate AVIF/WebP from public/images
```

- All page copy lives in `index.html` (static, crawlable). JS only adds behaviour.
- Client-supplied values (WhatsApp, socials, demo video, booking rules): `src/js/config.js`.
- Booking backend hook: `src/js/booking/adapter.js` (`submitBooking`, `fetchUnavailableSlots`).
- Open client items are marked `TODO(client):` — `grep -rn "TODO(client)" index.html src`.
- `reference/` holds the brief and screenshots; it is not shipped.
