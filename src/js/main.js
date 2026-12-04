// Entry point. Content is all in index.html; JS only adds behaviour and motion.

import { gsap, ScrollTrigger } from './motion.js';
import { initLenis } from './lenis.js';
import { initHeader } from './header.js';
import { initAllTabs } from './tabs.js';
import { initContact } from './contact-form.js';
import { initVideoModal } from './modal-video.js';
import { initMagnetic } from './animations/magnetic.js';
import { initHero } from './hero-rotator.js';
import { initLogoMarquee } from './animations/logo-marquee.js';
import { initHowItWorksLinks } from './how-it-works.js';
import { initFaq } from './faq.js';
import { initStepExplorers } from './components/step-explorer.js';
import { initProcessRows } from './components/process.js';
import { CONFIG, whatsappHref } from './config.js';
import { initSideTabs, initXcards, initThumbTabs, initProbCards } from './home-refine.js';

function applyConfig() {
  const wa = whatsappHref();
  document.querySelectorAll('[data-whatsapp]').forEach((a) => {
    a.href = wa;
    if (wa === '#') a.removeAttribute('target'); // placeholder until the number is supplied
  });
  document.querySelectorAll('[data-social]').forEach((a) => {
    a.href = CONFIG.SOCIAL[a.dataset.social] || '#';
  });
}

// Swipe rows (mobile): when a row actually scrolls sideways, make it a focusable, labelled
// region so keyboard users can scroll it with the arrow keys (WCAG 2.1.1).
function initSwipeRows() {
  document.querySelectorAll('.wwd-cards, .card-row--swipe, ul.team-cards, ul.blog-cards, .prob-cards').forEach((row) => {
    const label = row.closest('section')?.querySelector('h2')?.textContent.trim() || 'Cards';
    const update = () => {
      if (row.scrollWidth > row.clientWidth + 1) { row.tabIndex = 0; if (row.tagName !== 'UL') row.setAttribute('role', 'region'); row.setAttribute('aria-label', `${label}: scrollable cards`); }
      else { row.removeAttribute('tabindex'); row.removeAttribute('role'); row.removeAttribute('aria-label'); }
    };
    update(); new ResizeObserver(update).observe(row);
  });
}

function initNewsletter() {
  const form = document.querySelector('[data-newsletter]');
  if (!form) return;
  const msg = form.querySelector('.footer__nl-msg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.elements.email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
      input.setAttribute('aria-invalid', 'true');
      msg.textContent = 'Please enter a valid email address.';
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    // TODO(client): connect newsletter provider. With CONFIG.LEAD_ENDPOINT set, it posts there.
    const email = input.value.trim();
    if (CONFIG.LEAD_ENDPOINT) {
      fetch(CONFIG.LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'newsletter', email, page: location.href }) }).catch(() => {});
    } else console.info('[newsletter] subscribe', email);
    msg.textContent = 'Thanks. You are subscribed.';
    form.reset();
  });
}

// Run below-the-fold work when the browser is idle, one chunk per callback so no
// single long task blocks input (Safari has no requestIdleCallback → setTimeout).
const idle = (fn) => ('requestIdleCallback' in window
  ? requestIdleCallback(fn, { timeout: 1500 })
  : setTimeout(fn, 120));
const chain = (...fns) => fns.reduceRight((next, fn) => () => idle(() => { fn(); next?.(); }), null)();

function init() {
  // Critical: above the fold + global controls that must respond to the first click.
  applyConfig();
  initLenis();
  initHeader();
  initHero();
  initContact();
  initVideoModal();
  initNewsletter();

  // Deferred: everything below the fold. Inactive panels / closed answers are already
  // hidden by CSS, so these inits cause no layout shift.
  chain(
    initSwipeRows,
    // Step explorers wrap tabs.js, so they initialise their own tablists first.
    initStepExplorers,
    initAllTabs,
    () => { initSideTabs(); initXcards(); initThumbTabs(); initProbCards(); },
    initProcessRows,
    initFaq,
    initLogoMarquee,
    // Section motion (incl. SplitText) ships as a separate chunk, loaded only here.
    () => import('./animations/sections.js').then((m) => { m.initSections(); initHowItWorksLinks(); }),
    () => {
      // One matchMedia for motion tiers (§6)
      gsap.matchMedia().add(
        { desktop: '(min-width: 768px) and (hover: hover) and (pointer: fine)', motionOK: '(prefers-reduced-motion: no-preference)' },
        (ctx) => (ctx.conditions.desktop && ctx.conditions.motionOK ? initMagnetic() : undefined),
      );
    },
  );

  // Fonts can shift layout; refresh triggers once they're ready.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

init();

// Dev-only hook for QA scripts (stripped from production builds).
if (import.meta.env.DEV) window.__ST = ScrollTrigger;
