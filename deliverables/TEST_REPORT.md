# E-Alphabits — Test report

Automated QA run with Playwright against the production build (`vite build`, served locally). Each page section below lists what was checked and the result.

## Camera AI (`camera-ai.html`) — 4 Dec 2026

### Device matrix (Chromium, WebKit, Firefox)

Phones and tablets run with touch enabled (and mobile emulation on Chromium and WebKit). For each run:
- load the page and scroll through it;
- check there is no horizontal scroll (scroll width = viewport) and zero console errors;
- check exactly one S7 step panel is visible and the first FAQ is open;
- click S9 "Next" and confirm the slider moves;
- open the S8 "Become a partner" popup and confirm its title.

| Device | Viewport | Chromium | WebKit | Firefox |
|---|---|---|---|---|
| Galaxy S22 | 360×780 | Pass | Pass | Pass |
| iPhone SE | 375×667 | Pass | Pass | Pass |
| iPhone 15 Pro | 393×852 | Pass | Pass | Pass |
| Pixel 7 | 412×915 | Pass | Pass | Pass |
| iPad mini portrait | 768×1024 | Pass | Pass | Pass |
| iPad mini landscape | 1024×768 | Pass | Pass | Pass |
| iPad Pro 12.9 portrait | 1024×1366 | Pass | Pass | Pass |
| iPad Pro 12.9 landscape | 1366×1024 | Pass | Pass | Pass |
| Laptop | 1280×800 | Pass | Pass | Pass |
| Desktop | 1440×900 | Pass | Pass | Pass |
| Full HD | 1920×1080 | Pass | Pass | Pass |

**33 / 33 pass.** Note: the hero's decorative glow extends past the viewport but is clipped by the hero, so it causes no scroll.

### Accessibility (axe-core 4.x, WCAG 2.0/2.1 A + AA + best practice)

| Width | Violations |
|---|---|
| 1440 | 0 |
| 360 | 0 |

The audit is run with reduced motion, so every element is checked in its final state; mid-fade frames of the looping overlays aren't real contrast failures. One real issue was found and fixed: the active timeline numbers were white on brand orange (3.38:1). They now use `--orange-deep` (4.69:1).

### Lighthouse (mobile, simulated throttling)

| Performance | Accessibility | Best practices | SEO |
|---|---|---|---|
| 95 | 100 | 100 | 69* |

- FCP 2.0 s · **LCP 2.6 s (element: the H1)** · TBT 20 ms · CLS 0 · Speed Index 2.0 s.
- The hero video has `preload="none"` and its sources are attached after load, so it is never the LCP element.
- \*SEO is 69 only because staging pages are `noindex` (`is-crawlable`). It clears once `STAGING=false` removes the noindex tag.

### Motion recordings (60 fps CDP screencasts, 1440×900)

Every clip was reviewed frame by frame (median frame gap 16.7 ms).

| Clip | What it shows | Result |
|---|---|---|
| hero-overlay | Video loop with LIVE chip, "NO HELMET 0.94" box tracking the worker, WhatsApp toast | Smooth; box and toast in sync with the clip |
| s2-math | 200 → ×5 → 1,000 → ×3 → 3,000 count-up, last block turns orange | Ends exactly on 3,000 |
| s5-hover | Hover across detection boxes: preview wipes up with box and label, then wipes out | No snapping when moving quickly between boxes |
| s7-explorer | Autoplay through steps, then rapid clicks (5 → 2 → 4) | Interruption-safe; the last click wins and the panel cross-fades |
| s9-drag | Mouse drag with flick, prev/next arrows, ← key, progress bar | Snaps to cards, arrows disable at the ends |
| s10-timeline | Wheel scroll: rail fills, nodes switch on, search types the query and results stagger in | Rail stops at the 04 node |

### Other checks

- Booking sources: `cam-hero`, `cam-cta-1`, `cam-partner` (popup title "Become a partner"), `cam-cta-3`, `cam-inline-footer`.
- Navigation: Header › Services › Camera AI is the active link. Footer links go to Camera AI, IoT Engineering and AI Automation. The three homepage hero CTAs link to the service pages; "Talk to us about your workflows" opens the popup.
- JSON-LD: BreadcrumbList + FAQPage (10 Q&As, identical to the visible FAQ).
- Reduced motion: video shows the poster, all reveals are static, no pinning.
