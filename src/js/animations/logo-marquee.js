// 4.2 Client logo marquee: seamless GSAP loop, eases to a stop on hover,
// pauses off-screen. Reduced motion → static wrapped row.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';

export function initLogoMarquee() {
  const root = document.querySelector('[data-logos]');
  if (!root) return;
  const track = root.querySelector('[data-logos-track]');
  const list = track.querySelector('.logos__list');

  if (prefersReducedMotion()) { root.classList.add('is-static'); return; }

  // Duplicate set for the seamless loop (decorative: hidden from AT, empty alts).
  const clone = list.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  clone.querySelectorAll('img').forEach((img) => { img.alt = ''; });
  track.appendChild(clone);

  const PX_PER_SEC = 60;
  let tween;
  const build = () => {
    tween?.kill();
    gsap.set(track, { x: 0 });
    const w = list.getBoundingClientRect().width;
    tween = gsap.to(track, { x: -w, duration: w / PX_PER_SEC, ease: 'none', repeat: -1 });
  };
  build();
  document.fonts?.ready.then(build);
  // Logos are lazy: rebuild once they have real widths.
  list.querySelectorAll('img').forEach((img) => { if (!img.complete) img.addEventListener('load', () => { clearTimeout(build.t); build.t = setTimeout(build, 150); }, { once: true }); });
  new ResizeObserver(() => { clearTimeout(build.t); build.t = setTimeout(build, 150); }).observe(list);

  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') gsap.to(tween, { timeScale: 0, duration: 0.6, ease: 'power2.out', overwrite: true }); });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') gsap.to(tween, { timeScale: 1, duration: 0.6, ease: 'power2.in', overwrite: true }); });

  ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? tween.resume() : tween.pause()) });
}
