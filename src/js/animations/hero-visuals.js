// Coded hero visuals (§4.1): each one plays its own short story when its
// slide becomes active.
//   rig  → detection box draws in, label types on, alert toast
//   fob  → thin orange ring traces the sensor, then pulses; match chip pops
//   doc  → lines highlight one by one, evidence tag pops in
//   flow → PDF highlight sweeps, fields fill, reviewer ticks "Accepted"
import { gsap } from '../motion.js';

const builders = {
  rig(el) {
    const box = el.querySelector('.hv-rig__box');
    const corners = el.querySelector('.hv-rig__corners');
    const label = el.querySelector('.hv-rig__label');
    const toast = el.querySelector('.hv-rig__toast');
    const len = 2 * (54 + 80);
    const intro = gsap.timeline({ paused: true, delay: 0.35 })
      .fromTo(box, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' })
      .to(box, { fillOpacity: 1, duration: 0.3 }, '-=0.2')
      .fromTo(corners, { opacity: 0, scale: 1.25, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '-=0.35')
      .fromTo(label, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'steps(16)' }, '-=0.1')
      .fromTo(toast, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '+=0.35');

    // Live HUD clock while visible
    const clock = el.querySelector('[data-hud-clock]');
    const tick = () => { clock.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false }); };
    let iv = null;
    return {
      intro,
      onPlay: () => { tick(); clearInterval(iv); iv = setInterval(tick, 1000); },
      onPause: () => clearInterval(iv),
    };
  },

  fob(el) {
    const trace = el.querySelector('.hv-fob__trace');
    const pulses = el.querySelectorAll('.hv-fob__pulse');
    const chip = el.querySelector('.hv-fob__chip');
    const tickPath = chip.querySelector('path');
    const tags = el.querySelectorAll('.hv-fob__tags span');
    const intro = gsap.timeline({ paused: true, delay: 0.3 })
      .fromTo(trace, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' })
      .fromTo(chip, { autoAlpha: 0, y: 10, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, '-=0.2')
      .fromTo(tickPath, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, '-=0.15')
      .fromTo(tags, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08 }, '-=0.2');
    const loop = gsap.timeline({ paused: true, repeat: -1 });
    pulses.forEach((p, i) => {
      loop.fromTo(p, { scale: 1, opacity: 0.85, transformOrigin: '50% 50%' }, { scale: 2, opacity: 0, duration: 2.4, ease: 'power2.out' }, i * 0.8);
    });
    return { intro, loop, loopDelay: 1.1 };
  },

  doc(el) {
    const page = el.querySelector('.hv-doc__page');
    const hls = el.querySelectorAll('.hv-hl');
    const ev = el.querySelector('.hv-doc__evidence');
    const check = el.querySelector('.hv-doc__check');
    const tickPath = check.querySelector('path');
    const intro = gsap.timeline({ paused: true, delay: 0.2 })
      .fromTo(page, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' })
      .fromTo(hls, { '--hl': 0 }, { '--hl': 1, duration: 0.5, stagger: 0.45, ease: 'power2.inOut' }, '+=0.1')
      .fromTo(ev, { autoAlpha: 0, scale: 0.85, x: -8 }, { autoAlpha: 1, scale: 1, x: 0, duration: 0.5, ease: 'back.out(1.8)' }, '-=0.15')
      .fromTo(check, { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.4 }, '+=0.15')
      .fromTo(tickPath, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35 }, '-=0.1');
    return { intro };
  },

  flow(el) {
    const pdf = el.querySelector('.hv-flow__pdf');
    const panel = el.querySelector('.hv-flow__panel');
    const sweep = el.querySelector('.hv-flow__sweep');
    const values = el.querySelectorAll('.hv-bar--value');
    const links = el.querySelectorAll('.hv-flow__link');
    const accept = el.querySelector('.hv-flow__btn--accept');
    const pending = el.querySelector('.hv-flow__status-pending');
    const done = el.querySelector('.hv-flow__status-done');
    const tickPath = done.querySelector('path');
    const intro = gsap.timeline({ paused: true, delay: 0.2 })
      .fromTo([pdf, panel], { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.1, ease: 'power3.out' })
      .fromTo(sweep, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, '+=0.05')
      .fromTo(values, { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.18, ease: 'power2.out' }, '-=0.3')
      .fromTo(links, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, stagger: 0.18, ease: 'back.out(2)' }, '<0.1')
      .to(accept, { scale: 0.92, duration: 0.12, ease: 'power2.in' }, '+=0.25')
      .to(accept, { scale: 1, duration: 0.3, ease: 'back.out(3)' })
      .to(pending, { autoAlpha: 0, duration: 0.2 }, '<')
      .fromTo(done, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '<')
      .fromTo(tickPath, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35 }, '-=0.15');
    return { intro };
  },
};

/** Returns one controller per visual: { restart(), pause(), resume() }. */
export function createVisualTimelines(visuals, { reduce = false } = {}) {
  return visuals.map((el) => {
    const build = builders[el.dataset.visual];
    if (!build) return null;
    const parts = build(el);
    const { intro, loop, loopDelay = 0 } = parts;

    if (reduce) {
      intro.progress(1).pause(); // static end state: box drawn, label shown, lines highlighted…
      return { restart() {}, pause() {}, resume() {} };
    }

    let loopCall = null;
    return {
      restart() {
        intro.restart(true);
        loop?.pause(0);
        loopCall?.kill();
        if (loop) loopCall = gsap.delayedCall(loopDelay + (intro.delay() || 0), () => loop.play(0));
        parts.onPlay?.();
      },
      pause() { intro.pause(); loop?.pause(); loopCall?.pause(); parts.onPause?.(); },
      resume() { intro.resume(); loopCall?.resume(); if (loop && loop.progress() > 0) loop.resume(); parts.onPlay?.(); },
    };
  });
}
