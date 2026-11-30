// Process row (SPEC_SHARED §3): numbered steps joined by a line that fills on scroll
// (horizontal ≥992px, vertical timeline below). The rail runs first → last number.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion.js';

function size(root) {
  const nums = root.querySelectorAll('.process__num');
  const rail = root.querySelector('.process__rail');
  if (nums.length < 2) return;
  const pos = (n) => ({ x: n.parentElement.offsetLeft + n.offsetLeft + n.offsetWidth / 2, y: n.parentElement.offsetTop + n.offsetTop + n.offsetHeight / 2 });
  const a = pos(nums[0]); const b = pos(nums[nums.length - 1]);
  const horizontal = Math.abs(a.y - b.y) < 4;
  rail.style.setProperty('--rail-len', `${Math.round(horizontal ? b.x - a.x : b.y - a.y)}px`);
  return horizontal;
}

export function initProcessRows() {
  document.querySelectorAll('[data-process]').forEach((root) => {
    const fill = root.querySelector('.process__fill');
    const steps = [...root.querySelectorAll('.process__step')];
    let st;
    const build = () => {
      const horizontal = size(root);
      st?.kill(); st = null;
      if (prefersReducedMotion()) { gsap.set(fill, { scaleX: 1, scaleY: 1 }); return; }
      const prop = horizontal ? 'scaleX' : 'scaleY';
      gsap.set(fill, { scaleX: horizontal ? 0 : 1, scaleY: horizontal ? 1 : 0 });
      st = gsap.to(fill, { [prop]: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top 75%', end: horizontal ? 'top 30%' : 'bottom 65%', scrub: 0.6,
        onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle('is-reached', self.progress >= i / (steps.length - 1) - 0.02)) } }).scrollTrigger;
    };
    build();
    document.fonts?.ready.then(build);
    let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 150); });
  });
}
