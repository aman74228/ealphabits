// Scroll reveals and section-specific motion for §4.3–§4.7 (BUILD_SPEC §6).
// Content is fully visible without JS; initial "from" states are only applied here.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';
import { SplitText } from 'gsap/SplitText';
import { initBeforeAfter } from '../before-after.js';

gsap.registerPlugin(SplitText);

const ONCE = { start: 'top 92%', once: true }; // same as presets: reveal as soon as content enters
// One reveal rhythm for every page: shared presets (SPEC_SHARED §2).
import { EASE, REVEAL as RISE, DRAW } from '../motion/presets.js';

// Triggers created while a parent still carries its reveal offset start 28px late;
// re-measure once reveals settle (debounced so it never runs mid-scroll more than once).
let refreshTimer;
function refreshSoon() { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250); }

/** Standard reveal, one sequence per heading group: kicker → H2 lines → intro → items (stagger 0.06).
 *  Nothing in the group appears on its own before or after the rest. */
function revealSections() {
  document.querySelectorAll('[data-reveal]').forEach((section) => {
    const h2 = section.querySelector('[data-split]');
    const kicker = section.querySelector('[data-kicker]');
    const items = [...section.querySelectorAll(':scope [data-reveal-item]')].filter((el) => !el.closest('[hidden]'));
    if (kicker) gsap.set(kicker, { y: 12, opacity: 0 });
    if (items.length) gsap.set(items, { y: RISE.y, opacity: 0 });
    ScrollTrigger.create({
      trigger: section, ...ONCE,
      onEnter: () => {
        const tl = gsap.timeline({ onComplete: refreshSoon });
        let t = 0;
        if (kicker) { tl.to(kicker, { y: 0, opacity: 1, duration: 0.5, ease: EASE, clearProps: 'transform,opacity' }, 0); t = 0.06; }
        if (h2) {
          // Split only now (not at load): keeps the layout work off the critical path.
          const split = SplitText.create(h2, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
          tl.from(split.lines, { yPercent: 100, duration: 0.55, stagger: 0.06, ease: EASE }, t);
          t += 0.06 * split.lines.length;
        }
        if (items.length) tl.to(items, { y: 0, opacity: 1, duration: RISE.duration, stagger: RISE.stagger, ease: EASE, clearProps: RISE.clearProps }, t);
      },
    });
  });
}

/** Orange top rules draw left → right (Problem columns, Solution step cards). */
function drawRules(scope, delay = 0) {
  const rules = scope.querySelectorAll('.rule-top');
  if (!rules.length) return;
  gsap.fromTo(rules, { '--rule': 0 }, { '--rule': 1, ...DRAW, delay });
}

/** Count-ups for spec panel stats (numbers in [data-count]). */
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
    gsap.set([mock, num], { autoAlpha: 0, y: RISE.y });
    triggers.push(ScrollTrigger.create({
      trigger: desktop ? hiw.querySelector('.hiw__track') : step,
      start: 'top 92%',
      once: true,
      onEnter: () => gsap.to([num, mock], { autoAlpha: 1, y: 0, duration: RISE.duration, stagger: RISE.stagger, delay: desktop ? i * 0.06 : 0, ease: EASE }),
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
  // Every refresh measures with pending reveal offsets removed, so triggers nested inside
  // not-yet-revealed elements start at the right place; offsets are restored afterwards.
  let parked = [];
  ScrollTrigger.addEventListener('refreshInit', () => {
    parked = gsap.utils.toArray('[data-reveal-item], [data-kicker], [data-team-card], [data-blog-card], [data-cert], [data-fit-col]')
      .map((el) => [el, gsap.getProperty(el, 'y')]).filter(([, y]) => y !== 0);
    parked.forEach(([el]) => gsap.set(el, { y: 0 }));
  });
  ScrollTrigger.addEventListener('refresh', () => {
    parked.forEach(([el, y]) => gsap.set(el, { y }));
    parked = [];
  });

  // Problem: rules draw on reveal (active panel) and on every tab switch
  const problem = document.querySelector('#problem');
  if (problem) {
    ScrollTrigger.create({ trigger: problem, ...ONCE, onEnter: () => drawRules(problem.querySelector('.tabs__panel:not([hidden])'), 0.15) });
    gsap.set(problem.querySelectorAll('.rule-top'), { '--rule': 0 });
  }
  const solution = document.querySelector('#solution');
  if (solution) {
    gsap.set(solution.querySelectorAll('.rule-top'), { '--rule': 0 });
    ScrollTrigger.create({ trigger: solution.querySelector('.tabs__panels, [data-xcards]'), ...ONCE, onEnter: () => {
      const p = solution.querySelector('.tabs__panel:not([hidden]), .xcard__body:not([hidden])');
      drawRules(p, 0.2); drawSolutionBox(p);
    } });
  }

  // What we do: overlays pop on reveal
  const wwd = document.querySelector('#what-we-do');
  if (wwd) ScrollTrigger.create({ trigger: wwd.querySelector('.tabs__panels'), ...ONCE, onEnter: () => popOverlays(wwd.querySelector('.tabs__panel:not([hidden])'), 0.2) });

  // Certifications: subtle stagger
  const certs = document.querySelectorAll('[data-cert]');
  if (certs.length) gsap.from(certs, { ...RISE, scrollTrigger: { trigger: '.certs__grid', ...ONCE } });

  // Result: tiles stagger + count-ups on reveal
  const result = document.querySelector('#result');
  if (result) {
    const first = result.querySelector('.tabs__panel:not([hidden])');
    gsap.set(result.querySelectorAll('.spec-row'), { opacity: 0, y: 12 });
    ScrollTrigger.create({ trigger: result.querySelector('.tabs__panels'), ...ONCE, onEnter: () => {
      countUp(first); // stats count up, then spec rows stagger in (0.05s)
      gsap.to(first.querySelectorAll('.spec-row'), { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, delay: 0.15, ease: EASE });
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
  if (teamCards.length) gsap.from(teamCards, { ...RISE, scrollTrigger: { trigger: '.team-cards', ...ONCE } });

  // 4.9 Fit check: columns rise, orange rules draw, ticks draw in one by one
  const fitCols = document.querySelectorAll('[data-fit-col]');
  if (fitCols.length) {
    const ticks = document.querySelectorAll('.fit-tick');
    gsap.set(ticks, { '--draw': 1 });
    gsap.set(fitCols, { '--rule': 0 });
    gsap.timeline({ scrollTrigger: { trigger: '.fit-cols', ...ONCE } })
      .from(fitCols, RISE)
      .to(fitCols, { '--rule': 1, ...DRAW }, 0.1)
      .to(ticks, { '--draw': 0, duration: 0.45, stagger: DRAW.stagger, ease: 'power2.out' }, 0.4);
  }

  // 4.11 Insights: cards stagger
  const blogCards = document.querySelectorAll('[data-blog-card]');
  if (blogCards.length) gsap.from(blogCards, { ...RISE, scrollTrigger: { trigger: '.blog-cards', ...ONCE } });

  // Tab switches: run the incoming panel's details
  document.addEventListener('tabs:show', (e) => {
    const { panel } = e.detail;
    const section = panel.closest('section');
    if (!section) return;
    if (section.id === 'problem') drawRules(panel, 0.25);
    if (section.id === 'solution') { drawRules(panel, 0.15); drawSolutionBox(panel); }
    if (section.id === 'what-we-do') popOverlays(panel, 0.4);
    if (section.id === 'result') {
      gsap.fromTo(panel.querySelectorAll('.spec-row'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, delay: 0.2, ease: EASE });
      countUp(panel);
    }
  });
  document.addEventListener('tabs:change', (e) => {
    const { panel } = e.detail;
    sizeRails();
    panel.querySelectorAll('[data-hiw]').forEach(setupHowItWorks);
    ScrollTrigger.refresh();
  });

  // Triggers are created at idle (after load), so measure once now with reveal offsets parked.
  ScrollTrigger.refresh();

  let lastDesktop = window.matchMedia('(min-width: 992px)').matches;
  window.matchMedia('(min-width: 992px)').addEventListener('change', (m) => {
    if (m.matches === lastDesktop) return;
    lastDesktop = m.matches;
    document.querySelectorAll('[data-hiw]').forEach((h) => { if (!h.closest('[hidden]')) setupHowItWorks(h); });
  });
}
