// Scroll reveals and section-specific motion for §4.3–§4.7 (BUILD_SPEC §6).
// Content is fully visible without JS; initial "from" states are only applied here.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';
import { SplitText } from 'gsap/SplitText';
import { initBeforeAfter } from '../before-after.js';

gsap.registerPlugin(SplitText);

const ONCE = { start: 'top 80%', once: true };

/** Standard reveal: H2 lines rise (masked), body fades up, then items stagger. */
function revealSections() {
  document.querySelectorAll('[data-reveal]').forEach((section) => {
    const h2 = section.querySelector('[data-split]');
    const items = [...section.querySelectorAll(':scope [data-reveal-item]')].filter((el) => !el.closest('[hidden]'));
    const tl = gsap.timeline({ scrollTrigger: { trigger: section, ...ONCE } });
    if (h2) {
      const split = SplitText.create(h2, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
      tl.from(split.lines, { yPercent: 100, duration: 0.8, stagger: 0.08, ease: 'power3.out' });
    }
    if (items.length) tl.from(items, { y: 28, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }, h2 ? '-=0.5' : 0);
  });
}

/** Orange top rules draw left → right (Problem columns, Solution step cards). */
function drawRules(scope, delay = 0) {
  const rules = scope.querySelectorAll('.rule-top');
  if (!rules.length) return;
  gsap.fromTo(rules, { '--rule': 0 }, { '--rule': 1, duration: 0.8, stagger: 0.12, delay, ease: 'power2.inOut' });
}

/** Count-ups for spec tiles ("50+" up, "0" counts down from data-from). */
function countUp(scope) {
  scope.querySelectorAll('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    const from = Number(el.dataset.from ?? 0);
    const suffix = el.dataset.suffix ?? '';
    const obj = { v: from };
    gsap.to(obj, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = `${Math.round(obj.v)}${suffix}`; } });
  });
}

/** Solution Camera AI: before/after slider sweeps once when first shown. */
let sliders = [];
function drawSolutionBox(scope) {
  sliders.filter((sl) => scope.contains(sl.el)).forEach((sl) => sl.autoSweep());
}

/** How it works rail runs from the first to the last number circle (never past step 4). */
export function sizeRails() {
  document.querySelectorAll('[data-hiw]').forEach((hiw) => {
    if (hiw.closest('[hidden]')) return;
    const nums = hiw.querySelectorAll('.hiw__num');
    const rail = hiw.querySelector('.hiw__rail');
    if (nums.length < 2 || !rail) return;
    // Layout positions (offset*), so entrance transforms on the numbers don't skew the length.
    const pos = (n) => ({ x: n.parentElement.offsetLeft + n.offsetLeft + n.offsetWidth / 2, y: n.parentElement.offsetTop + n.offsetTop + n.offsetHeight / 2 });
    const a = pos(nums[0]);
    const b = pos(nums[nums.length - 1]);
    const horizontal = Math.abs(b.y - a.y) < 4;
    const len = horizontal ? b.x - a.x : b.y - a.y;
    rail.style.setProperty('--rail-len', `${Math.max(0, Math.round(len))}px`);
  });
}

/** Card overlays (boxes/chips) pop in after the card. */
function popOverlays(scope, delay = 0) {
  const els = scope.querySelectorAll('.wwd-card .ov-box, .wwd-card .ov-tag, .wwd-card .ov-chip, .wwd-card .ov-stack, .wwd-card .ov-readout, .wwd-card .ov-code, .wwd-card .ov-fields, .wwd-card .ov-clause, .wwd-card .ov-pin, .wwd-card .ov-keybadge, .wwd-card .ov-ring');
  if (!els.length) return;
  gsap.fromTo(els, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.05, delay, ease: 'back.out(1.6)', clearProps: 'transform' });
}

/** How it works: rail fills with scroll (scrub); each step's mockup rises as the rail reaches it. */
const hiwTriggers = new Map();
function setupHowItWorks(hiw) {
  hiwTriggers.get(hiw)?.forEach((t) => t.kill());
  const fill = hiw.querySelector('.hiw__fill');
  const steps = [...hiw.querySelectorAll('[data-hiw-step]')];
  const desktop = window.matchMedia('(min-width: 992px)').matches;
  const triggers = [];
  const axis = desktop ? 'scaleX' : 'scaleY';
  gsap.set(fill, { scaleX: desktop ? 0 : 1, scaleY: desktop ? 1 : 0 });
  triggers.push(gsap.to(fill, {
    [axis]: 1, ease: 'none',
    scrollTrigger: { trigger: hiw.querySelector('.hiw__track'), start: desktop ? 'top 75%' : 'top 70%', end: desktop ? 'top 30%' : 'bottom 60%', scrub: 0.6 },
  }).scrollTrigger);
  steps.forEach((step, i) => {
    const mock = step.querySelector('.phone, .pipe');
    const num = step.querySelector('.hiw__num');
    gsap.set([mock, num], { autoAlpha: 0, y: 30 });
    triggers.push(ScrollTrigger.create({
      trigger: desktop ? hiw.querySelector('.hiw__track') : step,
      start: desktop ? `top ${75 - i * 11}%` : 'top 78%',
      once: true,
      onEnter: () => gsap.to([num, mock], { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }),
    }));
  });
  hiwTriggers.set(hiw, triggers);
}

export function initSections() {
  sliders = initBeforeAfter();
  sizeRails();
  document.fonts?.ready.then(sizeRails);
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(sizeRails, 100); });
  document.addEventListener('tabs:change', sizeRails);

  if (prefersReducedMotion()) {
    // Static: rules drawn, numbers final, rails full, slider at its settled position.
    return;
  }

  revealSections();

  // Problem: rules draw on reveal (active panel) and on every tab switch
  const problem = document.querySelector('#problem');
  if (problem) {
    ScrollTrigger.create({ trigger: problem, ...ONCE, onEnter: () => drawRules(problem.querySelector('.tabs__panel:not([hidden])'), 0.4) });
    gsap.set(problem.querySelectorAll('.rule-top'), { '--rule': 0 });
  }
  const solution = document.querySelector('#solution');
  if (solution) {
    gsap.set(solution.querySelectorAll('.rule-top'), { '--rule': 0 });
    ScrollTrigger.create({ trigger: solution.querySelector('.tabs__panels'), ...ONCE, onEnter: () => {
      const p = solution.querySelector('.tabs__panel:not([hidden])');
      drawRules(p, 0.2); drawSolutionBox(p);
    } });
  }

  // What we do: overlays pop on reveal
  const wwd = document.querySelector('#what-we-do');
  if (wwd) ScrollTrigger.create({ trigger: wwd.querySelector('.tabs__panels'), ...ONCE, onEnter: () => popOverlays(wwd.querySelector('.tabs__panel:not([hidden])'), 0.5) });

  // Certifications: subtle stagger
  const certs = document.querySelectorAll('[data-cert]');
  if (certs.length) gsap.from(certs, { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '.certs__grid', ...ONCE } });

  // Result: tiles stagger + count-ups on reveal
  const result = document.querySelector('#result');
  if (result) {
    const first = result.querySelector('.tabs__panel:not([hidden])');
    gsap.set(result.querySelectorAll('.tile'), { autoAlpha: 0, y: 16 });
    ScrollTrigger.create({ trigger: result.querySelector('.tabs__panels'), ...ONCE, onEnter: () => {
      gsap.to(first.querySelectorAll('.tile'), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' });
      countUp(first);
    } });
    result.querySelectorAll('[data-hiw]').forEach((hiw) => { if (!hiw.closest('[hidden]')) setupHowItWorks(hiw); });
  }

  // 4.8 One team: banner parallax (desktop) + cards stagger
  const mmP = gsap.matchMedia();
  mmP.add('(min-width: 768px)', () => {
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  const teamCards = document.querySelectorAll('[data-team-card]');
  if (teamCards.length) gsap.from(teamCards, { y: 32, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '.team-cards', ...ONCE } });

  // 4.9 Fit check: columns rise, orange rules draw, ticks draw in one by one
  const fitCols = document.querySelectorAll('[data-fit-col]');
  if (fitCols.length) {
    const ticks = document.querySelectorAll('.fit-tick');
    gsap.set(ticks, { '--draw': 1 });
    gsap.set(fitCols, { '--rule': 0 });
    gsap.timeline({ scrollTrigger: { trigger: '.fit-cols', ...ONCE } })
      .from(fitCols, { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity,visibility' })
      .to(fitCols, { '--rule': 1, duration: 0.8, stagger: 0.12, ease: 'power2.inOut' }, 0.1)
      .to(ticks, { '--draw': 0, duration: 0.45, stagger: 0.12, ease: 'power2.out' }, 0.4);
  }

  // 4.11 Insights: cards stagger
  const blogCards = document.querySelectorAll('[data-blog-card]');
  if (blogCards.length) gsap.from(blogCards, { y: 32, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '.blog-cards', ...ONCE } });

  // Tab switches: run the incoming panel's details
  document.addEventListener('tabs:show', (e) => {
    const { panel } = e.detail;
    const section = panel.closest('section');
    if (!section) return;
    if (section.id === 'problem') drawRules(panel, 0.25);
    if (section.id === 'solution') { drawRules(panel, 0.3); drawSolutionBox(panel); }
    if (section.id === 'what-we-do') popOverlays(panel, 0.4);
    if (section.id === 'result') {
      gsap.fromTo(panel.querySelectorAll('.tile'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05, delay: 0.2, ease: 'power3.out' });
      countUp(panel);
    }
  });
  document.addEventListener('tabs:change', (e) => {
    const { panel } = e.detail;
    sizeRails();
    panel.querySelectorAll('[data-hiw]').forEach(setupHowItWorks);
    ScrollTrigger.refresh();
  });

  let lastDesktop = window.matchMedia('(min-width: 992px)').matches;
  window.matchMedia('(min-width: 992px)').addEventListener('change', (m) => {
    if (m.matches === lastDesktop) return;
    lastDesktop = m.matches;
    document.querySelectorAll('[data-hiw]').forEach((h) => { if (!h.closest('[hidden]')) setupHowItWorks(h); });
  });
}
