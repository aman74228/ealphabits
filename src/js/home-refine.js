// Homepage refinement (Part A) behaviour. Content is all static HTML; this only adds behaviour.
//  A1 side tabs: arrow keys follow the visual orientation (vertical list on desktop, pill row on phones).
//  A3 expanding cards: one card open at a time; GSAP Flip on desktop, accordion on phones/tablets.
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion.js';
import { Flip } from 'gsap/Flip';
import { ONCE } from './motion/presets.js';
import { scrollToTarget } from './lenis.js';

gsap.registerPlugin(Flip);
const RM = () => prefersReducedMotion();

/* ---------- A1 -------------------------------------------------------------------- */
export function initSideTabs() {
  const list = document.querySelector('[data-side-tabs] [role="tablist"]');
  if (!list) return;
  const mq = window.matchMedia('(max-width: 991px)');
  const apply = () => list.setAttribute('aria-orientation', mq.matches ? 'horizontal' : 'vertical');
  mq.addEventListener('change', apply);
  apply();
}

/* ---------- A3 -------------------------------------------------------------------- */
export function initXcards() {
  const root = document.querySelector('[data-xcards]');
  if (!root) return;
  const cards = [...root.querySelectorAll('.xcard')];
  const heads = cards.map((c) => c.querySelector('.xcard__head'));
  const bodies = cards.map((c) => c.querySelector('.xcard__body'));
  const desktop = window.matchMedia('(min-width: 992px)');
  let current = Math.max(0, cards.findIndex((c) => c.classList.contains('is-open')));
  let touched = false;

  const announce = (i) => root.dispatchEvent(new CustomEvent('tabs:show', { bubbles: true, detail: { key: cards[i].dataset.xcard, panel: bodies[i] } }));
  const paint = () => cards.forEach((c, n) => {
    const on = n === current;
    c.classList.toggle('is-open', on);
    heads[n].setAttribute('aria-expanded', String(on));
    bodies[n].hidden = !on;
  });

  function open(i, { animate = true } = {}) {
    if (desktop.matches) {
      if (i === current) return;
      const state = !RM() && animate ? Flip.getState(cards) : null;
      current = i; paint();
      if (state) {
        Flip.from(state, { duration: 0.6, ease: 'power3.inOut', scale: false, absolute: false, onComplete: () => ScrollTrigger.refresh() });
        gsap.fromTo(bodies[i].children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, delay: 0.3, ease: 'power3.out', clearProps: 'opacity,transform' });
      } else ScrollTrigger.refresh();
      announce(i);
      return;
    }
    // accordion: toggle, at most one open
    const closing = i === current && !bodies[i].hidden;
    current = closing ? -1 : i;
    paint();
    if (!closing && animate && !RM()) {
      gsap.fromTo(bodies[i], { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'height,opacity', onComplete: () => ScrollTrigger.refresh() });
    } else ScrollTrigger.refresh();
    if (!closing) announce(i);
  }

  heads.forEach((h, i) => h.addEventListener('click', () => { touched = true; open(i); }));
  // desktop: the whole collapsed card is clickable; hover (with a short intent delay) expands too
  cards.forEach((c, i) => {
    c.addEventListener('click', (e) => { if (desktop.matches && i !== current && !e.target.closest('.xcard__head')) { touched = true; open(i); } });
    // hover intent needs real pointer movement: content scrolling under a resting cursor must not open cards
    let t = null;
    c.addEventListener('pointermove', (e) => {
      if (t || e.pointerType !== 'mouse' || !desktop.matches || i === current) return;
      t = setTimeout(() => { t = null; touched = true; open(i); }, 220);
    });
    c.addEventListener('pointerleave', () => { clearTimeout(t); t = null; });
  });
  // arrow keys move between the card buttons
  root.addEventListener('keydown', (e) => {
    const k = heads.indexOf(document.activeElement);
    if (k < 0) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    heads[(k + step + heads.length) % heads.length].focus();
  });

  const mode = () => {
    if (current < 0) current = 0;
    paint();
    ScrollTrigger.refresh();
  };
  desktop.addEventListener('change', mode);
  root.classList.add('is-ready');
  mode();

  // one-time hint: the next card pulses once when the row first comes into view (desktop)
  if (!RM()) {
    ScrollTrigger.create({
      trigger: root, ...ONCE,
      onEnter: () => setTimeout(() => {
        if (touched || !desktop.matches) return;
        const next = cards[(current + 1) % cards.length];
        next.classList.add('is-hint');
        next.addEventListener('animationend', () => next.classList.remove('is-hint'), { once: true });
      }, 1400),
    });
  }
}

/* ---------- A4 -------------------------------------------------------------------- */
// The thumbnails sit below a tall panel: after a thumbnail click, bring the panel's top into view if it is above the fold.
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
