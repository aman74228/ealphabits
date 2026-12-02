// Motion presets (SPEC_SHARED §2). The ONLY animation vocabulary used on any page.
// All presets respect prefers-reduced-motion (static end state) and pause off-screen.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';

export const EASE = 'power3.out';
/** reveal: fade + 24px rise. Short and early so nothing sits invisible on screen (≤300ms). */
export const REVEAL = { y: 24, opacity: 0, duration: 0.6, stagger: 0.06, ease: EASE, clearProps: 'transform,opacity' };
/** drawLine: scaleX from 0 (top rules, connectors) */
export const DRAW = { duration: 0.6, stagger: 0.06, ease: 'power2.inOut' };
/** panelSwap timings (used by tabs.js / step explorer) */
export const PANEL_SWAP = { out: 0.3, in: 0.45 };

// Fire as soon as the element's top is 8% into the viewport.
export const ONCE = { start: 'top 92%', once: true };

/** Reveal elements once when `trigger` enters. Uses opacity only (content stays focusable). */
export function reveal(targets, { trigger, delay = 0 } = {}) {
  const els = gsap.utils.toArray(targets);
  if (!els.length || prefersReducedMotion()) return null;
  gsap.set(els, { y: REVEAL.y, opacity: 0 });
  return ScrollTrigger.create({
    trigger: trigger || els[0], ...ONCE,
    onEnter: () => gsap.to(els, { y: 0, opacity: 1, duration: REVEAL.duration, stagger: REVEAL.stagger, ease: EASE, delay, clearProps: REVEAL.clearProps }),
  });
}

/** drawLine: scaleX 0 → 1 on enter (element must have transform-origin left). */
export function drawLine(targets, { trigger, delay = 0, axis = 'x' } = {}) {
  const els = gsap.utils.toArray(targets);
  if (!els.length || prefersReducedMotion()) return null;
  const prop = axis === 'y' ? 'scaleY' : 'scaleX';
  gsap.set(els, { [prop]: 0 });
  return ScrollTrigger.create({ trigger: trigger || els[0], ...ONCE, onEnter: () => gsap.to(els, { [prop]: 1, ...DRAW, delay }) });
}

/** countUp: animate numbers in [data-count] (data-suffix optional). */
export function countUp(el, { duration = 1.4 } = {}) {
  const to = Number(el.dataset.count); const suffix = el.dataset.suffix ?? '';
  if (prefersReducedMotion()) { el.textContent = `${to}${suffix}`; return; }
  const o = { v: Number(el.dataset.from ?? 0) };
  gsap.to(o, { v: to, duration, ease: 'power2.out', onUpdate: () => { el.textContent = `${Math.round(o.v)}${suffix}`; } });
}

/** Pause/resume a timeline (or any {pause, resume}) when `el` leaves/enters the viewport. */
export function pauseOffscreen(el, tl) {
  if (!el || !tl) return;
  new IntersectionObserver(([e]) => (e.isIntersecting ? tl.resume() : tl.pause()), { threshold: 0.05 }).observe(el);
}

/** float: ±6px loop, 5s, sine (diagrams). */
export function float(el, { amp = 6, duration = 5 } = {}) {
  if (!el || prefersReducedMotion()) return null;
  const tl = gsap.to(el, { y: -amp, duration: duration / 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  pauseOffscreen(el, tl);
  return tl;
}

/** orbit: continuous rotation (IoT hero). */
export function orbit(el, { duration = 24 } = {}) {
  if (!el || prefersReducedMotion()) return null;
  const tl = gsap.to(el, { rotate: 360, duration, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
  pauseOffscreen(el, tl);
  return tl;
}

/** flow: dashed line / dot travelling along a connector (SVG stroke-dashoffset). */
export function flow(el, { duration = 1.2, distance = 28 } = {}) {
  if (!el || prefersReducedMotion()) return null;
  const tl = gsap.fromTo(el, { strokeDashoffset: 0 }, { strokeDashoffset: -distance, duration, ease: 'none', repeat: -1 });
  pauseOffscreen(el, tl);
  return tl;
}
