// Lenis smooth scroll synced to ScrollTrigger. Disabled under reduced motion.
import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion.js';

let lenis = null;

export function initLenis() {
  if (prefersReducedMotion()) return null;
  lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 1 });   // synced to the GSAP ticker below
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

/** Scroll to an element or selector, respecting the sticky header. */
export function scrollToTarget(target, { offset, immediate = false, onComplete } = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const headerH = document.querySelector('[data-header]')?.offsetHeight ?? 0;
  const off = offset ?? -(headerH + 16);
  // Scroll to an explicit number so neither Lenis nor CSS scroll-margin/padding adds a second offset.
  // offsetTop chain = layout position, ignoring in-flight reveal transforms.
  let top = 0;
  for (let n = el; n; n = n.offsetParent) top += n.offsetTop;
  const y = Math.max(0, top + off);
  if (lenis) {
    lenis.scrollTo(y, { immediate, duration: 1.2, onComplete });
  } else {
    window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
    onComplete?.();
  }
}

// Reference-counted scroll lock (menu + modals can overlap briefly).
const locks = new Set();
export function lockScroll(reason = 'default') {
  locks.add(reason);
  lenis?.stop();
  document.body.classList.add('is-locked', `is-${reason}-open`);
}
export function unlockScroll(reason = 'default') {
  locks.delete(reason);
  document.body.classList.remove(`is-${reason}-open`);
  if (locks.size) return;
  document.body.classList.remove('is-locked');
  lenis?.start();
}
