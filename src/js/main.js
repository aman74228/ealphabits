// Entry point. Content is all in index.html; JS only adds behaviour and motion.
import '@fontsource/open-sans/latin-400.css';
import '@fontsource/open-sans/latin-500.css';
import '@fontsource/open-sans/latin-600.css';
import '@fontsource/open-sans/latin-700.css';

import { gsap, ScrollTrigger } from './motion.js';
import { initLenis } from './lenis.js';
import { initHeader } from './header.js';
import { initAllTabs } from './tabs.js';
import { initBookingModal } from './modal-booking.js';
import { initVideoModal } from './modal-video.js';
import { initMagnetic } from './animations/magnetic.js';
import { initHero } from './hero-rotator.js';
import { initLogoMarquee } from './animations/logo-marquee.js';
import { initSections } from './animations/sections.js';
import { initHowItWorksLinks } from './how-it-works.js';
import { initFaq } from './faq.js';
import { CONFIG, whatsappHref } from './config.js';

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
    // TODO(client): connect newsletter provider (Webflow form / HubSpot / Mailchimp).
    console.info('[newsletter] subscribe', input.value.trim());
    msg.textContent = 'Thanks. You are subscribed.';
    form.reset();
  });
}

function init() {
  applyConfig();
  initLenis();
  initHeader();
  initHero();
  initLogoMarquee();
  initFaq();
  initAllTabs();
  initSections();
  initHowItWorksLinks();
  initBookingModal();
  initVideoModal();
  initNewsletter();

  // One matchMedia for motion tiers (§6)
  const mm = gsap.matchMedia();
  mm.add(
    { desktop: '(min-width: 768px) and (hover: hover) and (pointer: fine)', motionOK: '(prefers-reduced-motion: no-preference)' },
    (ctx) => {
      const { desktop, motionOK } = ctx.conditions;
      if (desktop && motionOK) return initMagnetic();
      return undefined;
    },
  );

  // Fonts can shift layout; refresh triggers once they're ready.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

init();
