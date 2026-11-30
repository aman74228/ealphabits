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

export function initStepExplorers() {
  document.querySelectorAll('[data-step-explorer]').forEach((root) => {
    const tabs = initTabs(root);
    const tabEls = [...root.querySelectorAll('[role="tab"]')];
    const per = Number(root.dataset.autoplay || 3500) / 1000;
    let timer = null; let stopped = false;

    const animateStatus = (panel) => {
      const tile = panel?.querySelector('.step-status .icon-tile');
      if (tile && !prefersReducedMotion()) ANIMS[tile.dataset.anim]?.(tile);
    };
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
