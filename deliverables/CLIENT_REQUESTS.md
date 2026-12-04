# E-Alphabits homepage — Client requests (v1.0)

Everything below is a placeholder in the build, marked `TODO(client)` in the code (several markers point at the same request, so they are grouped here into 25 asks; stock photos are one ask, A0). Search the code with:

```bash
grep -rn "TODO(client)" index.html src public
```

Line numbers refer to v1.0.

## 1. Assets

| # | Request | Affects | Where |
|---|---|---|---|
| A0 | **Replace stock images: see [IMAGE_SOURCES.md](IMAGE_SOURCES.md).** Ten Unsplash photos stand in for real ones, including the **4 hi-res hero photos** (≥2400 px wide, one per slide: detections, access, documentation, workflows), the 4 Camera AI use-case cards (rig floor, fire bay, ANPR gate, perimeter), the team banner and the SUPPORT card. Swap the file in `assets-src/stock/` and run `npm run images:stock`. | Hero, What we do, One company one team | `src/stock-manifest.json` · `public/images/stock/` |
| A9 | EVIRA product shot (clean device photo, transparent or plain background). A crop of the What we do photo is used for now. | The result › Camera AI spec panel | `index.html` L716 |
| A3 | EVIRA setup app screenshots (4 screens: set up, select algorithms, connect cameras, alerts) | The result › Camera AI › How it works | `index.html` L725 |
| A4 | Brochure page 27 (IoT step visuals: connect, authenticate, generate keys, sign) | The result › IoT and Cybersecurity › How it works | `index.html` L790 |
| A6 | Clean Flo Mobility logo (current PNG has a baked-in checkerboard; logo hidden until supplied) | Client logo marquee | `index.html` L273 |
| A8 | Hi-res photo of Hardik Kamothi (Founder & CEO). The live site's newsletter photo is used for now. | Contact form (modal + inline `#contact`) › person card | `src/js/config.js` → `CONTACT.photo` · `src/partials/contact.html` L6 |
| A7 | Demo video (YouTube/Vimeo embed URL or .mp4) **and where to place it.** The Final CTA was removed, so "Watch the Demo" has no button on the page; the video modal is kept in code, ready to attach to any button with `data-video`. | Placement to confirm (e.g. hero panel, The result, or the contact section) | `src/js/config.js` L23 · `index.html` L994 · `src/partials/site-overlays.html` L26 · `src/js/modal-video.js` L16 |

## 2. Links & numbers

| # | Request | Affects | Where |
|---|---|---|---|
| L1 | WhatsApp number (international format, digits only) | Top bar "Talk on Whatsapp", footer "Chat on WhatsApp", floating button | `src/js/config.js` L3 |
| L2 | Social profile URLs (LinkedIn, Instagram, YouTube, X) | Top bar icons | `src/js/config.js` L7 · `src/partials/site-header.html` L7 |
| L3 | Product page URLs (Campus AI, Workplace AI, Safety AI) | Header › Product dropdown | `src/partials/site-header.html` L49 |
| L6 | Blog post URLs (3) and the blog index URL | Latest insights | `index.html` L1001, L1006, L1017, L1028 |
| L7 | Footer link URLs (Product, Solution, Company columns, Privacy Policy, Terms). Camera AI, IoT Engineering and AI Automation are now linked. | Footer | `src/partials/site-footer.html` L30 |
| L8 | Production domain (canonical, `og:url`, `og:image`, Organization JSON-LD) | `<head>` / SEO and social sharing | `index.html` L10 |
| L9 | Sitemap URL (and go-live: set `STAGING=false`) | production `robots.txt` | `vite.partials.js` → `stagingGuard()` |

## 3. Integrations

| # | Request | Affects | Where |
|---|---|---|---|
| I1 | Booking backend choice: Cal.com / Calendly / HubSpot Meetings / Webflow form | Booking modal (all CTAs) | `src/js/booking/adapter.js` L2 |
| I2 | Calendar rules: working days, holidays, slot length, hours (currently Mon–Fri 10:00–18:00 IST, 30-min slots, next working day onward) | Booking modal step 2 | `src/js/config.js` L19 |
| I4 | Cloudflare Turnstile site key (the live site uses Turnstile) + server-side token verification | Contact form submit | `src/js/config.js` → `TURNSTILE_SITE_KEY` · `src/js/booking/turnstile.js` · `src/js/booking/adapter.js` · `src/partials/contact.html` L84 |
| I3 | Newsletter provider (Webflow form / HubSpot / Mailchimp) | Footer newsletter form | `src/js/main.js` L41 |

## 4. Copy approvals

| # | Request | Affects | Where |
|---|---|---|---|
| C1 | Approve meta title and description (drafted from the brief's hero copy): **"E-Alphabits \| Smarter detections, access & workflows"** / "Camera AI for your existing cameras, PKI tokens and biometric key fobs, and custom on-premise AI for documents and workflows. Smarter across every operation." | Search results, social shares | `index.html` L6 |
| C2 | Hero: the brief says "six things" but lists four. Send the other two (word + sub-line + visual idea + CTA), or confirm four. | Hero rotator | `index.html` L213 |
| C4 | Confirm the contact headline **"Build a smarter tomorrow!"** replaces "Ready to build innovation?" | Contact form (modal + inline) | `src/partials/contact.html` L33 |
| C3 | Grammar: "Does one of these **sounds** like your site?" → "sound". Kept verbatim until approved. | What we do › CTA band | `index.html` L460 |
| C5 | Heading case: H1/H2/H3, CTA-band headlines and card titles now render in Title Case (CSS `text-transform: capitalize`; acronyms like AI, IoT, PKI stay intact). FAQ questions are left in sentence case. Confirm FAQ questions should stay as written, or switch them to Title Case too (one line in `polish.css`). | FAQs (all pages) | `src/styles/polish.css` L37 |

## 5. Enterprise AI automation page

| # | Request | Affects | Where |
|---|---|---|---|
| E1 | S3 heading reads awkwardly. Suggested: "What powers the move from manual processes to AI-powered workflows". Kept verbatim until approved. | S3 | `enterprise-ai-automation.html` (S3 comment) |
| E2 | Confirm hero card title "An AI-enabled business workflow" (taken from the reference image). | S1 | `enterprise-ai-automation.html` (S1 comment) |
| E3 | Confirm reference-only section labels ("THE HIDDEN COST OF MANUAL WORK", "OUR ENGINEERING APPROACH", "WHY E-ALPHABITS") stay out. | S2, S8, S9 | — |
| E4 | Approve page meta title + description. | `<head>` | `enterprise-ai-automation.html` |
| E5 | Breadcrumb "Services" link: there is no services index page yet, so it points to the homepage services overview (`index.html#what-we-do`). Send the URL if a services page is planned (update the link and the BreadcrumbList JSON-LD together). | S1 breadcrumb | `enterprise-ai-automation.html` (S1 comment) |
| E6 | S4 CTA band (now the dark band, like every band): *"The right combination of AI, document processing, agents, and automation depends on your workflow and requirements."* is 125 characters, so it needs **3 lines** at any size in the band range (24–32px, max 640px wide). Two lines needs a line of ~100 characters or fewer. Send a shorter line, or confirm 3 lines. | S4 band | `enterprise-ai-automation.html` (S4) |

## 7. IoT services page

| # | Request | Affects | Where |
|---|---|---|---|
| T1 | Approve page meta title + description (drafted from the hero copy). | `<head>` | `iot-services.html` L6 |
| T2 | Production domain for canonical, `og:url`, `og:image` and JSON-LD (same ask as L8). | `<head>` | `iot-services.html` L10 |
| T3 | Breadcrumb "Services" points to `index.html#what-we-do` until a services index page exists (same ask as E5). | S1 breadcrumb | `iot-services.html` L147 |
| T4 | The brief repeats the S5 intro at the end of S5; treated as a paste error and shown once. Confirm. | S5 | `iot-services.html` L260 |
| T5 | Key fob product photo (from Ratna). The existing E-Alphabits fob image is used for now. | S5 product cards | `iot-services.html` L350 |
| T6 | USB PKI token product photo (from Ratna). A coded, unbranded token render is used for now. | S5 product cards | `iot-services.html` L357 |
| T7 | S8 "Why E-Alphabits" layout (stacked slabs, 4 reason cards) is our proposal, as requested. Confirm on review. | S8 | `iot-services.html` L517 |
| T8 | Replace the 4 Unsplash tab images in S4: see [IMAGE_SOURCES.md](IMAGE_SOURCES.md). | S4 | `public/images/stock/` |

## 8. Camera AI page

| # | Request | Affects | Where |
|---|---|---|---|
| K1 | EVIRA product video (MP4 + WebM, ≤8 MB, 1080p, 8–12 s loop, no audio). A graded Pexels warehouse clip is used for now; drop the files in with the same names. | S1 hero video | `public/videos/cam-hero-placeholder.*` · `camera-ai.html` L158 |
| K2 | Benefits 4 ("Cover more cameras and sites") and 5 ("Scalable coverage across sites") say nearly the same thing. Both are shown; keep both, merge, or drop one. | S3 bento | `camera-ai.html` L232 |
| K3 | "Become a partner" opens the booking form with the title "Become a partner" (`data-source="cam-partner"`). Confirm, or send a separate partner form/URL. | S8 band | `camera-ai.html` L620 |
| K4 | Typos kept verbatim until approved: H1 "Detections Alerts" → "Detection Alerts"; S2 H2 "Need A Camera AI" → "Need Camera AI"; S3 card 5 "the monitoring will being instantly" → "will begin instantly"; FAQ 6 "while - custom builds" → "while custom builds". | S1, S2, S3, FAQ | `camera-ai.html` L149, L187, L273, L818 |
| K5 | Confirm the numbers: **80+** live deployments and **50+** vision AI algorithms (the old site said 88+ detections). | S4 numbers | `camera-ai.html` L285 |
| K6 | Approve page meta title + description (drafted from the hero copy). | `<head>` | `camera-ai.html` L6 |
| K7 | Production domain for canonical, `og:url`, `og:image`, JSON-LD and `sitemap.xml` (same ask as L8). | `<head>`, `public/sitemap.xml` | `camera-ai.html` L10 |
| K8 | Breadcrumb "Services" points to `index.html#what-we-do` until a services index page exists (same ask as E5). | S1 breadcrumb | `camera-ai.html` L140 |
| K9 | S2 body copy is 5 lines at 880px (the 3-line rule needs ~45% fewer words). Shown in full; send a shorter version or confirm. Suggested: *"200 cameras × 5 risks = **1,000** camera-risk pairs. Over three shifts, that's **3,000** checks every day, each with its own chance of being missed."* | S2 | `camera-ai.html` (S2 body) |
| K10 | Replace the 15 Unsplash photos (S5 previews, S6, S9 team cards) with real site photos when available: see [IMAGE_SOURCES.md](IMAGE_SOURCES.md). | S5, S6, S9 | `public/images/stock/` |

## 6. Copy edits for approval

Tightened so intro/body paragraphs stay within 3 lines (880px, 18px, line-height 1.6). The live build uses the **new** text; the original is kept here for comparison.

| # | Where | Original | New (live) |
|---|---|---|---|
| CE1 | What we do › intro (`index.html` L296) | E-Alphabits helps industries fix safety lapses, fire risks, unauthorized entry, and operational inefficiencies before they escalate into costly problems. Guided by the mantra “Fix before it costs more!”, E-Alphabits uses camera AI to detect issues in real time, implements IoT and cybersecurity solutions to secure access, and leverages enterprise AI to automate complex workflows. We aim to help you identify risks early, act fast, and fix problems before they become costly. | E-Alphabits helps industries fix safety lapses, fire risks, unauthorized entry, and operational inefficiencies before they become costly. Guided by our mantra, “Fix before it costs more!”, we detect issues in real time with Camera AI, secure access with IoT and cybersecurity, and automate complex workflows with Enterprise AI. |
| CE2 | The result › Camera AI › body | Most sites already have IP cameras that only record. Our edge device plugs into them and adds AI, enabling real-time detection of people, vehicles, and events, and sending instant alerts as they happen. Every AI model runs locally, ensuring detection and alerts continue even if the internet goes down. | Most sites already have IP cameras that only record. Our edge device plugs into them and adds AI, detecting people, vehicles, and events in real time and sending instant alerts. Every model runs locally, so detection continues even if the internet goes down. |

**Still 4 lines (needs a decision):** CE1 as supplied is 327 characters, which renders as **4 lines** at 1440 and 1920 (only “Enterprise AI.” wraps). The smallest edit verified to fit 3 lines at both widths: *“E-Alphabits **fixes** safety lapses, … and automate workflows with Enterprise AI.”* (“helps industries fix” → “fixes”, drop “complex”).

**Pending:** The result › IoT and Cybersecurity and › Enterprise AI tightened text (the instruction was cut off). Current text: IoT 4 lines, Enterprise AI 3 lines.

## Already resolved (for reference)

- Service page URLs (old L4): Header › Services now links Camera AI → `camera-ai.html`, IoT → `iot-services.html`, Enterprise AI → `enterprise-ai-automation.html`.
- Hero CTA destinations (old L5): "Learn about EVIRA" → `camera-ai.html`, "Explore our expertise in cybersecurity" → `iot-services.html`, "Learn about our edge in custom AI development" → `enterprise-ai-automation.html`. "Talk to us about your workflows" keeps the booking popup.
- Footer links Camera AI, IoT Engineering and AI Automation now point to the service pages.

- Product name is **EVIRA** everywhere (footer "Arjun 1.0" replaced).
- Webflow (not Framer) is the style reference.
- Mock UI labels inside the coded visuals were approved in review.
- Coded rig scene, ANPR mock and support-team placeholder (old A1, A2, A5) are replaced by graded stock photos; real photos are now one ask (A0).
- Final CTA section (4.10) removed; the inline contact form is the closing section.
- Testimonials, "88+ detections" and Industries sections from the live site are not in the brief and were left out (spec §7 item 4).
