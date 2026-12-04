// Camera AI page: hero video + coded detection overlay, S2 risk math, S2 symptom rows, S3 bento minis,
// S4 numbers, S5 detect previews, S9 draggable slider, S10 timeline + search. Global eases only
// (eaOut / eaInOut), interruption-safe tweens (overwrite:auto), reveals at "top 92%". No pinning.
// Reduced motion: every element shows its end state, the hero shows the poster only.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';
import { ONCE } from '../motion/presets.js';
import { initScrollLinks } from '../components/scroll-links.js';

const RM = prefersReducedMotion();
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const once = (trigger, onEnter, start = ONCE.start) => ScrollTrigger.create({ trigger, start, once: true, onEnter });

/* ---------- S1 hero feed ------------------------------------------------------------------
   The video is attached after load (preload none, no poster at first paint) so the H1 stays the LCP
   element. The overlay follows the pair of workers using keyframes on the clip's own clock. */
const LOOP = 8.2;
// t (s) → box left % (video object-position: right, so x is in the visible 4:3 crop)
const KX = [[0, 70.5], [1, 66.5], [2, 64], [3, 61.5], [4, 60], [5, 55], [6, 53.5], [7.2, 52], [8.2, 70.5]];
const lerpKey = (t) => {
  for (let i = 1; i < KX.length; i++) if (t <= KX[i][0]) { const [t0, a] = KX[i - 1]; const [t1, b] = KX[i]; const k = (t - t0) / (t1 - t0); return a + (b - a) * k; }
  return KX[0][1];
};
function initHeroFeed() {
  const fig = document.querySelector('[data-cam-feed]');
  if (!fig) return;
  const video = fig.querySelector('[data-cam-video]'); const box = fig.querySelector('[data-cam-box]');
  const label = fig.querySelector('[data-cam-label]'); const toast = fig.querySelector('[data-cam-toast]');
  gsap.set(box, { '--bx': '61%', '--by': '12%', '--bw': '19%', '--bh': '50%' });
  if (RM) { video.poster = video.dataset.poster; fig.classList.add('is-static'); return; }

  let ready = false; let raf = 0; let start = performance.now(); let phase = 'idle';
  const show = () => {                                            // box draws in, label pops, toast rises
    phase = 'on';
    gsap.timeline()
      .fromTo(box, { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'eaOut' })
      .fromTo(label, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25, ease: 'eaOut' }, '-=0.1')
      .fromTo(toast, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'eaOut' }, '+=0.5');
  };
  const hide = () => { phase = 'off'; gsap.to([toast, box], { opacity: 0, duration: 0.5, ease: 'eaInOut', stagger: 0.1 }); };
  const tick = () => {
    const t = ready ? video.currentTime % LOOP : ((performance.now() - start) / 1000) % LOOP;
    box.style.setProperty('--bx', `${lerpKey(t).toFixed(2)}%`);
    if (t > 1 && t < 6.4 && phase !== 'on') show();
    else if ((t >= 6.4 || t <= 1) && phase === 'on') hide();
    raf = requestAnimationFrame(tick);
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(tick); if (ready) video.play().catch(() => {}); };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; if (ready) video.pause(); };
  new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? run() : halt()), { threshold: 0.1 }).observe(fig);
  document.addEventListener('visibilitychange', () => (document.hidden ? halt() : run()));

  const attach = () => {
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(([k, type]) => {
      const s = document.createElement('source'); s.src = video.dataset[`src${k[0].toUpperCase()}${k.slice(1)}`]; s.type = type; video.append(s);
    });
    video.preload = 'auto';
    video.addEventListener('playing', () => { if (!ready) { ready = true; video.classList.add('is-ready'); } }, { once: true });
    video.load();
    video.play().catch(() => {});
  };
  const later = () => setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(attach, { timeout: 2000 }) : attach()), 1200);
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
}

/* ---------- S2 camera-risk math ---------------------------------------------------------- */
function initMath() {
  const fig = document.querySelector('[data-cam-math]');
  if (!fig) return;
  const nums = [...fig.querySelectorAll('[data-math-num]')]; const ops = [...fig.querySelectorAll('[data-math-op]')];
  const blocks = [...fig.querySelectorAll('[data-math-block]')];
  const canvas = fig.querySelector('[data-cam-dots]'); const ctx = canvas.getContext('2d');
  let dots = []; const lit = { n: 0, hot: 0 };
  const layout = () => {                                          // 3,000 dots on a grid sized to the figure
    const r = fig.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = r.width * dpr; canvas.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = Math.sqrt((r.width * r.height) / 3000);
    const cols = Math.ceil(r.width / step); const rows = Math.ceil(3000 / cols);
    const sy = r.height / rows;
    dots = Array.from({ length: cols * rows }, (_, i) => ({ x: (i % cols + 0.5) * (r.width / cols), y: (Math.floor(i / cols) + 0.5) * sy }));
    // stable shuffle so the first 200 are spread out, then 1,000, then all
    let seed = 7; for (let i = dots.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; const j = Math.floor((seed / 233280) * (i + 1)); [dots[i], dots[j]] = [dots[j], dots[i]]; }
    draw();
  };
  const draw = () => {
    const r = canvas.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height);
    const n = Math.min(dots.length, Math.round(lit.n));
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i >= 1000 && lit.hot ? `rgba(232,98,42,${0.35 * lit.hot})` : 'rgba(19,19,19,.16)';
      ctx.beginPath(); ctx.arc(dots[i].x, dots[i].y, 1.4, 0, Math.PI * 2); ctx.fill();
    }
  };
  new ResizeObserver(layout).observe(fig);
  if (RM) { lit.n = 3000; lit.hot = 1; layout(); return; }
  const setN = (el, v) => { el.textContent = fmt(v); };
  nums.forEach((el) => setN(el, 0)); gsap.set(ops.map((o) => o.querySelector('path')), { strokeDasharray: 90, strokeDashoffset: 90 });
  gsap.set(ops.map((o) => o.querySelector('span')), { opacity: 0 }); gsap.set(blocks, { opacity: 0.4 });
  once(fig, () => {
    const tl = gsap.timeline({ delay: 0.2, onUpdate: draw });
    const count = (i, to, at) => {
      const o = { v: 0 };
      tl.to(blocks[i], { opacity: 1, duration: 0.25, ease: 'eaOut' }, at)
        .to(o, { v: to, duration: 0.9, ease: 'eaOut', onUpdate: () => setN(nums[i], o.v) }, at)
        .to(lit, { n: to, duration: 0.9, ease: 'eaOut' }, at);
    };
    const arrow = (i, at) => tl.to(ops[i].querySelector('path'), { strokeDashoffset: 0, duration: 0.5, ease: 'eaInOut' }, at)
      .to(ops[i].querySelector('span'), { opacity: 1, duration: 0.25, ease: 'eaOut' }, at + 0.2);
    count(0, 200, 0); arrow(0, 0.9); count(1, 1000, 1.4); arrow(1, 2.3); count(2, 3000, 2.8);
    tl.to(lit, { hot: 1, duration: 0.7, ease: 'eaOut' }, 3.2);
  }, 'top 80%');
}

/* ---------- S2 symptom rows: one by one ----------------------------------------------------- */
function initSymptoms() {
  const rows = gsap.utils.toArray('[data-symptom]');
  if (!rows.length || RM) return;
  gsap.set(rows, { opacity: 0, y: 12 });
  rows.forEach((row) => once(row, () => gsap.to(row, { opacity: 1, y: 0, duration: 0.5, ease: 'eaOut', clearProps: 'transform,opacity' })));
}

/* ---------- S3 bento minis (each plays once when its card enters) --------------------------- */
const BEN = {
  timer(v, rm) {
    const fill = v.querySelector('[data-bv-fill]'); const badge = v.querySelector('[data-bv-new]');
    if (rm) return;
    gsap.timeline().fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'eaInOut' })
      .fromTo(badge, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'eaOut', clearProps: 'transform,opacity' });
  },
  chips(v, rm) { const c = v.querySelectorAll('[data-bv-chip]'); c.forEach((el, i) => (rm ? el.classList.add('is-on') : gsap.delayedCall(0.3 + i * 0.4, () => el.classList.add('is-on')))); },
  clips(v, rm) { if (!rm) gsap.fromTo(v.querySelectorAll('[data-bv-clip]'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'eaOut', stagger: 0.15, delay: 0.2, clearProps: 'transform,opacity' }); },
  grid(v, rm) { v.querySelectorAll('i').forEach((el, i) => (rm ? el.classList.add('is-on') : gsap.delayedCall(0.2 + i * 0.07, () => el.classList.add('is-on')))); },
  pins(v, rm) {
    const pins = [...v.querySelectorAll('[data-bv-pin]')]; const line = v.querySelector('[data-bv-line]');
    if (rm) { pins.forEach((p) => p.classList.add('is-on')); return; }
    gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'eaInOut', delay: 0.2 });
    pins.forEach((p, i) => gsap.delayedCall(0.2 + i * 0.3, () => p.classList.add('is-on')));
  },
};
function initBento() {
  document.querySelectorAll('[data-ben]').forEach((card) => {
    const viz = card.querySelector('.cam-ben__viz'); const fn = BEN[card.dataset.ben];
    if (!viz || !fn) return;
    if (RM) { fn(viz, true); return; }
    once(card, () => gsap.delayedCall(0.3, () => fn(viz, false)), 'top 80%');
  });
}

/* ---------- S4 numbers ---------------------------------------------------------------------- */
function initNumbers() {
  const root = document.querySelector('[data-cam-stats]');
  if (!root || RM) return;
  const counts = [...root.querySelectorAll('[data-stat-count]')]; const masks = root.querySelectorAll('[data-stat-mask]'); const word = root.querySelector('[data-stat-fade]');
  counts.forEach((el) => { el.textContent = '0'; });
  gsap.set(masks, { clipPath: 'inset(0 100% 0 0)' }); gsap.set(word, { opacity: 0 });
  once(root, () => {
    counts.forEach((el) => { const o = { v: 0 }; gsap.to(o, { v: Number(el.dataset.statCount), duration: 1.4, ease: 'eaOut', delay: 0.3, onUpdate: () => { el.textContent = Math.round(o.v); } }); });
    gsap.to(masks, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'eaInOut', delay: 0.5, stagger: 0.15 });
    gsap.to(word, { opacity: 1, duration: 0.9, ease: 'eaOut', delay: 0.8 });
  });
}

/* ---------- S5 detect previews: hover (fine pointer) / tap the toggle ---------------------- */
function initDetect() {
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('[data-detect]').forEach((box) => {
    const btn = box.querySelector('[data-detect-toggle]'); const label = btn.querySelector('span');
    const set = (on) => {
      box.classList.toggle('is-preview', on); btn.setAttribute('aria-expanded', String(on));
      label.textContent = on ? 'Hide example' : 'See it detected';
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    box.addEventListener('pointerenter', (e) => { if (hover.matches && e.pointerType === 'mouse') set(true); });
    box.addEventListener('pointerleave', (e) => { if (hover.matches && e.pointerType === 'mouse') set(false); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('is-preview')) { set(false); btn.focus(); } });
  });
}

/* ---------- S9 draggable slider ------------------------------------------------------------- */
function initSlider() {
  const track = document.querySelector('[data-slider]');
  if (!track) return;
  const slides = [...track.querySelectorAll('[data-slide]')];
  const prev = document.querySelector('[data-slider-prev]'); const next = document.querySelector('[data-slider-next]');
  const bar = document.querySelector('[data-slider-bar]');
  const pad = () => parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
  const max = () => track.scrollWidth - track.clientWidth;
  const offsets = () => slides.map((s) => Math.min(max(), s.offsetLeft - pad()));
  const nearest = (x) => { const o = offsets(); return o.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(o[b] - x) ? i : b), 0); };
  const update = () => {
    const m = max(); const p = m > 0 ? track.scrollLeft / m : 1;
    bar?.parentElement.style.setProperty('--p', (track.clientWidth / track.scrollWidth + (1 - track.clientWidth / track.scrollWidth) * p).toFixed(4));
    bar && (bar.style.transform = `scaleX(${(track.clientWidth / track.scrollWidth + (1 - track.clientWidth / track.scrollWidth) * p).toFixed(4)})`);
    prev.disabled = track.scrollLeft <= 2; next.disabled = track.scrollLeft >= m - 2;
  };
  let tween = null;
  const go = (i, dur = 0.7, ease = 'eaInOut') => {
    const x = offsets()[Math.max(0, Math.min(slides.length - 1, i))];
    tween?.kill(); track.classList.add('is-tweening');
    if (RM) { track.scrollLeft = x; track.classList.remove('is-tweening'); return; }
    tween = gsap.to(track, { scrollLeft: x, duration: dur, ease, onComplete: () => track.classList.remove('is-tweening') });
  };
  const current = () => nearest(track.scrollLeft);
  prev.addEventListener('click', () => go(current() - 1));
  next.addEventListener('click', () => go(Math.min(current() + 1, nearest(max()))));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
  });
  // Mouse drag (touch keeps native swipe + snap)
  let drag = null;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    tween?.kill(); drag = { x: e.clientX, left: track.scrollLeft, moved: false, v: 0, t: performance.now(), lx: e.clientX };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) { drag.moved = true; track.classList.add('is-dragging'); track.setPointerCapture?.(e.pointerId); }
    if (drag.moved) {
      const now = performance.now(); drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.t); drag.t = now; drag.lx = e.clientX;
      track.scrollLeft = drag.left - dx;
    }
  });
  addEventListener('pointerup', () => {
    if (!drag) return;
    const { moved, v } = drag; drag = null;
    if (!moved) return;
    const target = track.scrollLeft - v * 220;                     // a flick carries on a little
    go(nearest(target), 0.5, 'eaOut');
    requestAnimationFrame(() => track.classList.remove('is-dragging'));
  });
  track.addEventListener('click', (e) => { if (track.classList.contains('is-dragging')) e.preventDefault(); }, true);
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
  update();
}

/* ---------- S10 timeline: line fills on scroll, numbers light up; trend 04 search types ------ */
function initTimeline() {
  const tl = document.querySelector('[data-cam-tl]');
  if (!tl) return;
  const fill = tl.querySelector('[data-tl-fill]'); const items = [...tl.querySelectorAll('[data-tl-item]')];
  const search = tl.querySelector('[data-cam-search]');
  const rail = tl.querySelector('.cam-tl__rail');
  const sizeRail = () => {                                        // rail runs from the 01 node to the 04 node
    const nums = tl.querySelectorAll('.cam-tl__num'); const top = tl.getBoundingClientRect().top;
    const a = nums[0].getBoundingClientRect(); const z = nums[nums.length - 1].getBoundingClientRect();
    rail.style.top = `${a.top - top + a.height / 2}px`; rail.style.bottom = 'auto'; rail.style.height = `${z.top - a.top}px`;
  };
  sizeRail(); new ResizeObserver(sizeRail).observe(tl);
  if (RM) { items.forEach((i) => i.classList.add('is-on')); return; }
  gsap.set(fill, { '--fill': 0 });
  ScrollTrigger.create({ trigger: tl, start: 'top 65%', end: 'bottom 65%', scrub: 0.6, onUpdate: (st) => gsap.set(fill, { '--fill': st.progress }) });
  items.forEach((it) => ScrollTrigger.create({ trigger: it, start: 'top 65%', onEnter: () => it.classList.add('is-on'), onLeaveBack: () => it.classList.remove('is-on') }));
  if (search) {
    const q = search.querySelector('[data-search-q]'); const full = q.textContent; const rows = search.querySelectorAll('[data-search-row]');
    q.textContent = ''; gsap.set(rows, { opacity: 0, y: 8 });
    once(search, () => {
      const o = { n: 0 };
      gsap.timeline({ delay: 0.3 })
        .to(o, { n: full.length, duration: 1.8, ease: 'eaInOut', onUpdate: () => { q.textContent = full.slice(0, Math.round(o.n)); } })
        .to(rows, { opacity: 1, y: 0, duration: 0.5, ease: 'eaOut', stagger: 0.15, clearProps: 'transform,opacity' }, '+=0.25');
    }, 'top 85%');
  }
}

initScrollLinks();
initHeroFeed();
initDetect();
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 100));
idle(() => { initMath(); initSymptoms(); initBento(); initNumbers(); initSlider(); initTimeline(); ScrollTrigger.refresh(); });
