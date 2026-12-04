// Step explorer (SPEC_SHARED §3): clickable step tabs + detail panel. Built on the shared
// WAI-ARIA tabs (tabs.js). When it scrolls into view it autoplays through the steps ONCE
// (data-autoplay ms per step, progress line in the active tab), stops on the last step,
// and hands control to the user. Any click/key/touch in the explorer stops autoplay.
import { gsap, prefersReducedMotion } from '../motion.js';
import { initTabs } from '../tabs.js';

// Per-step status icon micro-animations (data-anim on .step-status .icon-tile)
const ANIMS = {
  drop: (el) => gsap.fromTo(el, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'eaOut' }),
  sparkle: (el) => gsap.fromTo(el, { scale: 0.6, rotate: -20, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: 'eaOut' }),
  tick: (el) => { const p = el.querySelectorAll('path, polyline'); gsap.fromTo(el, { scale: 0.85 }, { scale: 1, duration: 0.4, ease: 'eaOut' }); gsap.fromTo(p, { strokeDasharray: 40, strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.6, ease: 'eaOut', stagger: 0.1 }); },
  travel: (el) => gsap.fromTo(el.querySelector('.icon'), { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'eaOut' }),
  flash: (el) => gsap.fromTo(el, { boxShadow: '0 0 0 0 rgba(232,98,42,.55)' }, { boxShadow: '0 0 0 16px rgba(232,98,42,0)', duration: 0.8, ease: 'eaOut' }),
};

// Per-step mini UIs ([data-mini] inside .step-status). Each resets, then plays its little story.
// Reduced motion: jump to the finished state.
let routeTurn = 0;
const MINI = {
  receive(el, rm) {
    const rows = [...el.querySelectorAll('.mini__row')]; const fresh = el.querySelector('[data-mini-new]');
    if (rm) return;
    const h = fresh.offsetHeight + 8;
    gsap.fromTo(rows.slice(1), { y: -h }, { y: 0, duration: 0.55, ease: 'eaOut', clearProps: 'transform' });
    gsap.fromTo(fresh, { y: -h * 0.6, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'eaOut', clearProps: 'transform,opacity' });
    gsap.fromTo(fresh.querySelector('.mini__badge'), { scale: 0 }, { scale: 1, duration: 0.4, delay: 0.35, ease: 'eaOut', clearProps: 'transform' });
  },
  understand(el, rm) {
    const hl = [...el.querySelectorAll('[data-mini-hl]')]; const fields = [...el.querySelectorAll('[data-mini-field]')];
    hl.forEach((h) => h.classList.remove('is-on')); fields.forEach((f) => f.classList.remove('is-filled'));
    if (rm) { hl.forEach((h) => h.classList.add('is-on')); fields.forEach((f) => f.classList.add('is-filled')); return; }
    const tl = gsap.timeline({ delay: 0.25 });
    fields.forEach((f, i) => {
      tl.add(() => { hl.forEach((h, k) => h.classList.toggle('is-on', k === i)); }, i * 0.45)
        .fromTo(f, { x: -10, opacity: 0.4 }, { x: 0, opacity: 1, duration: 0.35, ease: 'eaOut', clearProps: 'transform,opacity', onStart: () => f.classList.add('is-filled') }, i * 0.45 + 0.15);
    });
    tl.add(() => hl.forEach((h) => h.classList.add('is-on')));
  },
  validate(el, rm) {
    const rules = [...el.querySelectorAll('[data-mini-rule]')];
    rules.forEach((r) => r.classList.remove('is-ok'));
    if (rm) { rules.forEach((r) => r.classList.add('is-ok')); return; }
    rules.forEach((r, i) => gsap.delayedCall(0.25 + i * 0.35, () => {
      r.classList.add('is-ok');
      gsap.fromTo(r.querySelector('.mini__tick'), { scale: 0.6 }, { scale: 1, duration: 0.35, ease: 'eaOut', clearProps: 'transform' });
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
      .to(dot, { x: W * 0.45, duration: 0.5, ease: 'eaInOut', onComplete: () => trunk.classList.add('is-on') })
      .to(dot, { x: end.x, y: end.y, duration: 0.55, ease: 'eaInOut', onStart: () => branches[pick].classList.add('is-on') })
      .add(() => { dests[pick].classList.add('is-on'); gsap.fromTo(dests[pick], { scale: 0.9 }, { scale: 1, duration: 0.4, ease: 'eaOut', clearProps: 'transform' }); });
  },
  arch(el, rm) {                                                  // IoT: nodes + wires light up left to right
    const nodes = [...el.querySelectorAll('[data-mini-node]')]; const wires = [...el.querySelectorAll('[data-mini-wire] i')];
    nodes.forEach((n) => n.classList.remove('is-on')); gsap.set(wires, { scaleX: 0 });
    if (rm) { nodes.forEach((n) => n.classList.add('is-on')); gsap.set(wires, { scaleX: 1 }); return; }
    const tl = gsap.timeline({ delay: 0.2 });
    nodes.forEach((n, i) => {
      tl.add(() => { n.classList.add('is-on'); gsap.fromTo(n.firstElementChild, { scale: 0.85 }, { scale: 1, duration: 0.35, ease: 'eaOut', clearProps: 'transform' }); });
      if (wires[i]) tl.to(wires[i], { scaleX: 1, duration: 0.3, ease: 'eaInOut' });
    });
  },
  code(el, rm) {                                                  // IoT: code lines type in, then the firmware flashes
    const lines = [...el.querySelectorAll('[data-mini-ln]')]; const bar = el.querySelector('[data-mini-bar]'); const pct = el.querySelector('[data-mini-pct]');
    if (rm) { gsap.set(bar, { scaleX: 1 }); pct.textContent = '100%'; return; }
    gsap.set(bar, { scaleX: 0 }); pct.textContent = '0%';
    const o = { v: 0 };
    gsap.timeline({ delay: 0.15 })
      .fromTo(lines, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.28, ease: 'none', stagger: 0.16, clearProps: 'clipPath' })
      .to(o, { v: 100, duration: 0.9, ease: 'eaInOut', onUpdate: () => { gsap.set(bar, { scaleX: o.v / 100 }); pct.textContent = `${Math.round(o.v)}%`; } }, '-=0.1');
  },
  scale(el, rm) {                                                 // IoT: one unit becomes a production batch
    const units = [...el.querySelectorAll('[data-mini-unit]')]; const badge = el.querySelector('[data-mini-badge]');
    if (rm) { gsap.set([...units, badge], { clearProps: 'all' }); return; }
    gsap.timeline({ delay: 0.15 })
      .fromTo(units, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'eaOut', stagger: { each: 0.05, from: 'start' }, clearProps: 'transform,opacity' })
      .fromTo(badge, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'eaOut', clearProps: 'transform' }, '-=0.1');
  },
  // ---- Camera AI (S7) ----
  connect(el, rm) {                                               // cameras found one by one, wires reach EVIRA
    const cams = [...el.querySelectorAll('[data-mc-cam]')]; const wires = [...el.querySelectorAll('[data-mc-wire]')]; const count = el.querySelector('[data-mc-count]');
    const done = (n) => { count.textContent = `${n} / 4 streams`; };
    cams.forEach((c) => c.classList.remove('is-on')); gsap.set(wires, { '--s': 0 }); done(0);
    if (rm) { cams.forEach((c) => c.classList.add('is-on')); gsap.set(wires, { '--s': 1 }); done(4); return; }
    const tl = gsap.timeline({ delay: 0.2 });
    cams.forEach((c, i) => tl.to(wires[i], { '--s': 1, duration: 0.25, ease: 'eaInOut', onStart: () => c.classList.add('is-on'), onComplete: () => done(i + 1) }, i * 0.3));
    tl.fromTo(el.querySelector('[data-mc-hub]'), { scale: 0.94 }, { scale: 1, duration: 0.25, ease: 'eaOut', clearProps: 'transform' });
  },
  choose(el, rm) {                                                // zones drawn on the frame, risks picked
    const zones = el.querySelectorAll('[data-mf-zone]'); const tags = el.querySelectorAll('[data-mf-tag]');
    if (rm) { gsap.set([...zones, ...tags], { clearProps: 'all' }); return; }
    gsap.timeline({ delay: 0.15 })
      .fromTo(zones, { opacity: 0, scale: 0.86, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'eaOut', stagger: 0.25, clearProps: 'transform,opacity' })
      .fromTo(tags, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.25, ease: 'eaOut', stagger: 0.25, clearProps: 'transform,opacity' }, '-=0.35');
  },
  detect(el, rm) {                                                // box locks on, confidence climbs to 0.94
    const box = el.querySelector('[data-md-box]'); const score = el.querySelector('[data-md-score]'); const bar = el.querySelector('[data-md-bar]'); const pct = el.querySelector('[data-md-pct]');
    const set = (v) => { score.textContent = v.toFixed(2); pct.textContent = `${Math.round(v * 100)}%`; gsap.set(bar, { scaleX: v / 0.94 }); };
    if (rm) { set(0.94); return; }
    const o = { v: 0 }; set(0);
    gsap.timeline({ delay: 0.15 })
      .fromTo(box, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'eaOut', clearProps: 'transform,opacity' })
      .to(o, { v: 0.94, duration: 0.9, ease: 'eaOut', onUpdate: () => set(o.v) }, '-=0.2');
  },
  alert(el, rm) {                                                 // the alert lands on the phone, clip plays, event logged
    const card = el.querySelector('[data-ma-card]'); const prog = el.querySelector('[data-ma-prog]'); const log = el.querySelector('[data-ma-log]');
    if (rm) { gsap.set(prog, { scaleX: 0.35 }); return; }
    gsap.timeline({ delay: 0.15 })
      .fromTo(card, { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'eaOut', clearProps: 'transform,opacity' })
      .fromTo(prog, { scaleX: 0 }, { scaleX: 0.35, duration: 0.9, ease: 'eaInOut' })
      .fromTo(log, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.25, ease: 'eaOut', clearProps: 'transform,opacity' }, '-=0.4');
  },
  improve(el, rm) {                                               // threshold up → false alarms down, coverage up
    const val = el.querySelector('[data-mi-val]'); const fa = el.querySelector('[data-mi-fa]'); const cams = el.querySelector('[data-mi-cams]');
    const set = (p) => { el.style.setProperty('--v', (0.6 + 0.22 * p).toFixed(3)); val.textContent = (0.6 + 0.22 * p).toFixed(2); fa.textContent = Math.round(14 - 9 * p); cams.textContent = Math.round(24 + 8 * p); };
    if (rm) { set(1); return; }
    const o = { p: 0 }; set(0);
    gsap.to(o, { p: 1, duration: 0.9, delay: 0.25, ease: 'eaInOut', onUpdate: () => set(o.p) });
  },
  act(el, rm) {
    const toast = el.querySelector('[data-mini-toast]'); const state = el.querySelector('[data-mini-state]');
    state.classList.remove('is-done');
    if (rm) { state.classList.add('is-done'); return; }
    gsap.fromTo(toast, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.15, ease: 'eaOut', clearProps: 'transform,opacity' });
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
