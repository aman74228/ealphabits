# E-Alphabits homepage — Client requests (v1.0)

Everything below is a placeholder in the build, marked `TODO(client)` in the code (33 markers in total; several markers point at the same request, so they are grouped here into 22 asks). Search the code with:

```bash
grep -rn "TODO(client)" index.html src public
```

Line numbers refer to v1.0.

## 1. Assets

| # | Request | Affects | Where |
|---|---|---|---|
| A1 | Real EVIRA deployment still (rig floor, worker without gloves) to replace the coded rig scene | Hero slide 1 "detections"; What we do › Camera AI › Oil and gas card | `index.html` L374, L528 |
| A2 | Real ANPR screenshot (gate, plate readout) | What we do › Camera AI › Logistics and ports card | `index.html` L551 |
| A3 | EVIRA setup app screenshots (4 screens: set up, select algorithms, connect cameras, alerts) | The result › Camera AI › How it works | `index.html` L975 |
| A4 | Brochure page 27 (IoT step visuals: connect, authenticate, generate keys, sign) | The result › IoT and Cybersecurity › How it works | `index.html` L1040 |
| A5 | Photo of the support / engineering team | One company, one team › SUPPORT card | `index.html` L1200 |
| A6 | Clean Flo Mobility logo (current PNG has a baked-in checkerboard; logo hidden until supplied) | Client logo marquee | `index.html` L492 |
| A7 | Demo video (YouTube/Vimeo embed URL or .mp4) | Final CTA › "Watch the Demo" (video modal) | `src/js/config.js` L10 · `index.html` L1264, L1702 · `src/js/modal-video.js` L16 |

## 2. Links & numbers

| # | Request | Affects | Where |
|---|---|---|---|
| L1 | WhatsApp number (international format, digits only) | Top bar "Talk on Whatsapp", footer "Chat on WhatsApp", floating button | `src/js/config.js` L3 |
| L2 | Social profile URLs (LinkedIn, Instagram, YouTube, X) | Top bar icons | `src/js/config.js` L7 · `index.html` L227 |
| L3 | Product page URLs (Campus AI, Workplace AI, Safety AI) | Header › Product dropdown | `index.html` L268 |
| L4 | Service page URLs (Camera AI, IoT – Cyber security, Enterprise AI Solution) | Header › Services dropdown | `index.html` L280 |
| L5 | Target pages for the 4 hero CTAs ("Learn about EVIRA", "Explore our expertise in cybersecurity", "Learn about our edge in custom AI development", "Talk to us about your workflows"). Until then they open the booking modal. | Hero | `index.html` L328, L335, L342, L349 |
| L6 | Blog post URLs (3) and the blog index URL | Latest insights | `index.html` L1275, L1280, L1291, L1302 |
| L7 | Footer link URLs (Product, Solution, Company columns, Privacy Policy, Terms) | Footer | `index.html` L1518 |
| L8 | Production domain (canonical, `og:url`, `og:image`, Organization JSON-LD) | `<head>` / SEO and social sharing | `index.html` L10 |
| L9 | Sitemap URL | `robots.txt` | `public/robots.txt` L4 |

## 3. Integrations

| # | Request | Affects | Where |
|---|---|---|---|
| I1 | Booking backend choice: Cal.com / Calendly / HubSpot Meetings / Webflow form | Booking modal (all CTAs) | `src/js/booking/adapter.js` L2 |
| I2 | Calendar rules: working days, holidays, slot length, hours (currently Mon–Fri 10:00–18:00 IST, 30-min slots, next working day onward) | Booking modal step 2 | `src/js/config.js` L13 |
| I3 | Newsletter provider (Webflow form / HubSpot / Mailchimp) | Footer newsletter form | `src/js/main.js` L41 |

## 4. Copy approvals

| # | Request | Affects | Where |
|---|---|---|---|
| C1 | Approve meta title and description (drafted from the brief's hero copy): **"E-Alphabits \| Smarter detections, access & workflows"** / "Camera AI for your existing cameras, PKI tokens and biometric key fobs, and custom on-premise AI for documents and workflows. Smarter across every operation." | Search results, social shares | `index.html` L6 |
| C2 | Hero: the brief says "six things" but lists four. Send the other two (word + sub-line + visual idea + CTA), or confirm four. | Hero rotator | `index.html` L318 |
| C3 | Grammar: "Does one of these **sounds** like your site?" → "sound". Kept verbatim until approved. | What we do › CTA band | `index.html` L708 |

## Already resolved (for reference)

- Product name is **EVIRA** everywhere (footer "Arjun 1.0" replaced).
- Webflow (not Framer) is the style reference.
- Mock UI labels inside the coded visuals were approved in review.
- Testimonials, "88+ detections" and Industries sections from the live site are not in the brief and were left out (spec §7 item 4).
