// Lenis smooth scroll synced to ScrollTrigger. Disabled under reduced motion.
import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion.js';

let lenis = null;

export function initLenis() {
  if (prefersReducedMotion()) return null;
  lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 1 });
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
  if (lenis) {
    lenis.scrollTo(el, { offset: off, immediate, duration: 1.2, onComplete });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY + off;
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
