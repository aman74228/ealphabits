// Enterprise AI automation page: hero workflow card + section staggers.
// Uses only the shared motion presets (SPEC_SHARED §2). Reduced motion → static card.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';
import { reveal, drawLine, float, pauseOffscreen } from '../motion/presets.js';
import { scrollToTarget } from '../lenis.js';

function initWorkflowCard() {
  const card = document.querySelector('[data-wf]');
  if (!card) return;
  const stops = [...card.querySelectorAll('[data-wf-stop]')].sort((a, b) => a.dataset.wfStop - b.dataset.wfStop);
  const token = card.querySelector('.wf-token');
  const words = [...card.querySelectorAll('[data-wf-word]')];
  const glow = card.querySelector('.wf-engine__glow');
  const boxes = card.querySelectorAll('.wf-box, .wf-engine');

  if (prefersReducedMotion()) return; // static card, all boxes visible

  // On load: boxes stagger in, then the loop starts.
  gsap.from(boxes, { y: 12, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
  float(card);
  const pulse = gsap.fromTo(glow, { scale: 0.92, opacity: 0.7 }, { scale: 1.12, opacity: 1, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  pauseOffscreen(card, pulse);

  const wordFor = (i) => (i <= 1 ? 0 : i <= 3 ? 1 : 2); // Understand → Assist → Act across the cycle
  const centre = (el) => {
    const c = card.getBoundingClientRect(); const r = el.getBoundingClientRect();
    // The engine circle: park the dot on its top rim so it never covers the "AI ENGINE" label
    if (el.classList.contains('wf-engine')) return { x: r.left - c.left + r.width / 2, y: r.top - c.top + 2 };
    return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 };
  };
  let tl;
  const build = () => {
    tl?.kill();
    const bars = stops.map((s) => s.querySelector('.wf-bar i'));
    tl = gsap.timeline({ repeat: -1, delay: 0.8 });
    tl.set(bars.filter(Boolean), { scaleX: 0 }, 0)
      .set(token, { opacity: 1, ...centre(stops[0]) }, 0);
    stops.forEach((stop, i) => {
      const p = centre(stop);
      tl.to(token, { x: p.x, y: p.y, duration: i === 0 ? 0.01 : 0.38, ease: 'power2.inOut' })
        .add(() => {
          stops.forEach((s) => s.classList.toggle('is-active', s === stop));
          words.forEach((w, k) => w.classList.toggle('is-on', k === wordFor(i)));
        });
      if (bars[i]) tl.to(bars[i], { scaleX: 1, duration: 0.42, ease: 'power1.inOut' });
      else tl.to({}, { duration: 0.42 }); // engine: dwell
    });
    tl.add(() => stops.forEach((s) => s.classList.remove('is-active'))).to(token, { opacity: 0, duration: 0.25 }).to({}, { duration: 0.3 });
    pauseOffscreen(card, tl);
  };
  build();
  document.fonts?.ready.then(build);
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 200); });
}

function initStaggers() {
  // Card rows: reveal stagger
  document.querySelectorAll('[data-stagger]').forEach((row) => reveal(row.querySelectorAll(':scope > *'), { trigger: row }));
  // S3: bullets stagger in per card
  document.querySelectorAll('.cap-card').forEach((card) => reveal(card.querySelectorAll('.tick-list li'), { trigger: card, delay: 0.1 }));
  // S6: accent bars draw in
  document.querySelectorAll('.ind-row').forEach((row) => drawLine(row.querySelectorAll('.ind-card__accent'), { trigger: row, delay: 0.1 }));
}

// "See how it works" → smooth scroll to the step explorer, then move focus there
function initScrollLinks() {
  document.querySelectorAll('[data-scroll-to]').forEach((a) => a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    scrollToTarget(target, { onComplete: () => target.focus({ preventScroll: true }) });
    history.replaceState(null, '', a.getAttribute('href'));
  }));
}

initScrollLinks();
initWorkflowCard();
// Below-the-fold work at idle (same pattern as main.js)
('requestIdleCallback' in window ? requestIdleCallback : (f) => setTimeout(f, 150))(() => { initStaggers(); ScrollTrigger.refresh(); });
