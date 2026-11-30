# Prompt for Claude Code: service pages

Copy everything in this kit into the repo at `/specs/service-pages/` (the 4 spec files + `reference/`). Then paste:

---

New scope: three service pages, built in the same project and design system as the homepage. The client wants to review the Enterprise AI page on **1 Dec at 3:00 PM IST**, so it has priority.

Read these fully before writing code:
1. /specs/service-pages/SPEC_SHARED.md (rules, shared components, icons, type scale, motion)
2. /specs/service-pages/SPEC_ENTERPRISE_AI.md
3. The images in /specs/service-pages/reference/enterprise-ai/ (layout only; they're blue-themed, restyle in our brand)
Skim SPEC_IOT.md and SPEC_CAMERA_AI.md now too, so the shared components you build will fit all three pages.

Rules:
- Same tokens, header, footer, booking modal, tabs, accordion and motion presets as the homepage. Do not fork them.
- Copy verbatim from the specs. Leave out any label that appears only in a reference image.
- One icon set (Lucide, stroke 1.5) with the icon-tile style from SPEC_SHARED §2, identical on every page.
- All tab, stepper and accordion content in static HTML. Every booking-type button opens the booking modal with the data-source given in the spec.
- If the homepage hero headline fix (fixed-width word stack, BetterUp mechanic) isn't finished, finish and push it first.

Order:
- **Step 1:** convert to a Vite multi-page build; add the type-scale tokens and motion presets from SPEC_SHARED; build the shared components (split hero, CTA band ×3 variants, icon card, step explorer, process row, vertical tab panel, FAQ list); update the header Services links. Keep the homepage working: re-run its checks.
- **Step 2:** build enterprise-ai-automation.html (S1–S11), hero animation included. Push so Netlify updates, then send me desktop 1440 + 375px screenshots of every section and the preview URL.
- Stop there for my review. IoT and Camera AI come after.

Done means: SPEC_SHARED §5 checklist passes for this page, no console errors, no horizontal scroll at 375/1440, reduced motion = static, FAQPage + BreadcrumbList JSON-LD valid, and the double-click build still works.
