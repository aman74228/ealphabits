// Before/after comparison slider (§4.5 Camera AI). role="slider" on the handle:
// drag anywhere on the frame, or use ←/→ (5%), PageUp/PageDown (10%), Home/End.
// autoSweep() plays once on reveal: full "Before" → settles where the detection shows.
import { gsap, prefersReducedMotion } from './motion.js';

const SETTLE = 58;

export function initBeforeAfter() {
  return [...document.querySelectorAll('[data-ba]')].map((el) => {
    const handle = el.querySelector('[role="slider"]');
    let pos = SETTLE;
    let swept = false;

    const set = (v) => {
      pos = Math.min(100, Math.max(0, v));
      el.style.setProperty('--pos', `${pos}%`);
      const r = Math.round(pos);
      handle.setAttribute('aria-valuenow', String(r));
      handle.setAttribute('aria-valuetext', `${r}% before, ${100 - r}% after`);
    };
    set(SETTLE);

    const fromPointer = (e) => {
      const rect = el.getBoundingClientRect();
      set(((e.clientX - rect.left) / rect.width) * 100);
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      gsap.killTweensOf(state);
      el.classList.add('is-dragging');
      el.setPointerCapture(e.pointerId);
      fromPointer(e);
      handle.focus({ preventScroll: true });
    });
    el.addEventListener('pointermove', (e) => { if (el.classList.contains('is-dragging')) fromPointer(e); });
    const end = () => el.classList.remove('is-dragging');
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);

    handle.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 }[e.key];
      if (step !== undefined) { e.preventDefault(); gsap.killTweensOf(state); set(pos + step); return; }
      if (e.key === 'Home') { e.preventDefault(); set(0); }
      if (e.key === 'End') { e.preventDefault(); set(100); }
    });

    const state = { v: SETTLE };
    const box = el.querySelector('.ba__box');
    function autoSweep() {
      if (swept) return;
      swept = true;
      if (prefersReducedMotion()) { set(SETTLE); return; }
      state.v = 100; set(100);
      gsap.timeline()
        .to(state, { v: SETTLE, duration: 1.6, ease: 'power2.inOut', delay: 0.3, onUpdate: () => set(state.v) })
        .fromTo(box, { scale: 1.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(2)', clearProps: 'transform' }, '-=0.5');
    }
    return { el, autoSweep, set };
  });
}
