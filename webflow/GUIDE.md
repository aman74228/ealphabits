# Home v3 on Webflow: handover guide

Site `6a9fa47d50e8a03894c58501`, page **Home v3** (`/home-v3`, page id `6b114af520edecd95e46b707`).
The existing Home page and the site-wide custom code are untouched.

## 1. What is where

| Layer | Lives in | Edit how |
|---|---|---|
| Layout, copy, images, most styles | Webflow Designer (Home v3) | Normal Designer editing. Classes keep the source names (`hero__title`, `faq-item__q`…). |
| Fonts (`@font-face`), `--c-*` contact variables, state rules (`.is-active`, `.is-open`, `dialog[open]`, `html.js …`), keyframes | `webflow/ealphabits.css` (repo), served from `https://ealphabits-homepage.netlify.app/webflow/ealphabits.css` | Edit the file in the repo, run `npm run build:webflow`, redeploy, bump `?v=` in the page head code. |
| Behaviour: tabs, FAQ accordion, hero rotator, contact form + booking calendar, modals, Lenis, GSAP motion, newsletter | `webflow/ealphabits.js`, built from `src/js/main.js` by `webflow/src/entry.js` | Same flow as the CSS. |
| Client settings (lead webhook, WhatsApp, demo video) | Home v3 → Page settings → Custom code → Head: `window.EA_CONFIG = {…}` | Edit in Webflow, no rebuild needed. |
| SEO title/description, OG image, JSON-LD (Organization + FAQPage, 13 Q&As) | Home v3 page settings | Webflow page settings. |

### Page custom code (already set)

- **Head:** preconnect, preloads for 3 fonts, the companion stylesheet, the `html.js` flag, `window.EA_CONFIG`.
- **Before `</body>`:** `<script src="…/webflow/ealphabits.js?v=1" defer>`.

## 2. Things that look wrong in the Designer, but are fine

- **Two dialogs at the bottom of the page** (`#booking-modal` and `#video-modal`) show in the Designer, because Webflow doesn't run page custom code there. On the published page, `ealphabits.css` hides them until a `[data-book]` button or the play button opens them.
- **Font warnings** ("Neue Einstellung not found") and **unknown variable warnings** (`--c-text`, `--c-error`): these come from the companion stylesheet and resolve on the published page.
- **All tab panels and FAQ answers are visible** in the Designer. On the published page the JS shows one at a time.

## 3. Open items (TODO client)

1. **Lead capture backend.** The contact form, the booking modal (two steps: lead, then optional time slot) and the newsletter all post JSON to `EA_CONFIG.LEAD_ENDPOINT`. Payloads look like `{type:'lead'|'slot'|'newsletter', page, …fields}`. A HubSpot, Make or Zapier webhook works. While it's empty, submissions only go to the console, and the user still sees the thank-you step.
   - Webflow native forms were not used: the two-step booking flow and the custom validation don't fit a Webflow Form block.
2. **WhatsApp number:** set `EA_CONFIG.WHATSAPP_NUMBER` (digits only, international format).
3. **Demo video:** set `EA_CONFIG.DEMO_VIDEO_URL` (a YouTube/Vimeo embed URL or an .mp4 file).
4. **Cloudflare Turnstile:** set `EA_CONFIG.TURNSTILE_SITE_KEY`, and verify the token server-side.
5. **Service links.** The footer "Product" links (Camera AI, IoT Engineering, AI Automation) point to `#`. The service pages exist on the Netlify build but not in Webflow yet. Update the links once those pages are built. Hero CTAs open the booking modal, so they need no change.
6. **Domain.** The canonical URL and the JSON-LD `url` use the webflow.io staging domain. Switch them to the production domain at launch.
7. **Hosting the bundle.** The CSS/JS/fonts are on the Netlify preview site. Before launch, move them to a permanent host. Options:
   - the client's own CDN;
   - a production Netlify site;
   - Webflow assets for the fonts, plus jsDelivr from a tagged repo release.

   Then update the three URLs in the page head and footer code.
8. **Contact photo:** a hi-res photo of Hardik Kamothi (the current one is from the live site). It loads from the same host as the bundle (`/images/team/`).

## 4. Updating the CSS or JS

```bash
npm run build && npm run build:webflow   # dist/ + dist/webflow/{ealphabits.js,ealphabits.css}
```

Deploy `dist/` to the host, then in Webflow bump `?v=1` → `?v=2` on both URLs, so browsers drop the cached copy. `/webflow/*` is cached for 5 minutes, with stale-while-revalidate.

## 5. Publishing

Publish to the **webflow.io** staging domain only, until the open items above are closed. Publishing pushes the whole site, so check that no one else has unpublished work on other pages first.

QA checklist after publishing:
- [ ] Fonts render (Neue Einstellung headings, Open Sans body).
- [ ] Only one tab panel is visible per tab group; the FAQ opens one item at a time.
- [ ] Header "Book a call" opens the booking modal; Esc closes it and focus returns to the button.
- [ ] Contact form validation messages appear; a submission reaches the webhook (once set).
- [ ] Play button opens the video modal (once the video URL is set).
- [ ] No console errors; mobile at 375px has no horizontal scroll.
- [ ] Rich Results Test passes for FAQPage + Organization.
