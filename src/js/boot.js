// Homepage boot: let the LCP hero photo load and paint BEFORE the main bundle (GSAP, Lenis,
// all inits) evaluates. Slide 1 is fully styled by HTML+CSS, so nothing changes visually.
let started = false;
const start = () => { if (started) return; started = true; import('./main.js'); };
const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(start));
const img = document.querySelector('.hero__bg.is-active img');
if (!img || img.complete) afterPaint();
else { img.addEventListener('load', afterPaint, { once: true }); img.addEventListener('error', afterPaint, { once: true }); }
setTimeout(start, 2500); // safety net on slow networks
