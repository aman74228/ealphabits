// Shared motion helpers: GSAP registration + reduced-motion flag.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.6 });

const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => rmQuery.matches;
export const onReducedMotionChange = (fn) => rmQuery.addEventListener('change', () => fn(rmQuery.matches));

export { gsap, ScrollTrigger };
