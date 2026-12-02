// Step explorer (SPEC_SHARED §3): clickable step tabs + detail panel. Built on the shared
// WAI-ARIA tabs (tabs.js). When it scrolls into view it autoplays through the steps ONCE
// (data-autoplay ms per step, progress line in the active tab), stops on the last step,
// and hands control to the user. Any click/key/touch in the explorer stops autoplay.
import { gsap, prefersReducedMotion } from '../motion.js';
import { initTabs } from '../tabs.js';

// Per-step status icon micro-animations (data-anim on .step-status .icon-tile)
const ANIMS = {
  drop: (el) => gsap.fromTo(el, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'bounce.out' }),
  sparkle: (el) => gsap.fromTo(el, { scale: 0.6, rotate: -20, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: 'back.out(2.2)' }),
  tick: (el) => { const p = el.querySelectorAll('path, polyline'); gsap.fromTo(el, { scale: 0.85 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }); gsap.fromTo(p, { strokeDasharray: 40, strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out', stagger: 0.1 }); },
  travel: (el) => gsap.fromTo(el.querySelector('.icon'), { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }),
  flash: (el) => gsap.fromTo(el, { boxShadow: '0 0 0 0 rgba(232,98,42,.55)' }, { boxShadow: '0 0 0 16px rgba(232,98,42,0)', duration: 0.8, ease: 'power2.out' }),
};

// Per-step mini UIs ([data-mini] inside .step-status). Each resets, then plays its little story.
// Reduced motion: jump to the finished state.
let routeTurn = 0;
const MINI = {
  receive(el, rm) {
    const rows = [...el.querySelectorAll('.mini__row')]; const fresh = el.querySelector('[data-mini-new]');
    if (rm) return;
    const h = fresh.offsetHeight + 8;
    gsap.fromTo(rows.slice(1), { y: -h }, { y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' });
    gsap.fromTo(fresh, { y: -h * 0.6, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    gsap.fromTo(fresh.querySelector('.mini__badge'), { scale: 0 }, { scale: 1, duration: 0.4, delay: 0.35, ease: 'back.out(2.4)', clearProps: 'transform' });
  },
  understand(el, rm) {
    const hl = [...el.querySelectorAll('[data-mini-hl]')]; const fields = [...el.querySelectorAll('[data-mini-field]')];
    hl.forEach((h) => h.classList.remove('is-on')); fields.forEach((f) => f.classList.remove('is-filled'));
    if (rm) { hl.forEach((h) => h.classList.add('is-on')); fields.forEach((f) => f.classList.add('is-filled')); return; }
    const tl = gsap.timeline({ delay: 0.25 });
    fields.forEach((f, i) => {
      tl.add(() => { hl.forEach((h, k) => h.classList.toggle('is-on', k === i)); }, i * 0.45)
        .fromTo(f, { x: -10, opacity: 0.4 }, { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity', onStart: () => f.classList.add('is-filled') }, i * 0.45 + 0.15);
    });
    tl.add(() => hl.forEach((h) => h.classList.add('is-on')));
  },
  validate(el, rm) {
    const rules = [...el.querySelectorAll('[data-mini-rule]')];
    rules.forEach((r) => r.classList.remove('is-ok'));
    if (rm) { rules.forEach((r) => r.classList.add('is-ok')); return; }
    rules.forEach((r, i) => gsap.delayedCall(0.25 + i * 0.35, () => {
      r.classList.add('is-ok');
      gsap.fromTo(r.querySelector('.mini__tick'), { scale: 0.6 }, { scale: 1, duration: 0.35, ease: 'back.out(3)', clearProps: 'transform' });
    }));
  },
  route(el, rm) {
    const track = el.querySelector('.mini__track'); const dot = el.querySelector('[data-mini-dot]');
    const dests = [...el.querySelectorAll('[data-mini-dest]')]; const branches = [...el.querySelectorAll('.mini__branch')]; const trunk = el.querySelector('.mini__trunk');
    const pick = routeTurn++ % 3;                                  // a different destination each visit
    [...dests, ...branches, trunk].forEach((n) => n.classList.remove('is-on'));
    const W = track.clientWidth;
    const dy = [-1, 0, 1][pick] * Math.sin(24 * Math.PI / 180) * W * 0.6;
    const end = { x: pick === 1 ? W : W * 0.45 + Math.cos(24 * Math.PI / 180) * W * 0.6, y: dy };
    const finish = () => { trunk.classList.add('is-on'); branches[pick].classList.add('is-on'); dests[pick].classList.add('is-on'); };
    if (rm) { gsap.set(dot, { x: end.x, y: end.y }); finish(); return; }
    gsap.timeline({ delay: 0.2 })
      .set(dot, { x: 0, y: 0, opacity: 1 })
      .to(dot, { x: W * 0.45, duration: 0.5, ease: 'power2.inOut', onComplete: () => trunk.classList.add('is-on') })
      .to(dot, { x: end.x, y: end.y, duration: 0.55, ease: 'power2.inOut', onStart: () => branches[pick].classList.add('is-on') })
      .add(() => { dests[pick].classList.add('is-on'); gsap.fromTo(dests[pick], { scale: 0.9 }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)', clearProps: 'transform' }); });
  },
  act(el, rm) {
    const toast = el.querySelector('[data-mini-toast]'); const state = el.querySelector('[data-mini-state]');
    state.classList.remove('is-done');
    if (rm) { state.classList.add('is-done'); return; }
    gsap.fromTo(toast, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.15, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
    gsap.delayedCall(0.95, () => state.classList.add('is-done'));
  },
};

export function initStepExplorers() {
  document.querySelectorAll('[data-step-explorer]').forEach((root) => {
    const tabs = initTabs(root);
    const tabEls = [...root.querySelectorAll('[role="tab"]')];
    const per = Number(root.dataset.autoplay || 3500) / 1000;
    let timer = null; let stopped = false;

    const animateStatus = (panel) => {
      const mini = panel?.querySelector('[data-mini]');
      if (mini) { MINI[mini.dataset.mini]?.(mini, prefersReducedMotion()); return; }
      const tile = panel?.querySelector('.step-status .icon-tile');
      if (tile && !prefersReducedMotion()) ANIMS[tile.dataset.anim]?.(tile);
    };
    // Reduced motion / before autoplay: every mock starts in its finished state
    if (prefersReducedMotion()) root.querySelectorAll('[data-mini]').forEach((m) => MINI[m.dataset.mini]?.(m, true));
    root.addEventListener('tabs:show', (e) => { if (e.target === root) animateStatus(e.detail.panel); });

    const stop = () => {
      stopped = true; timer?.kill(); timer = null;
      root.classList.remove('is-autoplaying');
      tabEls.forEach((t) => t.style.removeProperty('--p'));
    };
    const run = (i) => {
      if (stopped) return;
      tabs.activate(i, { animate: i !== 0 });
      if (i === 0) animateStatus(document.getElementById(tabEls[0].getAttribute('aria-controls')));
      const tab = tabEls[i];
      const o = { p: 0 };
      timer = gsap.to(o, {
        p: 1, duration: per, ease: 'none',
        onUpdate: () => tab.style.setProperty('--p', o.p),
        onComplete: () => { if (i < tabEls.length - 1) run(i + 1); else stop(); },
      });
    };

    ['pointerdown', 'keydown'].forEach((ev) => root.addEventListener(ev, () => { if (!stopped) stop(); }, { capture: true }));

    if (prefersReducedMotion()) return;
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !stopped && !timer) { root.classList.add('is-autoplaying'); run(0); io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(root);
    // Pause the autoplay while the tab is hidden
    document.addEventListener('visibilitychange', () => { if (timer) (document.hidden ? timer.pause() : timer.resume()); });
  });
}
