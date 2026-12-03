// IoT services page: hero orbit, S2 challenge → answer sequence, S4 vertical tabs (accordion on
// phones), S8 "one team, all layers" stack, card staggers. Shared motion presets only.
// Reduced motion: everything static, end states shown.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';
import { reveal, float, pauseOffscreen, ONCE, EASE } from '../motion/presets.js';
import { initScrollLinks } from '../components/scroll-links.js';

const RM = prefersReducedMotion();

/* ---------- S1 orbit ---------------------------------------------------------- */
function initOrbit() {
  const fig = document.querySelector('[data-orbit]');
  if (!fig || RM) return;
  const C = '260 260';
  const loops = [];
  // 1) every dot orbits its ring, own speed + direction
  fig.querySelectorAll('[data-orbit-dot]').forEach((g) => {
    const start = Number(g.dataset.start || 0); const dir = Number(g.dataset.dir || 1);
    gsap.set(g, { rotation: start, svgOrigin: C });
    loops.push(gsap.to(g, { rotation: start + 360 * dir, svgOrigin: C, duration: Number(g.dataset.speed || 30), ease: 'none', repeat: -1 }));
  });
  // 2) dashed middle ring: one turn per ~30s
  loops.push(gsap.to(fig.querySelector('[data-orbit-spin]'), { rotation: 360, svgOrigin: C, duration: 30, ease: 'none', repeat: -1 }));
  // 3) chip + 4 label boxes float together as one frame
  float(fig.querySelector('[data-orbit-frame]'), { amp: 6, duration: 5 });
  // 4) now and then a data dot runs from a box to the chip; the chip core glows on arrival
  const pulse = fig.querySelector('[data-orbit-pulse]');
  const core = fig.querySelector('.orbit__chip-core');
  const links = [...fig.querySelectorAll('[data-orbit-links] path')];
  const boxes = [...fig.querySelectorAll('[data-orbit-box]')];
  let k = 0;
  const flow = gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 1.2 });
  const send = () => {
    const i = k++ % links.length;
    const [x1, y1, x2, y2] = links[i].getAttribute('d').match(/[\d.]+/g).map(Number);
    gsap.timeline()
      .add(() => { links[i].classList.add('is-on'); boxes[i].classList.add('is-sending'); })
      .fromTo(pulse, { attr: { cx: x1, cy: y1 }, opacity: 0 }, { attr: { cx: x2, cy: y2 }, opacity: 1, duration: 0.9, ease: 'power2.in' })
      .to(pulse, { opacity: 0, duration: 0.15 })
      .add(() => { links[i].classList.remove('is-on'); boxes[i].classList.remove('is-sending'); })
      .fromTo(core, { fill: '#E8622A' }, { fill: 'rgba(232,98,42,.18)', duration: 0.9, ease: 'power2.out' }, '-=0.15');
  };
  flow.add(send).to({}, { duration: 1.4 });
  loops.push(flow);
  loops.forEach((tl) => pauseOffscreen(fig, tl));
}

/* ---------- S2: the challenge → » → what we do ------------------------------------- */
function initChallenges() {
  const grid = document.querySelector('.chal-grid');
  if (!grid || RM) return;
  const cards = [...grid.querySelectorAll('.chal-card')];
  const parts = cards.map((c) => ({ q: c.querySelector('.chal-flow__q'), arrow: c.querySelector('.chal-flow__arrow'), a: c.querySelector('.chal-flow__a') }));
  parts.forEach(({ q, arrow, a }) => { gsap.set([q, a], { opacity: 0, y: 12 }); gsap.set(arrow, { opacity: 0, x: -14 }); });
  ScrollTrigger.create({
    trigger: grid, ...ONCE,
    onEnter: () => parts.forEach(({ q, arrow, a }, i) => {
      gsap.timeline({ delay: 0.15 + i * 0.06 })
        .to(q, { opacity: 1, y: 0, duration: 0.45, ease: EASE, clearProps: 'transform,opacity' })
        .to(arrow, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }, '-=0.15')
        .to(a, { opacity: 1, y: 0, duration: 0.45, ease: EASE, clearProps: 'transform,opacity' }, '-=0.1');
    }),
  });
}

/* ---------- S4: vertical tabs on desktop, accordion on phones/tablets ------------------- */
function initVtabs() {
  const root = document.querySelector('[data-vtabs]');
  if (!root) return;
  const mq = window.matchMedia('(max-width: 991px)');
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[data-vtab-panel]')];
  const accs = panels.map((p) => p.querySelector('[data-vtab-acc]'));
  const bodies = panels.map((p) => p.querySelector('.vtab-panel__body'));
  let open = 0;

  const setAcc = (i, animate) => {
    open = i;
    bodies.forEach((b, n) => {
      const on = n === i;
      accs[n].setAttribute('aria-expanded', String(on));
      if (on && animate && !RM) {
        b.hidden = false;
        gsap.fromTo(b, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity', onComplete: () => ScrollTrigger.refresh() });
      } else b.hidden = !on;
    });
  };
  const apply = () => {
    if (mq.matches) {           // accordion: every item visible, its body collapsible
      root.classList.add('is-accordion');
      open = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
      panels.forEach((p, n) => { p.hidden = false; p.setAttribute('role', 'region'); p.removeAttribute('tabindex'); accs[n].hidden = false; });
      setAcc(open, false);
    } else {                    // tabs: tabs.js owns [hidden] again
      root.classList.remove('is-accordion');
      const sel = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
      panels.forEach((p, n) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('tabindex', '0'); p.hidden = n !== sel; accs[n].hidden = true; bodies[n].hidden = false; });
    }
    ScrollTrigger.refresh();
  };
  accs.forEach((b, i) => b.addEventListener('click', () => setAcc(open === i && b.getAttribute('aria-expanded') === 'true' ? -1 : i, true)));
  mq.addEventListener('change', apply);
  apply();
  // tabs.js (main.js) sets [hidden] when it initialises: re-apply once it has (it adds .is-ready)
  if (!root.classList.contains('is-ready')) {
    const mo = new MutationObserver(() => { if (root.classList.contains('is-ready')) { mo.disconnect(); apply(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
}

/* ---------- S8: layers slide together into one block (desktop, scrubbed) ------------------- */
function initLayers() {
  const stack = document.querySelector('[data-layers-stack]');
  if (!stack) return;
  const slabs = [...stack.querySelectorAll('[data-slab]')];
  const mid = (slabs.length - 1) / 2;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: stack, start: 'top 85%', end: 'center 50%', scrub: 0.6 } });
    slabs.forEach((s, i) => {
      const d = i - mid;
      tl.fromTo(s, { y: d * 44, x: (i % 2 ? 1 : -1) * 26, opacity: 0.55 }, { y: 0, x: 0, opacity: 1, ease: 'power2.out' }, 0);
    });
    tl.fromTo(stack, { '--joined': 0 }, { '--joined': 1, ease: 'none' }, 0);
    return () => gsap.set(slabs, { clearProps: 'all' });
  });
}

function initStaggers() {
  document.querySelectorAll('[data-stagger]').forEach((row) => reveal(row.querySelectorAll(':scope > *'), { trigger: row }));
}

initScrollLinks();
initOrbit();
initVtabs();
('requestIdleCallback' in window ? requestIdleCallback : (f) => setTimeout(f, 150))(() => {
  initStaggers(); initChallenges(); initLayers(); ScrollTrigger.refresh();
});
