// Homepage section behaviour (content is all static HTML; this only adds behaviour + motion).
//  What we do side tabs · Problem image cards · Solution expanding cards · Result thumbnail tabs.
// Motion: only the site eases ('eaOut' / 'eaInOut', see motion.js); every tween is interruption-safe.
import { gsap, ScrollTrigger, prefersReducedMotion, DUR } from './motion.js';
import { ONCE } from './motion/presets.js';
import { scrollToTarget } from './lenis.js';

const RM = () => prefersReducedMotion();

/* ---------- What we do: arrow keys follow the visual orientation --------------------- */
export function initSideTabs() {
  const list = document.querySelector('[data-side-tabs] [role="tablist"]');
  if (!list) return;
  const mq = window.matchMedia('(max-width: 991px)');
  const apply = () => list.setAttribute('aria-orientation', mq.matches ? 'horizontal' : 'vertical');
  mq.addEventListener('change', apply);
  apply();
}

/* ---------- Problem: entrance + swipe dots (phones) ---------------------------------- */
export function initProbCards() {
  const row = document.querySelector('[data-prob-cards]');
  if (!row) return;
  const cards = [...row.querySelectorAll('[data-prob-card]')];
  const dots = [...document.querySelectorAll('[data-prob-dot]')];
  if (!RM()) {
    gsap.set(cards, { y: 40, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: row, ...ONCE,
      onEnter: () => gsap.to(cards, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'eaOut', stagger: 0.12, clearProps: 'transform,opacity,visibility' }),
    });
  }
  // dots: follow the card in view; clicking scrolls the row smoothly
  const setDot = (i) => dots.forEach((d, n) => { if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting && en.intersectionRatio > 0.6) setDot(cards.indexOf(en.target)); });
  }, { root: row, threshold: [0.6] });
  cards.forEach((c) => io.observe(c));
  dots.forEach((d, i) => d.addEventListener('click', () => {
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    row.scrollTo({ left: cards[i].offsetLeft - pad, behavior: RM() ? 'auto' : 'smooth' });
  }));
}

/* ---------- Solution: expanding cards ------------------------------------------------- */
// Desktop: the column fractions tween (4.2 / 1 / 1 → 1 / 4.2 / 1, 0.9s eaInOut); each card gets its width +
// translateX from them (positions by transform → zero layout shift).
// The open card's content sits in a fixed-width inner wrapper (= the expanded width), so the
// card widens to reveal it and nothing re-wraps mid-animation. Phones/tablets: accordion.
export function initXcards() {
  const root = document.querySelector('[data-xcards]');
  if (!root) return;
  const cards = [...root.querySelectorAll('.xcard')];
  const heads = cards.map((c) => c.querySelector('.xcard__head'));
  const bodies = cards.map((c) => c.querySelector('.xcard__body'));
  const inners = cards.map((c) => c.querySelector('.xcard__inner'));
  const items = (i) => [...inners[i].children];
  const desktop = window.matchMedia('(min-width: 992px)');
  const OPEN = 4.2; const SHUT = 1;
  let current = 0; let tl = null; let touched = false;
  const cols = { c0: OPEN, c1: SHUT, c2: SHUT };
  const keys = Object.keys(cols);

  // geometry from the column fractions: width + translateX per card (no layout shift), label centred by transform
  let rowW = 0; let gap = 16; let shutW = 188;
  const measure = () => {
    rowW = root.clientWidth;
    const total = OPEN + SHUT * (cards.length - 1);
    shutW = (rowW - gap * (cards.length - 1)) * (SHUT / total);
    root.style.setProperty('--xopen-w', `${Math.round((rowW - gap * (cards.length - 1)) * (OPEN / total))}px`);
    root.style.setProperty('--xshut-w', `${Math.round(shutW)}px`);
  };
  const writeCols = () => {
    const fr = keys.map((k) => cols[k]); const sum = fr.reduce((a, v) => a + v, 0);
    let x = 0;
    fr.forEach((f, n) => {
      const w = (rowW - gap * (cards.length - 1)) * (f / sum);
      cards[n].style.width = `${w}px`;
      cards[n].style.transform = `translate3d(${x}px,0,0)`;
      cards[n].querySelector('.xcard__heading').style.transform = `translate3d(${(w - shutW) / 2}px,0,0)`;
      x += w + gap;
    });
  };
  const announce = (i) => root.dispatchEvent(new CustomEvent('tabs:show', { bubbles: true, detail: { key: cards[i].dataset.xcard, panel: bodies[i] } }));
  const setState = (i) => cards.forEach((c, n) => { c.classList.toggle('is-open', n === i); heads[n].setAttribute('aria-expanded', String(n === i)); });

  /* desktop */
  function openDesktop(i) {
    if (i === current) return;
    current = i;
    tl?.kill();                                     // interrupt: everything continues from where it is
    setState(i);
    const target = {}; keys.forEach((k, n) => { target[k] = n === i ? OPEN : SHUT; });
    if (bodies[i].hidden) { bodies[i].hidden = false; gsap.set(bodies[i], { autoAlpha: 0 }); gsap.set(items(i), { autoAlpha: 0, y: 16 }); }
    if (RM()) {
      Object.assign(cols, target); writeCols();
      bodies.forEach((b, n) => { b.hidden = n !== i; gsap.set(b, { clearProps: 'all' }); gsap.set(items(n), { clearProps: 'all' }); });
      heads.forEach((h, n) => gsap.set(h, { autoAlpha: n === i ? 0 : 1 }));
      bodies.forEach((b) => { b.style.pointerEvents = ''; });
      announce(i); return;
    }
    tl = gsap.timeline({
      onComplete: () => {
        bodies.forEach((b, n) => { b.style.pointerEvents = ''; if (n !== current) { b.hidden = true; gsap.set(b, { clearProps: 'opacity,visibility' }); gsap.set(items(n), { clearProps: 'all' }); } });
        announce(current);                            // demos (slider sweep, step rules) start only now
        // no ScrollTrigger.refresh(): the row is a fixed 600px, nothing on the page moved
      },
    });
    // collapsing cards are clickable immediately: their label is live again and their white layer lets clicks through
    heads.forEach((h, n) => { if (n !== i) gsap.set(h, { visibility: 'visible' }); });
    bodies.forEach((b, n) => { b.style.pointerEvents = n === i ? '' : 'none'; });
    // a) outgoing content fades out + slides down 12px, then its white layer goes
    bodies.forEach((b, n) => {
      if (n === i || b.hidden) return;
      tl.to(items(n), { autoAlpha: 0, y: 12, duration: DUR.micro, ease: 'eaOut' }, 0);
      tl.to(b, { autoAlpha: 0, duration: 0.35, ease: 'eaOut' }, 0.15);
    });
    // b) the columns tween; labels swap at the same time
    tl.to(cols, { ...target, duration: DUR.layout, ease: 'eaInOut', onUpdate: writeCols }, 0.1);
    tl.to(heads[i], { autoAlpha: 0, duration: 0.3, ease: 'eaOut' }, 0.05);
    heads.forEach((h, n) => { if (n !== i) tl.to(h, { opacity: 1, duration: DUR.ui, ease: 'eaOut' }, 0.4); });
    // c) incoming: white layer, then label → H3 → demo → steps → button
    // (white layer starts once the card is already widening → no narrow white sliver)
    tl.to(bodies[i], { autoAlpha: 1, duration: 0.35, ease: 'eaOut' }, 0.1);
    tl.to(items(i), { autoAlpha: 1, y: 0, duration: 0.6, ease: 'eaOut', stagger: 0.06 }, 0.45);
  }

  /* phones / tablets: accordion (one open at a time, height 0.6s eaInOut) */
  function toggleAccordion(i) {
    const closing = !bodies[i].hidden;
    const next = closing ? -1 : i;
    bodies.forEach((b, n) => {
      if (n === next || b.hidden) return;
      heads[n].setAttribute('aria-expanded', 'false'); cards[n].classList.remove('is-open');
      if (RM()) { b.hidden = true; return; }
      gsap.to(b, { height: 0, duration: 0.6, ease: 'eaInOut', overwrite: 'auto', onComplete: () => { b.hidden = true; gsap.set(b, { clearProps: 'height' }); ScrollTrigger.refresh(); } });
    });
    current = next;
    if (next < 0) return;
    heads[next].setAttribute('aria-expanded', 'true'); cards[next].classList.add('is-open');
    bodies[next].hidden = false;
    if (!RM()) gsap.fromTo(bodies[next], { height: 0 }, { height: 'auto', duration: 0.6, ease: 'eaInOut', overwrite: 'auto', clearProps: 'height', onComplete: () => { announce(next); ScrollTrigger.refresh(); } });
    else announce(next);
  }

  const mode = () => {
    tl?.kill(); tl = null;
    if (current < 0) current = 0;
    setState(current);
    bodies.forEach((b, n) => { b.hidden = n !== current; gsap.set(b, { clearProps: 'all' }); gsap.set(items(n), { clearProps: 'all' }); });
    if (desktop.matches) {
      keys.forEach((k, n) => { cols[k] = n === current ? OPEN : SHUT; }); measure(); writeCols();
      heads.forEach((h, n) => gsap.set(h, { autoAlpha: n === current ? 0 : 1 }));
    } else {
      cards.forEach((c) => { c.style.width = ''; c.style.transform = ''; c.querySelector('.xcard__heading').style.transform = ''; });
      heads.forEach((h) => gsap.set(h, { clearProps: 'all' }));
    }
    ScrollTrigger.refresh();
  };

  heads.forEach((h, i) => h.addEventListener('click', () => { touched = true; (desktop.matches ? openDesktop : toggleAccordion)(i); }));
  // arrows move focus between the card buttons (Enter / Space expand, native button behaviour)
  root.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const k = heads.indexOf(document.activeElement);
    if (!step || k < 0) return;
    e.preventDefault();
    for (let n = 1; n <= heads.length; n++) {
      const h = heads[(k + step * n + heads.length * 2) % heads.length];
      if (getComputedStyle(h).visibility !== 'hidden') { h.focus(); break; }
    }
  });
  new ResizeObserver(() => { if (desktop.matches) { measure(); writeCols(); } }).observe(root);
  desktop.addEventListener('change', mode);
  root.classList.add('is-ready');
  mode();

  // one-time hint that the cards are interactive: the next card pulses once (desktop)
  if (!RM()) ScrollTrigger.create({
    trigger: root, ...ONCE,
    onEnter: () => setTimeout(() => {
      if (touched || !desktop.matches) return;
      const next = cards[(current + 1) % cards.length];
      next.classList.add('is-hint');
      next.addEventListener('animationend', () => next.classList.remove('is-hint'), { once: true });
    }, 1400),
  });
}

/* ---------- Result: after a thumbnail click, bring the panel top into view --------------- */
export function initThumbTabs() {
  const root = document.querySelector('.thumb-tabs');
  if (!root) return;
  const panels = root.querySelector('.tabs__panels');
  root.querySelector('.thumb-tabs__list').addEventListener('click', (e) => {
    if (!e.target.closest('[role="tab"]')) return;
    const headerH = document.querySelector('[data-header]')?.offsetHeight ?? 0;
    if (panels.getBoundingClientRect().top < headerH) setTimeout(() => scrollToTarget(panels), 320);
  });
}
