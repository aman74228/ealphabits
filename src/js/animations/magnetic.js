// Subtle magnetic hover for buttons (desktop, fine pointer, motion allowed).
import { gsap } from '../motion.js';

export function initMagnetic(scope = document) {
  const els = scope.querySelectorAll('[data-magnetic], .btn:not(.btn--block)');
  const cleanups = [];
  els.forEach((el) => {
    const label = el.querySelector('.btn__label');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const lx = label && gsap.quickTo(label, 'x', { duration: 0.5, ease: 'power3.out' });
    const ly = label && gsap.quickTo(label, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      xTo(dx * 8); yTo(dy * 6);
      lx?.(dx * 4); ly?.(dy * 3);
    };
    const leave = () => { xTo(0); yTo(0); lx?.(0); ly?.(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.set([el, label].filter(Boolean), { clearProps: 'transform' });
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
