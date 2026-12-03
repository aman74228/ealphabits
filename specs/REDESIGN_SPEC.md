# E-Alphabits Homepage: Redesign Spec (v2)

**Why:** the client says the page feels basic, repetitive (the same 3-tab block over and over) and not premium. This version keeps the approved content but changes **how it is shown**: every section gets its own pattern, the tabs are gone, and the page reads as one editorial story with rich imagery and scroll-driven motion.

**Scope:** homepage only (`index.html`). Content stays verbatim (including the approved copy edits). Only structure, layout, imagery and motion change.
**References studied** (layout and motion only, never their copy or images): mobius.framer.website, orionix.framer.website, studiam.webflow.io, growthpilott.webflow.io, hyperframe-template.webflow.io, souva.webflow.io, filtraio.webflow.io.

---

## 1. Design DNA: the middle ground

What the 7 references share, and what we take:

| Principle | Taken from | How we use it |
|---|---|---|
| Warm neutral + near-black + **one hot accent** | GrowthPilot, Hyperframe, Souva (all orange) | Our cream / ink / orange already fits. Push the contrast: more confident dark sections, orange used sparingly as the signal colour. |
| **Big, confident type** with tight tracking | Mobius, Hyperframe, Filtraio | Larger H2s (up to ~80px), letter-spacing -0.02em, short lines. One serif-italic accent word per key heading (we already use Instrument Serif in the hero). |
| **Editorial section labels** | Hyperframe "( 01 ) About", Orionix "● OUR CLIENTS" | Every section starts with a small mono label: `( 01 )  What we do`. Gives the page structure and rhythm. |
| **No repeated component**: each section has its own pattern | All | See §3. No tabs anywhere on the page. |
| **Scroll-driven storytelling** | Studiam, GrowthPilot, Hyperframe | Text that fills in as you scroll, pinned sections, stacking cards, images that scale up. |
| **Rich photography**, often motion-blurred or duotone | Filtraio, GrowthPilot, Souva | Stock now (swap later), graded into one look; orange duotone for process imagery. |
| **Quiet chrome** | Filtraio, Orionix | A compact floating nav pill, a minimal footer with a giant wordmark. |

**Rule for the whole page:** one big element per section, generous space, at most one accent colour moment per screen.

---

## 2. Global system changes

**Tokens** (extend tokens.css; keep existing colour values)
- `--ink: #0E0E0E` (slightly deeper for the dark sections), `--cream: #EFEDEB`, `--paper: #F7F5F2` (lighter alternate), `--orange: #E8622A`, `--orange-soft: #F2783F` (on dark).
- Orange duotone treatment for selected imagery: CSS `mix-blend-mode` overlay or pre-processed in the sharp pipeline (ink shadows → orange highlights).

**Type**
- Display / H2: Neue Einstellung 500, `clamp(40px, 5.2vw, 84px)`, line-height 1.02, tracking -0.02em.
- Statement text (scroll-fill paragraphs): `clamp(26px, 2.6vw, 44px)`, line-height 1.2.
- Labels: **Geist Mono** (or JetBrains Mono) 12px uppercase, tracking 0.08em. Format `( 01 )` in orange + label in ink 60%.
- Serif accent: Instrument Serif Italic for one word in selected headings (e.g. "What does E-Alphabits *do*?"). Max one per heading, not every heading.
- Keep the client's title-case rule for headings (CSS), as before.

**Buttons:** pill shape (radius 999), as on all the references. Primary = ink or orange fill; secondary = 1px outline. Hover: the fill sweeps in from the left, and the arrow slides out and back in. Update the Enterprise AI page and the contact form so they match.

**Navigation:** replace the black top bar + full nav with a **floating compact nav pill** (Filtraio / Orionix): centred, max-width 1100, dark glass on the hero (rgba(14,14,14,0.55) + blur 16px), solid light after the hero. Logo left · Home, Product ▾, Services ▾, Industry, Company · "Book a Call" pill right. The WhatsApp link moves to the floating button, the footer and the mobile menu. Hide on scroll down, show on scroll up.

**Section rhythm:** padding 160 / 112 / 88 (desktop / tablet / mobile). Backgrounds alternate paper → ink → cream so the dark sections punctuate the page.

**Motion stack:** GSAP 3 + ScrollTrigger + SplitText + Flip, Lenis (synced). All transforms/opacity only; `gsap.matchMedia()` for reduced motion and mobile simplification.

---

## 3. Section by section

Order follows the brief. ( n ) = the label shown on the page.

### 0. Hero (keep the approved concept, make it cinematic)
- Keep: full-bleed photo per slide, one-line "Smarter [rolling serif word] Across Every Operation.", the 3s roll, the chip + sub-line + CTA per slide.
- Add:
  - Bottom meta bar (Mobius / Hyperframe): left "Ahmedabad, IN · [live local time]", centre the dots + pause ring, right "Scroll" with an animated line.
  - Three service pills under the CTA (Hyperframe "we specialise in"): Camera AI · IoT & Cybersecurity · Enterprise AI. They link to the service pages (camera/IoT pages: `#` until built).
- Images: darker, more cinematic grade; subtle grain overlay (2–3% noise) for richness.

### 1. Logos: `( Trusted by )`
- Bordered tiles in a single marquee row (GrowthPilot / Studiam): white tiles with radius 16 and 1px border, logo centred, greyscale → colour on hover. The marquee pauses on hover.
- Directly below: a **text marquee band** (GrowthPilot), full-bleed, thin top/bottom rules, slowly scrolling:
  `/ CAMERA AI   / EDGE AI   / IOT ENGINEERING   / CYBERSECURITY   / CUSTOM LLMs   / WORKFLOW AUTOMATION` (orange slashes, ink text). It reverses direction with scroll velocity.

### 2. What we do: `( 01 )  What we do`  [replaces the tabs]
- **A. Statement (scroll-fill):** H2 "What Does E-Alphabits *Do*?" on the left (sticky); on the right, the intro paragraph (approved short version) as large statement text where each word fills from ink 15% to ink 100% as you scroll (Studiam / GrowthPilot / Hyperframe).
- **B. Domains (sticky scroll-spy, Filtraio):**
  - Left column (sticky): index list `01 Camera AI` / `02 IoT & Cybersecurity` / `03 Enterprise AI`. The active item has an orange marker and ink text; the others are ink 40%. Clicking scrolls to the group.
  - Right column: three groups stacked vertically. Each group = domain title + 4 image cards in a 2×2 grid (the 12 use cases from the brief, with the coded detection overlays on top of the photos). Cards: radius 20, image zooms on hover, title + text below.
  - The active index item updates as each group passes the centre of the viewport.
  - Mobile: the index becomes a sticky horizontal pill bar at the top of the section; groups stack.
- **C. CTA band** (dark, existing copy "Does one of these sounds like your site?…") restyled: full-width ink band with a large headline left, pill button right, and a slow orange gradient orb drifting behind.

### 3. The problem: `( 02 )  The problem`  [dark section]
- Pattern: **scroll-activated statement list** (Souva services list / Hyperframe services).
- H2 at the top. Then three big rows, one per domain:
  `01  Most CCTV Records. But Nobody Watches Them Until The Incident Occurs.` (domain name as a small label above it)
- As each row reaches the centre it brightens (white 25% → 100%), its orange number lights up, and its three problem points slide open beneath it in three columns (title + text). Rows that have passed dim again but stay open on mobile.
- Thin rules between rows. No images; the drama comes from the type.

### 4. The solution: `( 03 )  The solution`
- Pattern: **horizontal expanding cards** (Studiam).
- H2 centred. Below: three tall cards in a row (height ~560).
  - The active card expands to ~64% width and shows: domain label, H3 statement, the visual (Camera AI: the before/after slider; IoT: fob + USB → laptop animation; Enterprise AI: document → fields → reviewer), the 3 steps (Sense / Understand / Act etc.) as a compact numbered row, and "See how it works" (scrolls to the matching Result card).
  - Collapsed cards (~18% each) show a vertical domain label, an icon and the card number. Hover or click expands (GSAP Flip, 0.7s). Auto-advances every 6s while in view until the user interacts.
  - Mobile: a vertical accordion; the first card is open.

### 5. Certifications: `( Recognised )`
- A minimal logo strip (Orionix client grid): 5 cells separated by thin vertical rules, logo + name + small mono caption. No boxes. Light paper background, compact (padding 96).

### 6. The result + how it works: `( 04 )  The result`  [dark section]
- Pattern: **stacked sticky cards** (Hyperframe / GrowthPilot services).
- H2 "The Result: Intelligent Operations In Motion." Then three full-width cards, one per domain, that pin and stack on top of each other as you scroll (each new card slides over the previous one, which scales to 0.95 and darkens).
- Each card (radius 28, ink-2 background with a soft orange glow):
  - Top row: domain label + lead line (H3) left; product image right (EVIRA device / fob / enterprise visual, cut out on a gradient).
  - Body (approved short copy) + **key stats** (big numbers where the brief has them: 50+ / 0 / <15 min; 36×36×10 mm / BLE 5.0 / IP54).
  - Specs as pill tags (Mobius service tags).
  - **How it works:** the 4 steps as a horizontal numbered strip along the bottom of the card (number, title, one line). The line draws when the card is active.
  - Card ids stay `how-it-works-camera-ai` / `-iot` / `-enterprise-ai` so the solution links still work.
- Mobile: no pinning; cards stack normally with the same content.
- After the stack: the existing dark CTA band ("Cameras, access, or workflows costing you more…").

### 7. One team: `( 05 )  One team, every layer`
- **A. Scroll-zoom reveal** (Orionix / Studiam / Mobius): a giant marquee line runs behind ("One Company · One Team · Owns Every Layer ·", 160px, ink 6%); in front, a centred image (engineering lab, stock) starts at 40% width and scales to full container width as you scroll, while the H2 and body fade in above it.
- **B. Layer bento** (Studiam): four cards in an asymmetric bento mixing light and dark cards: DEVICE (fob image), INTELLIGENCE (camera + edge + phone image), PLATFORM (a coded mini dashboard widget), SUPPORT (team photo with an "Engineer · online" chat chip). Each card has its tag, title line and a small UI detail. Hover lifts the card and zooms the image.

### 8. Fit check: `( 06 )  Is it right for you?`
- A two-tone split:
  - Left (paper): three "great fit" groups (Camera AI / IoT / Enterprise AI), each a heading + orange ticks drawing in.
  - Right (ink card): "Our services may not be the right fit if:" with × marks.
- Layout 7/5 columns on desktop, stacked on mobile.

### 9. Latest insights: `( 07 )  Insights`
- An **offset editorial grid** (Orionix work grid): three cards with staggered vertical offsets (0 / +80 / +40px), tall images (4:5), tag pills, title, "Read more" link with an underline draw. "Read All Blogs" is a pill button top right.
- Images get a slight parallax inside their frames.

### 10. FAQs: `( 08 )  FAQs`  [no tabs]
- Two columns: the left is sticky, with the H2, one supporting line ("Still have questions?" + "Book a Call" pill, reusing existing labels); the right holds **one accordion** with three small group headings (Camera AI · IoT & Cybersecurity · Enterprise AI), all 13 questions visible.
- Accordion: large question text (22px), + rotates into ×, height animates. JSON-LD unchanged.

### 11. Contact: `( 09 )  Contact`
- Lead-in: a giant line spanning the full width (Mobius wordmark style), revealed with a SplitText rise: "Build A Smarter *Tomorrow!*"
- Then the existing contact card (photo, chips, form), restyled with pill inputs and the pill button.

### 12. Footer
- Ink background. Top row: newsletter (existing copy). Middle: the link columns (existing). Bottom: a **giant "E-ALPHABITS" wordmark** spanning the full width (Souva / Mobius), revealed on scroll, with the copyright, policies and "Ahmedabad, IN · local time" in a thin bar under it.

---

## 4. Motion inventory (build once, reuse)

| Effect | Used in | Notes |
|---|---|---|
| SplitText line rise | All H2s | Lines rise 100% from a mask, stagger 0.08, play once |
| Scroll-fill words | §2A statement | ScrollTrigger scrub; words ink 15% → 100% |
| Sticky scroll-spy | §2B, §10 | IntersectionObserver for the active state; Lenis scrollTo on click |
| Statement list activation | §3 | Scrub brightness; points expand with height animation |
| Expanding cards | §4 | GSAP Flip; keyboard: arrows + Enter |
| Stacked pinned cards | §6 | ScrollTrigger pin per card; previous card scale 0.95 + brightness 0.6 |
| Scroll-zoom image | §7A | Scale + border-radius scrub |
| Marquees | §1, §7A, footer | Velocity-reactive direction; pause on hover |
| Image parallax | Cards, insights | yPercent ±8 inside an overflow-hidden frame |
| Magnetic pill buttons | All CTAs | Desktop only |
| Cursor label | Image cards | Small "View" pill follows the cursor over image cards (desktop only, optional) |

All of it is disabled or simplified under `prefers-reduced-motion` and on touch devices (no pinning on mobile; simple fade-ins).

---

## 5. Imagery (stock now, swap later)

- Unsplash, self-hosted, same grading pipeline, logged in IMAGE_SOURCES.md.
- Look: cinematic, dark, industrial-modern, motion blur where it suits; orange duotone for the Result card backgrounds and the What-we-do group headers.
- Needed: 4 hero images (existing), 12 use-case photos (existing + replace weak ones), engineering-lab hero for §7A, team photo, an abstract orange motion-blur texture (for the dark sections and CTA bands), 3 insight images (existing).
- E-Alphabits' own products (fob, EVIRA device, PKI token) stay their own images.

---

## 6. Acceptance

- No tab component anywhere on the homepage. Every section uses a different pattern from the one before it.
- All content is in the static HTML (scroll-spy groups, expanding cards, stacked cards and the FAQ are all visible without JS).
- 60fps scrolling on a mid-range laptop; Lighthouse mobile ≥ 85 (the motion budget is higher now); CLS < 0.05; zero console errors; Axe clean.
- Reduced motion: everything readable, no pinning.
- Mobile reviewed as a first-class layout, not a squeezed desktop.
