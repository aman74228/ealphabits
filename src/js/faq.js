// 4.12 FAQ accordion: button + region with aria-expanded. One item open at a time
// per list; height animates with GSAP; "+" rotates to "×" (CSS). Answers are in the
// HTML; JS only adds [hidden] to collapsed ones (all answers readable without JS).
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion.js';

export function initFaq() {
  document.querySelectorAll('[data-faq]').forEach((list) => {
    const items = [...list.querySelectorAll('[data-faq-item]')];
    const parts = items.map((item) => ({ item, btn: item.querySelector('.faq-item__btn'), panel: item.querySelector('.faq-item__a') }));
    parts.forEach(({ btn, panel }) => { panel.hidden = btn.getAttribute('aria-expanded') !== 'true'; });

    const setOpen = ({ item, btn, panel }, open) => {
      if ((btn.getAttribute('aria-expanded') === 'true') === open) return;
      btn.setAttribute('aria-expanded', String(open));
      item.classList.toggle('is-open', open);
      gsap.killTweensOf(panel);
      if (prefersReducedMotion()) { panel.hidden = !open; ScrollTrigger.refresh(); return; }
      if (open) {
        panel.hidden = false;
        gsap.fromTo(panel, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity', onComplete: () => ScrollTrigger.refresh() });
      } else {
        gsap.to(panel, { height: 0, opacity: 0, duration: 0.35, ease: 'power2.inOut', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'height,opacity' }); ScrollTrigger.refresh(); } });
      }
    };

    parts.forEach((part) => {
      part.btn.addEventListener('click', () => {
        const willOpen = part.btn.getAttribute('aria-expanded') !== 'true';
        if (willOpen) parts.forEach((p) => { if (p !== part) setOpen(p, false); });
        setOpen(part, willOpen);
      });
    });
  });
}
