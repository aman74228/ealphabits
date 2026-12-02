// Hero (§4.1, full-bleed). All four slides (word, sub-line, CTA, proof chip) are in the
// static HTML; this only switches the active one.
//  - Word: glass stack inside a FIXED-width slot (sized to the longest word), so
//    "Smarter" and "across every operation." never move. The whole stack slides up one
//    row per change (0.8s, power3.inOut); the outgoing word blurs (4px) and fades to
//    40%, the incoming box brightens with an orange inner glow. Clones make the loop seamless.
//  - Background photo crossfades (0.8s, symmetric ease) with a slow Ken Burns zoom (1 → 1.06).
//  - Chip, sub-line and CTA crossfade and rise 12px.
//  - Sync: one index drives everything, all started in the same frame; the photo, the
//    word and the copy all flip at the same midpoint (~0.4s).
//  - CONFIG.HERO_INTERVAL per slide; progress drives the active dot and the pause ring.
//  - Pauses on hover, focus, tap, the pause button, off-screen, hidden tab, open modal.
//  - Reduced motion: static slide 1; dots still switch (instantly).
import { gsap, prefersReducedMotion } from './motion.js';
import { CONFIG } from './config.js';

export function initHero() {
  const root = document.querySelector('[data-hero]');
  if (!root) return;

  const DURATION = (CONFIG.HERO_INTERVAL || 3000) / 1000;
  const title = root.querySelector('.hero__title');
  const reel = root.querySelector('[data-hero-reel]');
  const rows = [...reel.querySelectorAll('.hero__word')];                 // incl. clones
  const words = rows.filter((w) => !w.hasAttribute('data-clone'));       // real word i = row i + 1
  const slides = [...root.querySelectorAll('.hero__slide')];
  const bgs = [...root.querySelectorAll('.hero__bg')];
  const dots = [...root.querySelectorAll('.hero__dot')];
  const pauseBtn = root.querySelector('[data-hero-pause]');
  const ring = root.querySelector('.hero__ring-fill');
  const count = slides.length;
  const reduce = prefersReducedMotion();

  let index = 0;
  let timer = null; let switching = null; let kenBurns = null;
  const pos = { p: 0 };
  const state = { hover: false, focus: false, user: false, offscreen: false, hidden: document.hidden, modal: false };

  // ---- Fixed slot width = widest word (serif italic) + padding, measured once fonts load
  function sizeSlot() {
    const probe = words[0].cloneNode(true);
    probe.removeAttribute('data-index'); probe.classList.remove('is-active', 'is-current'); probe.removeAttribute('style');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:auto;display:inline-flex;padding-inline:0';
    reel.appendChild(probe);
    const fsTitle = parseFloat(getComputedStyle(title).fontSize);
    const widest = Math.max(...words.map((w) => { probe.textContent = w.textContent; return probe.getBoundingClientRect().width; }));
    probe.remove();
    title.style.setProperty('--slot-w', `${(widest / fsTitle + 0.7).toFixed(3)}em`); // ≈0.35em each side
  }

  // ---- Reel position: --p = active word index; current row gets the bright glass
  const texts = rows.map((r) => r.querySelector('.hero__word-t') || r);
  function renderReel(p) {
    reel.style.setProperty('--p', p);
    const k = Math.round(p) + 1;
    rows.forEach((r, n) => {
      r.classList.toggle('is-current', n === k);
      const d = Math.min(Math.abs(n - 1 - p), 1);          // 0 = active row, 1 = neighbour at rest
      texts[n].style.opacity = String(1 - 0.6 * d);        // fades to 40%
      // Blur peaks at 4px mid-roll (motion), settles at 1px so the resting neighbours stay legible
      const blur = d <= 0.5 ? 4 * Math.sin(Math.PI * d) : 4 - 6 * (d - 0.5);   // 0 → 4px (mid) → 1px
      texts[n].style.filter = d < 0.01 ? 'none' : `blur(${Math.max(blur, 0).toFixed(2)}px)`;
    });
  }

  function applyA11y(i) {
    words.forEach((w, n) => { if (n === i) w.removeAttribute('aria-hidden'); else w.setAttribute('aria-hidden', 'true'); w.classList.toggle('is-active', n === i); });
    slides.forEach((s, n) => { s.inert = n !== i; s.setAttribute('aria-hidden', String(n !== i)); });
    dots.forEach((d, n) => { if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }

  // ---- Backgrounds: slide 1 is the LCP image; 2–4 get their sources after window load
  function warmBackgrounds() {
    bgs.forEach((pic) => pic.querySelectorAll('[data-srcset], [data-src]').forEach((el) => {
      if (el.dataset.srcset) { el.srcset = el.dataset.srcset; el.removeAttribute('data-srcset'); }
      if (el.dataset.src) { el.src = el.dataset.src; el.removeAttribute('data-src'); }
    }));
  }
  function zoom(i) {
    kenBurns?.kill();
    if (reduce) return;
    const img = bgs[i]?.querySelector('img');
    if (img) kenBurns = gsap.fromTo(img, { scale: 1 }, { scale: 1.06, duration: DURATION + 1.2, ease: 'none' });
    if (paused()) kenBurns?.pause();
  }

  // ---- Slide change -------------------------------------------------------------
  function show(next, { animate = true } = {}) {
    next = (next + count) % count;
    if (next === index) return;
    const prev = index; index = next;
    switching?.progress(1).kill();
    applyA11y(next);

    const sOut = slides[prev]; const sIn = slides[next];
    bgs.forEach((b, n) => b.classList.toggle('is-active', n === next));
    zoom(next);

    const finish = () => {
      sOut.classList.remove('is-active'); sIn.classList.add('is-active');
      if (pos.p >= count) pos.p -= count;     // rolled onto the clone of word 1 → snap back
      renderReel(pos.p);
      gsap.set([sOut, sIn], { clearProps: 'all' });
    };
    // Forward wrap (last → first) rolls onto the clone row, then snaps (seamless loop)
    const target = next === 0 && prev === count - 1 ? count : next;

    if (!animate || reduce) { pos.p = next; finish(); return; }

    switching = gsap.timeline({ onComplete: finish })
      .to(pos, { p: target, duration: 0.8, ease: 'power3.inOut', onUpdate: () => renderReel(pos.p) }, 0)
      .to(sOut, { autoAlpha: 0, y: -12, duration: 0.4, ease: 'power2.in' }, 0)
      .add(() => { sOut.classList.remove('is-active'); sIn.classList.add('is-active'); }, 0.4)   // same midpoint as word + photo
      .fromTo(sIn, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, 0.4);
  }

  // ---- Timer: one progress drives the dot fill and the pause ring ---------------
  const paused = () => state.hover || state.focus || state.user || state.offscreen || state.hidden || state.modal;
  const prog = { v: 0 };
  function paint() {
    gsap.set(dots[index].querySelector('.hero__dot-fill'), { scaleX: prog.v });
    if (ring) ring.style.strokeDashoffset = String(1 - prog.v);
  }
  function startTimer() {
    timer?.kill();
    dots.forEach((d) => gsap.set(d.querySelector('.hero__dot-fill'), { scaleX: 0 }));
    if (reduce) return;
    prog.v = 0; paint();
    timer = gsap.to(prog, { v: 1, duration: DURATION, ease: 'none', onUpdate: paint, onComplete: () => { show(index + 1); startTimer(); } });
    if (paused()) timer.pause();
  }
  function syncPlayState() {
    const p = paused();
    if (timer) (p ? timer.pause() : timer.resume());
    if (kenBurns) (p ? kenBurns.pause() : kenBurns.resume());
    root.classList.toggle('is-paused', p);
  }

  // ---- Pause triggers -------------------------------------------------------------
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { state.hover = true; syncPlayState(); } });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { state.hover = false; syncPlayState(); } });
  root.addEventListener('focusin', () => { state.focus = true; syncPlayState(); });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) { state.focus = false; syncPlayState(); } });
  root.addEventListener('pointerup', (e) => {   // tap on a non-interactive area toggles pause
    if (e.pointerType === 'mouse' || e.target.closest('button, a')) return;
    setUserPaused(!state.user);
  });
  function setUserPaused(v) {
    state.user = v;
    pauseBtn.classList.toggle('is-paused', v);
    pauseBtn.setAttribute('aria-label', v ? 'Play rotation' : 'Pause rotation');
    syncPlayState();
  }
  pauseBtn.addEventListener('click', () => setUserPaused(!state.user));
  new IntersectionObserver(([e]) => { state.offscreen = !e.isIntersecting; syncPlayState(); }, { threshold: 0.15 }).observe(root);
  document.addEventListener('visibilitychange', () => { state.hidden = document.hidden; syncPlayState(); });
  document.addEventListener('modal:open', () => { state.modal = true; syncPlayState(); });
  document.addEventListener('modal:close', () => { state.modal = false; syncPlayState(); });

  // ---- Dots ------------------------------------------------------------------------
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); startTimer(); }));
  root.querySelector('.hero__dots').addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (dots.indexOf(document.activeElement) + step + count) % count;
    dots[i].focus(); show(i); startTimer();
  });

  // ---- Init ------------------------------------------------------------------------
  root.classList.toggle('is-static', reduce);
  applyA11y(0);
  renderReel(0);
  sizeSlot();
  document.fonts?.ready.then(sizeSlot);
  if (document.readyState === 'complete') warmBackgrounds(); else window.addEventListener('load', warmBackgrounds, { once: true });
  zoom(0);
  startTimer();

  return { show, pause: () => setUserPaused(true), play: () => setUserPaused(false), get index() { return index; } };
}
