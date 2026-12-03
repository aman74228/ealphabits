// In-page links with [data-scroll-to] (href="#id"): smooth scroll (Lenis-aware, header offset),
// then move focus to the target so keyboard and screen-reader users land there too.
import { scrollToTarget } from '../lenis.js';

export function initScrollLinks(scope = document) {
  scope.querySelectorAll('[data-scroll-to]').forEach((a) => a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    scrollToTarget(target, { onComplete: () => target.focus({ preventScroll: true }) });
    history.replaceState(null, '', a.getAttribute('href'));
  }));
}
