// Shared motion helpers: GSAP registration, the site's two eases, durations, reduced-motion flag.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, CustomEase);
// The site's only two eases (CSS twins: --ease-out / --ease-in-out in tokens.css).
CustomEase.create('eaOut', '0.22,1,0.36,1');
CustomEase.create('eaInOut', '0.65,0,0.35,1');
// Durations: micro 0.25 · UI change 0.5 · layout/expansion 0.9 · reveal 0.7
export const DUR = { micro: 0.25, ui: 0.5, layout: 0.9, reveal: 0.7 };
// overwrite:'auto' → a new tween on the same property kills the running one (rapid clicks never stack)
gsap.defaults({ ease: 'eaOut', duration: DUR.ui, overwrite: 'auto' });

const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => rmQuery.matches;
export const onReducedMotionChange = (fn) => rmQuery.addEventListener('change', () => fn(rmQuery.matches));

export { gsap, ScrollTrigger };
