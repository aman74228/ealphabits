# E-Alphabits — Homepage Rebuild: Build Spec

> Single source of truth for Claude Code. Content, section order and behaviour follow the client brief (`reference/client-brief.docx`) **strictly**. Visual style (colours, fonts, buttons, radius) matches the current live site. Do not invent copy, sections or stats.

- **Live site (style source):** https://ankits-stupendous-site-e98e2f.webflow.io/
- **Client brief:** `reference/client-brief.docx` (all copy below is taken from it, verbatim)
- **Reference screenshots:** `reference/01–12-*.png`. Several are from *other* sites (BetterUp, product mockups). Use them for **layout and structure only**. Never copy their fonts, colours or images.

---

## 1. Tech stack

| Concern | Choice | Why |
|---|---|---|
| Build | **Vite + plain HTML / CSS / vanilla JS (ES modules)** | All copy must be in static HTML (SEO/AI-readability rule in the brief). Easy to port back into Webflow later. |
| Animation | **GSAP 3 + ScrollTrigger** (+ `SplitText` if available, otherwise a small custom splitter) | Brief asks for GSAP. All GSAP plugins are free now. |
| Smooth scroll | **Lenis**, synced to ScrollTrigger | Premium feel. Must stay disabled when `prefers-reduced-motion`. |
| CSS | One `tokens.css` (custom properties) + one CSS file per section. No Tailwind. | Keeps it portable and readable. |
| Icons | Inline SVG only | No icon fonts. |

**Folder structure**
```
/index.html
/src/styles/{tokens.css, base.css, components.css, sections/*.css}
/src/js/{main.js, lenis.js, hero-rotator.js, tabs.js, modal-booking.js, animations/*.js}
/public/fonts/  (Neue Einstellung woff2)
/public/images/ (downloaded copies of the site's assets)
/reference/     (brief + screenshots — do not ship)
```

**Non-negotiables**
- Semantic HTML: one `<h1>` (the hero), `<h2>` per section, `<h3>` per tab panel/card.
- **Every tab panel and every hero slide is in the HTML at load.** Inactive ones are hidden with CSS/ARIA (`hidden` only after JS initialises, or `aria-hidden` + visual hide), never fetched or injected by JS.
- Tabs follow the WAI-ARIA tabs pattern (`role="tablist"`, `tab`, `tabpanel`, arrow-key navigation).
- `prefers-reduced-motion: reduce` → no rotation autoplay, no parallax, instant fades.
- Lighthouse targets: Performance ≥ 90 (mobile), Accessibility ≥ 95, SEO 100. CLS < 0.05.
- Breakpoints: 1440 (design), 1200, 991, 767, 479. Mobile-first CSS.

---

## 2. Design tokens (extracted from the live site)

### Colours
```css
:root {
  --bg-cream:      #EFEDEB;  /* body background (rgb 239,237,235) */
  --bg-white:      #FFFFFF;  /* alternating sections, cards */
  --bg-soft:       #F3F4F2;  /* subtle panels */
  --ink:           #131313;  /* headings, primary buttons, footer bg */
  --ink-2:         #1B1B1B;  /* nav links */
  --text:          #4E4E4E;  /* body copy (most-used colour on site) */
  --text-muted:    #5F6166;
  --text-light:    #AFAFAF;  /* footer secondary, captions */
  --orange:        #E8622A;  /* brand accent: rotating words, stats, highlights */
  --orange-tint:   rgba(232, 98, 42, 0.15); /* hero radial rings, soft fills */
  --border:        #D7D7D7;
  --border-soft:   rgba(0, 0, 0, 0.08);
  --whatsapp:      #49F43D;  /* "Talk on Whatsapp" on black top bar */
  --on-dark:       #FFFFFF;
}
```

### Typography
| Role | Font | Size / line-height | Weight | Colour |
|---|---|---|---|---|
| H1 hero | Neue Einstellung | 68 / 84px (clamp 40→68) | 500 | `--ink`, rotating word `--orange` |
| H2 section | Neue Einstellung | 60 / 72px (clamp 34→60) | 400 | `--ink` |
| H3 large | Neue Einstellung | 36 / 44px | 400 | `--ink` |
| H3 small / card title | Neue Einstellung | 19–20 / 24px | 500 | `--ink` |
| Big stat | Neue Einstellung | 112 / 78px | 400 | `--orange` |
| Eyebrow (e.g. "● What We Do") | Open Sans | 18px | 400 | `--ink`, preceded by a 12px black dot |
| Body | Open Sans | 16 / 24px | 400 | `--text` |
| Nav / small UI | Open Sans | 14px | 500 | `--ink-2` |
| Buttons | Open Sans | 16 / 24px | 600 | — |

**Font files** (self-host; download to `/public/fonts/`, `font-display: swap`, preload Regular + Medium):
```
https://cdn.prod.website-files.com/6a9fa47d50e8a03894c58501/6aa0ee57612a4eef8197a730_NeueEinstellung-Regular.woff2   (400)
https://cdn.prod.website-files.com/6a9fa47d50e8a03894c58501/6aa0ee5716eda4f4f4a6dd06_NeueEinstellung-Medium.woff2    (500)
https://cdn.prod.website-files.com/6a9fa47d50e8a03894c58501/6aa0ee579465b77c65744439_NeueEinstellung-SemiBold.woff2  (600)
https://cdn.prod.website-files.com/6a9fa47d50e8a03894c58501/6aa0ee579465b77c65744435_NeueEinstellung-Bold.woff2      (700)
```
Open Sans 400/500/600/700 from Google Fonts (or self-host via `@fontsource/open-sans`).

### Components
- **Primary button:** bg `--ink`, text white, radius 12px, padding 8px 24px (min-height 44px for touch). Hover: bg `--orange`, 250ms.
- **Secondary button:** transparent, 1px `--ink` border, text `--ink`, radius 12px. Hover: bg `--ink`, text white.
- **Cards:** bg white, radius 16–20px, 1px `--border-soft`, no heavy shadows.
- **Tabs (3 equal widths):** pill/segmented control. Active = `--ink` bg + white text; inactive = transparent + `--ink`. Animated sliding indicator (GSAP or FLIP).
- **Header:** black top bar (social icons + "Talk on Whatsapp" in `--whatsapp`) → cream nav bar: logo left; Home / Product ▾ / Services ▾ / Industry / Company centre; "Book a Call" primary button right. Sticky; hides on scroll down, returns on scroll up.
- **Section rhythm:** alternate `--bg-cream` and `--bg-white` as on the live site. Container max-width 1200px, side padding 24px (mobile 20px). Vertical padding 120px desktop / 72px mobile.

---

## 3. Assets (reuse from the live site; download into `/public/images/`)

Base A = `https://cdn.prod.website-files.com/6a9fa47d50e8a03894c58501/`
Base B = `https://cdn.prod.website-files.com/6a9fa47f50e8a03894c5856e/` (blog thumbnails)

| Use | File (append to base) |
|---|---|
| Logo (SVG) | A `6aa3aa5c33c867dd055d4fc9_Ealphabits%20logo%20black%20svg.svg` |
| Logo (PNG, footer/white) | A `6a9fdd552f074cc0c2174c6c_logo-ealphabits-1.png` |
| Camera AI hero/visual | A `6ab4c2078ff8a09d60e7133c_hero-section-camer-ai.png` |
| IoT / key fob visual | A `6ab4c2073c4525394956bedf_hero-section-iot-cyber-security.png` |
| Enterprise AI visual | A `6ab4c20622011f35ab76001d_hero-section-enterprise-ai.png` |
| Camera AI (secondary) | A `6ab4c78fb9de344fa06b6ea1_innovated-camera-ai.png`, A `6acf43a21fc85477236208f7_what-we-do-camera-ai.jpeg` |
| IoT (secondary) | A `6ab4c78d655ed43be06efdf4_innovated-iot-cyber-security.png`, A `6ab4c89400928580112a3ef1_what-we-do-iot-cyber-security.png` |
| Enterprise AI (secondary) | A `6ab4c78d8ff8a09d60ea4d97_innovated-enterprise-ai.png`, A `6ab4c894f86325f4936c126d_what-we-do-enterprise-ai-solution.png` |
| Industry visual | A `6ae1b9b4fa908fb5fd951096_home-page-industry-.png` |
| Cert: NVIDIA Inception | A `6aa141fed936759c897cdd32_NV_Inception_Program_Logo_NV_Inception_Logo_H_CMYK-1080x662.png.webp` |
| Cert: Startup India | A `6aa14200e831524110a69fe7_gov-login-img.png` |
| Cert: ISO 27001 | A `6aa141fee831524110a69eee_a1242dc6-622c-4d3d-a341-4a2fed287b65-1000x1000-mSUuJGUjgIghTPEjJrBkDVeJOCZFXsNyKS4HFhGt.webp` |
| Cert: ISTQB | A `6aa141fd7661b035629a29ce_logo_istqb.webp` |
| Cert: DevOps | A `6aa1420099b954d32af20e2f_twitter_thumb_201604_image.png` |
| Blog 1–3 thumbnails | B `6aa157de39e9d57bd04b11fb_2151039341.jpg`, B `6aa157cd12c100625572ca54_2150671605.jpg`, B `6aa1585f06353a79746636b6_2149036893.jpg` |

**Client logos (A):**
`6ac8843e5522d5773f74b17f_Zylitix-logo-%201.png`, `6ac8843ecd5d5b9804db8bc6_ucs-logo%201.png`, `6ac8843e47b2a8fdeac9d766_Sundaramtech-logo%201.png`, `6ac8843da48dd510ded159db_Flo%20mobility-logo%201.png`, `6ac8843d8c8a6f98f25ad999_Graciasit-logo%201.png`, `6ac8843c98c8a7dcb92dcf04_guhilot-logo%201.png`, `6ac8843ca24b03c201be0722_Heliumlearn-logo%201.png`, `6ac8843c346974fa55e4167e_ntc%20big%20logo%201.png`, `6ac8843c821ae4106befc853_KMSLogo%201.png`, `6ac8843ca48dd510ded159b0_Jprwebs-logo%201.png`, `6ac8843c706241158a9d1c61_Jisa%20softtech-logo%201.png`, `6ac8843ce108c9391ceee4a4_impact_tech_lab_logo%201.png`, `6ac8843ca5cef9e4cd7743d3_manektech-logo%201.png`, `6ac8843d9515caf971785140_grannydr_logo%201.png`

**Image rules**
- Client said: **no stock images.** Build the hero and card visuals as **coded UI compositions** (HTML/CSS/SVG overlays such as detection boxes, labels, highlighted document lines, ring animations) on top of the existing product images above. Reuse images across sections where needed.
- Convert to AVIF/WebP with `<picture>`, explicit `width`/`height`, `loading="lazy"` except the first hero visual (`fetchpriority="high"`).
- Where no suitable image exists, build a clean coded mockup (e.g. a document page, reviewer workspace, phone setup screen) in the brand palette. Leave a `<!-- TODO: replace with real screenshot -->` comment.

---

## 4. Page structure (in this exact order)

### 4.0 Header
As in §2 Components. Nav items and dropdown contents as on the live site (Product: Campus AI, Workplace AI, Safety AI; Services: Camera AI, IoT – Cyber security, Enterprise AI Solution). "Book a Call" opens the **booking modal** (§5).

---

### 4.1 Hero — "Talk about the visitor"
Goal: the right visitor decides in under 20 seconds. Layout inspiration: `reference/02` (communication only, not visual style). Current hero for comparison: `reference/01`.

**H1 (three parts):**
`Smarter` + **[rotating word, orange, large]** + `across every operation.`

The fixed words never move. Only the middle word swaps.

| # | Rotating word | Sub-line | Visual | CTA |
|---|---|---|---|---|
| 1 | **detections** | EVIRA transforms your existing cameras into intelligent eyes for safety, security, production quality, and operational counts, while delivering instant alerts. | Drilling-rig camera frame with an orange detection box labelled "NO SAFETY GLOVES" | Learn about EVIRA |
| 2 | **access** | We are experts in building PKI tokens and key fob devices, with FIPS and FIDO certifications. A granted password or card ≠ accessibility approved. | Key fob on cream background, with a thin ring animation around the touch sensor | Explore our expertise in cybersecurity |
| 3 | **documentation** | Deploy custom AI on-premises with zero maintenance overhead. It reads your documents, extracts key information, and verifies compliance with your rules. | A document page with highlighted lines and an evidence tag | Learn about our edge in custom AI development |
| 4 | **workflows** | Custom LLMs, trained on your data, flow through your workflows, apply your business rules, and deliver results. All customized for your operations. | Reviewer workspace beside a highlighted PDF | Talk to us about your workflows |

**Behaviour**
- Word changes every **4.5s** with a **vertical slide** (BetterUp-style: outgoing word slides up and fades, incoming slides up from below, with a mask). Use a GSAP timeline; the rotating slot's width animates smoothly between word widths so the trailing fixed text glides rather than jumps.
- Sub-line and visual **cross-fade** in sync with the word.
- **Pause** on hover, focus or tap. **Dots** (4) below to jump to any slide; active dot shows a progress fill for the 4.5s timer.
- **All four slides are in the HTML** (word, sub-line, visual, CTA). Inactive slides are visually hidden but readable by crawlers. Do not render them with JS.
- Visual animations: rig frame → detection box draws in (stroke), label types on. Fob → thin orange ring pulses around the sensor. Document → lines highlight one by one, evidence tag pops in. Workspace → PDF highlight sweeps, reviewer panel ticks "Accepted".
- Keep the live site's soft orange radial ring background (`--orange-tint`) behind the visual.
- Hero CTAs open the booking modal unless a target page exists (see §7).
- Reduced motion: show slide 1 static, dots still work.

---

### 4.2 Client logos
Same logo strip as the live site, **remove the "Trusted by Our Client" title** (`reference/03`). Infinite horizontal marquee (GSAP, pause on hover), greyscale → colour on hover. Logos in HTML with `alt` = company name.

---

### 4.3 What does E-Alphabits do? — "Build trust"
Layout reference: `reference/04` (title left / intro right, row of image cards below).

**H2:** What does E-Alphabits do?

**Intro:** E-Alphabits helps industries fix safety lapses, fire risks, unauthorized entry, and operational inefficiencies before they escalate into costly problems. Guided by the mantra "Fix before it costs more!", E-Alphabits uses camera AI to detect issues in real time, implements IoT and cybersecurity solutions to secure access, and leverages enterprise AI to automate complex workflows. We aim to help you identify risks early, act fast, and fix problems before they become costly.

**Three equal tabs:** Camera AI · IoT & Cybersecurity · Enterprise AI. Each tab shows **4 cards** (image on top, title + text below).

**Camera AI**
- **Oil and gas:** Missing gloves are detected instantly on rigs, with video clips saved for HSE compliance and training.
- **Manufacturing:** Early fire detection in timber bays prevents smoke from spreading, improving plant safety and minimizing downtime.
- **Logistics and ports:** Automated number plate recognition at entry gates controls site access and captures real-time traffic data.
- **Power and critical sites:** Instant alerts are triggered for intruders at fence lines, and any camera tampering is immediately flagged to security teams.

**IoT and Cybersecurity**
- **Enterprise IT:** Biometric key fobs verify users on-device, eliminating shared passwords.
- **Banking and finance:** Private keys stay in the chip. Every transaction is signed securely on the device.
- **Government and public sector:** PKI tokens keep keys inside hardware and integrate with existing PKI systems.
- **Healthcare:** PIN-protected tokens secure staff logins on shared systems, with no drivers needed.

**Enterprise AI**
- **Healthcare:** Every medical code is automatically linked to its original source, streamlining compliance and reference across 1,000+ PDFs.
- **Tax and accounting:** Custom AI transforms complex tax forms into structured data fields, while automation expedites and completes returns with accuracy.
- **Insurance:** Claims are checked automatically against your custom rules and routed for final human approval. It boosts efficiency and reduces errors.
- **Legal and compliance:** Key clauses are extracted from every contract, with obligations continuously tracked and managed long after signing.

Card images: coded overlays on existing images (e.g. glove detection box, fire/smoke bounding box, ANPR plate readout, fence-line intrusion alert; fob/token UI; document extraction UI).

**CTA band (end of section):**
- **H2:** Does one of these sounds like your site? Tell us what keeps going wrong.
- **Button:** Tell us the problem → booking modal

Animation: on tab switch, outgoing cards fade/slide down (stagger 0.06s), incoming fade/slide up. Cards have a gentle image zoom on hover. On mobile, cards become a horizontal swipe row with scroll-snap.

---

### 4.4 The problem
Layout reference: `reference/05` (headline, then 3 columns with an orange top border).

**H2:** The problem: Businesses lose time, safety, and trust.

Three tabs (same tab component). Each panel = H3 + 3 points (bold title + text).

**Camera AI** — H3: *Most CCTV records. But nobody watches them until the incident occurs.*
- **Nobody is watching.** By the time footage is reviewed, the damage has already been done.
- **Too many feeds, too few eyes.** Hundreds of streams cannot be monitored by an operator in real time.
- **Evidence, not prevention.** Passive CCTV explains what happened. It never stops incidents from happening.

**IoT and Cybersecurity** — H3: *Passwords, PINs, and cards feel secure until the safety protocols are breached.*
- **Lack of transparency in access.** When multiple people share a login on one terminal, accountability disappears
- **Cards get lost and lent.** A card proves the card, not the identity of the user.
- **Software keys can be copied.** Keys stored in software are vulnerable, while hardware-bound keys stay secure.

**Enterprise AI** — H3: *Documentation-heavy tasks and complex workflows consume hours.*
- **Hours go into reading and re-keying.** Teams spend heavy time and manpower on documents that follow the same rules every day.
- **Your data and rules are unique.** Every business is unique, with its documents, processes, and accumulated knowledge.
- **Generic AI is broad and costly.** Off-the-shelf solutions may offer unnecessary features and expenses that many projects don't need.

Animation: orange top borders draw left→right on reveal (scaleX), text staggers in.

---

### 4.5 The solution
Layout reference: `reference/06` (headline, before/after visual, 3 step cards with orange top border).

**H2:** The solution: We add intelligence to everything you run.

**Camera AI** — H3: *Your existing cameras, now powered by AI. They understand what they see.*
Visual: "Before / After" pair of camera frames ("CAM 04 · LIVE"). Before = plain feed. After = orange detection box + label. Animate the box drawing in on reveal.
- **Sense.** Every frame of live video is analyzed for relevant activity.
- **Understand.** Events, risks, and anomalies are detected in real time.
- **Act.** Alerts and actionable analytics are instantly delivered to your team.
- CTA: **See how it works**

**IoT and Cybersecurity** — H3: *Key fob and USB token. Secure identities, control access, and protect digital transactions.*
Visual: key fob + USB token with an animated connection line (BLE / USB) to a laptop.
- **Connect.** Attach the key fob or USB token to your computer via Bluetooth or USB.
- **Authenticate.** Use your fingerprint on the key fob or enter a secure PIN on the USB token to verify your identity.
- **Protect.** Create and use cryptographic keys within the secure element to sign, encrypt, and safeguard your sensitive data.
- CTA: **See how it works**

**Enterprise AI** — H3: *Your documents, read and checked by AI. A person signs off.*
Visual: document → extracted fields → reviewer "Accept / Reject / Correct" panel.
- **Read.** Custom AI extracts what matters from your documents.
- **Check.** Results are validated against your policies and business rules.
- **Sign off.** Experts accept, reject, or correct results, each of which is linked to supporting evidence.
- CTA: **See how it works**

**"See how it works" behaviour:** smooth-scroll (Lenis) to the **How it works** block inside §4.7 **and activate the matching tab there** (Camera AI → Camera AI, etc.). Update the URL hash (`#how-it-works-camera-ai` etc.) so it's linkable.

---

### 4.6 Trusted. Certified. Recognised. — keep as is
Keep the existing section here (`reference/07`): 5 cards: NVIDIA (INCEPTION), Startup India (DPIIT), ISO 27001 (INFORMATION SECURITY), ISTQB (CERTIFIED), DevOps (CERTIFIED). Same styling as the live site. Subtle stagger reveal.

---

### 4.7 The result
Layout reference: `reference/08` (headline + body left, spec tiles right) and `reference/09` (four numbered steps with phone/screen mockups).

**H2:** The result: Intelligent operations in motion.

Three tabs. Each panel = lead line + body + spec tiles (2-col grid) + **How it works** (4 numbered steps).

**Camera AI**
- Lead: *Your cameras + our AI layer = see how smart they can become.*
- Body: Most sites already have IP cameras that only record. Our edge device plugs into them and adds AI, enabling real-time detection of people, vehicles, and events, and sending instant alerts as they happen. Every AI model runs locally, ensuring detection and alerts continue even if the internet goes down.
- Spec tiles: 50+ AI algorithms · 0 cameras replaced · All inference on the device · Industrial-grade, passively cooled (no fan, no noise) · Gigabit Ethernet · 2× USB-A · HDMI out · Wi-Fi / BLE · DC12V · Alerts via WhatsApp, two-way audio, BLE speakers and PA systems · Offline alerts · tampering alerts · wire-cut detection · Multi-camera, multi-site
- **How it works: live in under 15 minutes**
  1. **Set up EVIRA.** Plug in power and connect the LAN cable.
  2. **Select the algorithms.** Choose from 50+ AI detections for people, vehicles, or events.
  3. **Connect your cameras.** EVIRA finds and verifies every camera stream automatically.
  4. **Get instant alerts.** Receive alerts on WhatsApp, speakers, and PA systems, even offline.

**IoT and Cybersecurity**
- Lead: *Modern infrastructure and operations demand security beyond passwords, cards, or basic biometrics.*
- Body: We build custom PKI tokens and key fob devices around your security needs. Take a biometric key fob (36×36×10 mm) as an example. Your fingerprint is matched on the device, and it proves who you are over Bluetooth to unlock a laptop, a VPN, a door or a vehicle. Your fingerprint and keys never leave the device.
- Spec tiles: Fingerprint matched on the device, template never uploaded · Private key generated inside the secure element, non-exportable · BLE 5.0 with signed OTA updates · ECC P-256, RSA-2048, AES-128 · Li-Po battery, USB-C Charging · Moulded ABS Enclosure, IP54
- **How it works**
  1. **Connect.** Pair the key fob over Bluetooth or plug in the PKI token via USB.
  2. **Authenticate.** Verify your identity using a fingerprint on the key fob or a PIN on the PKI token.
  3. **Generate and secure keys.** Create cryptographic keys and store them securely inside the device's protected chip.
  4. **Sign and protect.** Digitally sign documents, authenticate applications, and encrypt sensitive data with secure cryptographic operations.

**Enterprise AI**
- Lead: *Show us your complex workflows. We will make them smarter.*
- Body: Some processes consume time and people because they depend on documents, rules, and repeated handoffs. Reading, checking, re-keying, filing, routing. We build custom LLM and AI automation around your data, your rules, and your systems, so your team spends more time on decisions.
- Spec tiles: Custom LLM and AI automation, built around your data · OCR, schema-driven extraction, and confidence scoring · Results checked against your domain rules · Every result links to the page and section behind it · A person accepts, rejects or corrects, and feedback improves accuracy · Connects with your existing applications · On-premise or private-cloud deployment · Approval routing and audit logs
- **How it works**
  1. **Understand.** We begin by analyzing your business problems, data, and workflow.
  2. **Build.** Our team develops a custom LLM or AI solution to meet your requirements.
  3. **Integrate.** The solution connects with your current applications, documents, and processes.
  4. **Automate.** AI handles routine tasks, while people stay in the loop where needed.

**How-it-works animation:** numbered orange circles + connecting line. On scroll, the line fills left→right (ScrollTrigger scrub) and each step's mockup rises in as the line reaches it. Step mockups are coded screens (setup app for Camera AI, pairing/PIN screens for IoT, pipeline cards for Enterprise AI). Give each How-it-works block an id: `how-it-works-camera-ai`, `how-it-works-iot`, `how-it-works-enterprise-ai`.

Spec tiles: light grey tiles (`--bg-soft`), stagger in. Animate the "50+" and "0" as count-ups.

**CTA band (end of section):**
- **H2:** Cameras, access, or workflows costing you more than they should? Talk to the engineers who can fix it.
- **Button:** Talk to our engineers → booking modal

---

### 4.8 One company, one team, owns every layer
Layout reference: `reference/10` (title left / body right, large banner visual, 4 image cards below with title + line).

**H2:** E-Alphabits. One company, one team, owns every layer.

**Body:** From hardware and firmware to AI, applications, and cloud, every component is designed, developed, and deployed by our in-house team in Ahmedabad. You get a complete solution, delivered as a seamless package.

**4 cards (each with a relevant image/screenshot, per client note):**
- **DEVICE** — Hardware engineered as a unified product
- **INTELLIGENCE** — AI solutions built and optimized for your devices
- **PLATFORM** — A single platform that connects all devices
- **SUPPORT** — Direct help from the engineers who built your solution

Show the label (DEVICE etc.) as a small black tag on the image, as in the reference. Banner: subtle scroll parallax. Cards: stagger reveal + hover lift.

---

### 4.9 Are E-Alphabits' services right for you?
Layout reference: `reference/11` (3 columns with orange top border + orange ticks, grey "not for you" panel underneath).

**H2:** Are E-Alphabits' services right for you?

**Camera AI is a great fit if:**
- You already have IP cameras across one or more sites.
- You want actionable alerts instead of manually reviewing footage.
- You want to add AI capabilities to your existing cameras without replacing them.

**IoT and Cybersecurity can help when:**
- Shared logins, lost access cards, or copied keys create security concerns.
- You need a connected device built around your operational and security requirements.

**Enterprise AI is ideal if:**
- Document-heavy, rule-based processes take up hours of your team's time every week.
- You want AI to handle the repetitive work so your people can focus on reviewing results and making decisions.

**Our services may not be the right fit if:** (grey panel)
- You are looking for new cameras supplied as part of a standard package. We work with your existing compatible cameras.
- You need an off-the-shelf SaaS tool with no customization or development.
- You want a one-size-fits-all product rather than a solution built around your operational needs.

Animation: ticks draw in (SVG stroke) one by one.

---

### 4.10 Final CTA — See your use case in action
Layout reference: `reference/12` (centred headline, line, two buttons on a rich background). Use `--ink` background with a slow-moving orange gradient glow (CSS/GSAP), not the reference's colours.

- **Headline:** See your use case in action.
- **Line:** Discover how Camera AI, IoT, or Enterprise AI can work with your existing systems, workflows, and operational requirements.
- **Buttons:** Book a Consultation (primary, white bg / ink text on dark) → booking modal · Watch the Demo (outline white) → video modal (placeholder video URL, see §7)

---

### 4.11 Latest insights
**H2:** Latest insights
Reuse the 3 blog cards from the live site (thumbnail, title, excerpt, "Read More") + "Read All Blogs" link:
1. How Camera AI Detects Tampering and Prevents Critical Surveillance Blind Spots — A sticker over the lens, a can of spray paint or a single cut wire can blind a camera in seconds...
2. How Custom LLM Solutions Are Transforming Banking and Financial Services — Loan files, KYC documents, customer records, compliance guidelines and internal policies...
3. How Custom LLM Solutions Are Transforming Medical Records and Insurance Claims — Medical records, claim documents, policy files and disease codes still get read, cross-checked...

---

### 4.12 FAQs
**H2:** FAQs
Three tabs (Camera AI · IoT and Cybersecurity · Enterprise AI). Each tab shows its accordion. One item open at a time; height animates with GSAP; `+` icon rotates to `×`. Use `<details>/<summary>` or button + region with `aria-expanded`. **Add FAQPage JSON-LD** with all 13 Q&As.

**Camera AI**
1. **Do I need to replace my CCTV cameras?** No. EVIRA works with the IP cameras you already have. There is no need to replace any hardware or rewire your site, so you can add intelligence to your current setup without a major installation project.
2. **Does it need internet?** No. The AI models run directly on the device, so detection and alerting keep working even if your internet connection drops. Your security coverage does not depend on connectivity.
3. **How long does the setup take?** Setup is quick. The typical time from unboxing the device to your first detection is under 15 minutes.
4. **How many cameras can one device handle?** A single EVIRA device can handle 15 to 25 cameras, depending on your configuration. For example, if your site has 300 CCTV cameras, you will need roughly 15 to 20 devices. The exact number depends on factors such as camera resolution, frame rate, and the types of detection you need to run. After studying your site, our engineer will recommend the right number of EVIRA devices for your needs.
5. **Where is our footage stored?** Video is processed on site, so it is analyzed where it is captured. Clips and event history are kept in a central, auditable record, so you can review what happened and when, with a clear trail of access.

**IoT and Cybersecurity**
6. **Where does my fingerprint go?** Nowhere. Your fingerprint is matched on the device itself and is never uploaded to a server or the cloud, so your biometric data stays with you.
7. **Can the keys be copied?** No. The private key is generated inside the secure element, and it cannot be exported. Because the key never leaves the chip, it cannot be duplicated or extracted.
8. **How does it connect?** It depends on the device. The KeyFob connects over Bluetooth Low Energy, and the PKI token connects over USB-C.
9. **Can you build a custom device?** Yes. We build custom devices end to end, covering hardware, firmware, mechanical design and cloud, so one team can take you from concept to a working product.

**Enterprise AI**
10. **Which processes suit AI automation?** Processes that are document-heavy, rule-bound, and repetitive are the best fit. Common examples include claims, KYC, coding, contract review, and invoice processing, along with the workflows around them.
11. **Do we have to share our data with public AI platforms?** Not necessarily. Solutions can run on-premises or in your private cloud, so your data can stay within your own environment and under your control.
12. **Does a person stay in the loop?** Yes. Human experts review the AI's output and can accept, reject or correct each result. Every result links back to its supporting evidence, so reviewers can verify it quickly and with confidence.
13. **Is it only for documents?** No. Documents are a common starting point, but the offering also includes AI agents, knowledge systems and workflow automation. You can begin with a document process and extend from there.

---

### 4.13 Footer + live chat
Keep the live site footer **as is** (bg `--ink`, white text, `--text-light` secondary):
- Newsletter block: "Engineering Essays in Your Inbox." + line + email + Subscribe.
- About line: Crafted in Ahmedabad. Trusted in production. We engineer real-time computer vision, edge IoT systems and custom LLM agents — the kind that stay shipped, not shelved. Since 2022.
- Columns: **Product** (Camera AI, IoT Engineering, AI Automation, All Services) · **Solution** (Campus AI, Workplace AI, Safety AI, EVIRA, Saarthi 1.0) · **Company** (About Us, Insights & Blog, Field Deployments, Book a Consultation, Chat on WhatsApp, Contact Us)
- Bottom: Privacy Policy · Terms and Conditions · Copyright © 2026. All Rights Reserved. EALPHABITS.

**Live chat:** keep the same as the existing site (WhatsApp entry point: top bar "Talk on Whatsapp" + "Chat on WhatsApp"). Add a floating WhatsApp button bottom-right. Put the number in one config constant (see §7).

---

## 5. Booking modal (global)

**Every CTA button on the page opens this modal**, except "See how it works" (scroll), "Read More / Read All Blogs" (links) and "Watch the Demo" (video modal).

- Fields: **Name**, **Company**, **Email**, **Phone** (with country code, default +91), then a **calendar + time-slot picker**.
- Step 1: details. Step 2: pick a date (next 30 days, weekends disabled) → available 30-min slots (10:00–18:00 IST, shown in visitor's local time with IST noted). Step 3: confirmation screen.
- Pass a hidden `source` field = which CTA was clicked (e.g. `hero-detections`, `problem-cta`) for lead attribution.
- Validation inline, accessible errors, focus trapped in modal, ESC closes, focus returns to trigger. Body scroll locked (pause Lenis).
- Submission: post to a single `submitBooking()` adapter. For now log to console + show success. Leave clear hooks for Cal.com / Calendly / HubSpot / Webflow form (see §7).
- Animation: backdrop fade, panel scales from 0.96 + fades, steps slide horizontally.

---

## 6. Motion system (GSAP)

- Default ease `power3.out`; durations 0.6–0.9s for reveals, 0.35s for UI.
- Standard section reveal: H2 lines split and rise (y: 40 → 0, stagger 0.08), body fades up, then cards stagger. `ScrollTrigger start: "top 80%"`, play once.
- Tabs: shared sliding indicator; panel content swaps with a 0.3s out / 0.45s in stagger. Panel height animates to avoid layout jumps.
- Buttons: magnetic hover (subtle, desktop only), arrow nudges.
- Sticky header hide/show on scroll direction.
- One `gsap.matchMedia()` setup: lighter effects under 768px; no motion with reduced-motion.
- Clean up ScrollTriggers on tab change (`ScrollTrigger.refresh()` after height changes).
- No animation should delay content visibility by more than 300ms. Text must be readable with JS disabled.

---

## 7. Open items — confirm with client (use placeholders until then)

1. **Hero says "six things" but lists four** (detections, access, documentation, workflows). Build 4. Ask for the other 2.
2. ~~**Product name**~~ **RESOLVED:** the product name is **EVIRA** everywhere, per the client brief. Footer "Solution" column uses "EVIRA" instead of "Arjun 1.0". No "Arjun" anywhere on the page.
3. **CTA destinations:** "Learn about EVIRA", "Explore our expertise in cybersecurity", etc. Are there target pages? Until confirmed, hero CTAs open the booking modal with `source` set.
4. **Testimonials ("Leaders Say") and the 88+ detections / Industries sections** from the live site are **not in the brief**, so they are removed. Confirm.
5. **Grammar in client copy:** "Does one of these **sounds** like your site?" should be "sound". Kept verbatim for now.
6. **WhatsApp number, social links, blog URLs** are `#` on the live site. Need real values. Keep in `src/js/config.js`.
7. **Booking backend:** Cal.com / Calendly / HubSpot / Webflow? Calendar slots and timezone rules.
8. **"Watch the Demo"** video URL.
9. **IoT "How it works"** references "brochure page 27". Need that brochure page for the step visuals.
10. **Platform:** **CONFIRMED** the existing site is built in **Webflow**, not Framer. Treat the Webflow site as the reference for current styles and assets. (Still open: final hosting as static HTML vs. porting back into Webflow.)

---

## 8. Definition of done

- [ ] Sections in the exact order of §4, all copy verbatim from the brief.
- [ ] Every hero slide, tab panel and FAQ is present in the static HTML (check with JS disabled / `view-source`).
- [ ] Colours and fonts match §2; Neue Einstellung self-hosted and loading.
- [ ] Hero rotates every 4.5s with vertical slide; pauses on hover/focus/tap; dots jump.
- [ ] "See how it works" scrolls to the right How-it-works block and opens the matching tab.
- [ ] Every CTA opens the booking modal with name, company, email, phone + calendar slots.
- [ ] Keyboard-only walkthrough works (tabs, accordion, modal, rotator).
- [ ] Reduced-motion mode verified.
- [ ] Responsive at 1440 / 1200 / 991 / 767 / 479 with no horizontal scroll.
- [ ] Lighthouse mobile: Perf ≥ 90, A11y ≥ 95, SEO 100. Meta title/description, OG tags, Organization + FAQPage JSON-LD.
