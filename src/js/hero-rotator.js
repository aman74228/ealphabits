// Hero rotator (§4.1). All four slides are already in the HTML; this only
// switches which one is active.
//  - Word: BetterUp-style reel in a FIXED-width slot (longest word + padding), so
//    "Smarter" and "across every operation." never move. The reel slides up one row
//    per slide; neighbours fade to 25%; clone rows make the loop seamless.
//  - Sub-line/CTA and visual cross-fade in sync; each visual plays its own timeline.
//  - 4.5s per slide, progress shown in the active dot. Pauses on hover, focus,
//    tap, the pause button, when off-screen and when the tab is hidden.
//  - Reduced motion: static slide 1, dots still switch (instantly).
import { gsap, prefersReducedMotion } from './motion.js';
import { createVisualTimelines } from './animations/hero-visuals.js';

const DURATION = 4.5;

export function initHero() {
  const root = document.querySelector('[data-hero]');
  if (!root) return;

  const title = root.querySelector('.hero__title');
  const slot = root.querySelector('[data-hero-slot]');
  const reel = slot.querySelector('[data-hero-reel]');
  const rows = [...reel.querySelectorAll('.hero__word')];          // incl. clones
  const words = rows.filter((w) => !w.hasAttribute('data-clone'));  // real words (row = index + 1)
  const slides = [...root.querySelectorAll('.hero__slide')];
  const visuals = [...root.querySelectorAll('.hero__visual')];
  const dots = [...root.querySelectorAll('.hero__dot')];
  const pauseBtn = root.querySelector('[data-hero-pause]');
  const count = slides.length;

  const reduce = prefersReducedMotion();
  const vtl = createVisualTimelines(visuals, { reduce });

  let index = 0;
  let timer = null;      // progress tween on the active dot
  let switching = null;  // current slide-change timeline
  const pos = { p: 0 };  // reel position (0..count); row of word i is i + 1
  const state = { hover: false, focus: false, user: false, offscreen: false, hidden: document.hidden, modal: false };

  // ---- Accessibility state for inactive slides --------------------------
  function applyA11y(i) {
    words.forEach((w, n) => { if (n === i) w.removeAttribute('aria-hidden'); else w.setAttribute('aria-hidden', 'true'); });
    slides.forEach((s, n) => { s.inert = n !== i; s.setAttribute('aria-hidden', String(n !== i)); });
    visuals.forEach((v, n) => v.setAttribute('aria-hidden', String(n !== i)));
    dots.forEach((d, n) => { if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }

  // ---- Fixed slot width = widest word + padding (measured once fonts are ready) --
  function sizeSlot() {
    const fs = parseFloat(getComputedStyle(title).fontSize);
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    title.appendChild(probe);
    const widest = Math.max(...words.map((w) => { probe.textContent = w.textContent; return probe.getBoundingClientRect().width; }));
    probe.remove();
    title.style.setProperty('--slot-w', `${((widest / fs) + 0.8).toFixed(3)}em`); // + 0.4em padding each side
  }

  // Reel: position + per-row opacity from distance to the active row.
  function renderReel(p) {
    reel.style.setProperty('--p', p);
    rows.forEach((r, k) => { r.style.opacity = Math.max(0.25, 1 - Math.abs(k - (p + 1)) * 0.75); });
  }

  // ---- Slide change ---------------------------------------------------------
  function show(next, { animate = true } = {}) {
    next = (next + count) % count;
    if (next === index) return;
    const prev = index;
    index = next;
    switching?.progress(1).kill();
    applyA11y(next);
    vtl[prev]?.pause();

    const wOut = words[prev]; const wIn = words[next];
    const sOut = slides[prev]; const sIn = slides[next];
    const vOut = visuals[prev]; const vIn = visuals[next];

    const finish = () => {
      [wOut, sOut, vOut].forEach((el) => el.classList.remove('is-active'));
      [wIn, sIn, vIn].forEach((el) => el.classList.add('is-active'));
      if (pos.p >= count) pos.p -= count; // wrapped onto the clone rows → snap back seamlessly
      renderReel(pos.p);
      gsap.set([sOut, sIn, vOut, vIn], { clearProps: 'all' });
    };

    // Forward wrap (last → first) scrolls onto the clone of the first word, then snaps.
    const target = next === 0 && prev === count - 1 ? count : next;

    if (!animate || reduce) {
      pos.p = next;
      finish();
      vtl[next]?.restart(true);
      return;
    }

    vIn.classList.add('is-active');
    vtl[next]?.restart(true);

    switching = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: finish })
      .to(pos, { p: target, duration: 0.8, onUpdate: () => renderReel(pos.p) }, 0)
      .to(sOut, { autoAlpha: 0, y: -8, duration: 0.35, ease: 'power2.in' }, 0)
      .fromTo(sIn, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 0.25)
      .fromTo(vIn, { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: 'power2.out' }, 0.05)
      .to(vOut, { autoAlpha: 0, duration: 0.6, ease: 'power1.inOut' }, 0.05);
  }

  // ---- Timer ----------------------------------------------------------------
  const paused = () => state.hover || state.focus || state.user || state.offscreen || state.hidden || state.modal;

  function startTimer() {
    timer?.kill();
    dots.forEach((d) => gsap.set(d.querySelector('.hero__dot-fill'), { scaleX: 0 }));
    if (reduce) return;
    timer = gsap.fromTo(dots[index].querySelector('.hero__dot-fill'), { scaleX: 0 }, {
      scaleX: 1, duration: DURATION, ease: 'none',
      onComplete: () => { show(index + 1); startTimer(); },
    });
    if (paused()) timer.pause();
  }
  function syncPlayState() {
    if (!timer) return;
    if (paused()) timer.pause(); else timer.resume();
    root.classList.toggle('is-paused', paused());
  }

  // ---- Pause triggers ---------------------------------------------------------
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { state.hover = true; syncPlayState(); } });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { state.hover = false; syncPlayState(); } });
  root.addEventListener('focusin', () => { state.focus = true; syncPlayState(); });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) { state.focus = false; syncPlayState(); } });
  // Tap (touch/pen) on the hero's non-interactive area toggles pause.
  root.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'mouse' || e.target.closest('button, a')) return;
    setUserPaused(!state.user);
  });
  function setUserPaused(v) {
    state.user = v;
    // Icon + label reflect the user's choice (hover/focus pauses are transient and don't flip it).
    pauseBtn.classList.toggle('is-paused', v);
    pauseBtn.setAttribute('aria-label', v ? 'Play rotation' : 'Pause rotation');
    syncPlayState();
  }
  pauseBtn.addEventListener('click', () => setUserPaused(!state.user));

  new IntersectionObserver(([entry]) => {
    state.offscreen = !entry.isIntersecting;
    syncPlayState();
    if (entry.isIntersecting) vtl[index]?.resume(); else vtl[index]?.pause();
  }, { threshold: 0.15 }).observe(root);
  document.addEventListener('visibilitychange', () => { state.hidden = document.hidden; syncPlayState(); });
  // No rotation behind an open modal (keeps the trigger slide active for focus return).
  document.addEventListener('modal:open', () => { state.modal = true; syncPlayState(); });
  document.addEventListener('modal:close', () => { state.modal = false; syncPlayState(); });

  // ---- Dots -------------------------------------------------------------------
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); startTimer(); }));
  root.querySelector('.hero__dots').addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (dots.indexOf(document.activeElement) + step + count) % count;
    dots[i].focus(); show(i); startTimer();
  });

  // ---- Init -------------------------------------------------------------------
  root.classList.toggle('is-static', reduce);
  applyA11y(0);
  renderReel(0);
  sizeSlot();
  document.fonts?.ready.then(sizeSlot);

  vtl[0]?.restart(true);
  startTimer();
  // After load, let the other slides' images preload before their first appearance.
  const warm = () => root.classList.add('is-warm');
  if (document.readyState === 'complete') warm(); else window.addEventListener('load', warm, { once: true });

  return { show, pause: () => setUserPaused(true), play: () => setUserPaused(false), get index() { return index; } };
}
