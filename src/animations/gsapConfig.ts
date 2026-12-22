import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.9 });
ScrollTrigger.config({ ignoreMobileResize: true });

/** Media conditions shared by every animated component */
export const MOTION_CONDITIONS = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px)',
  finePointer: '(hover: hover) and (pointer: fine)',
} as const;

export type MotionConditions = Record<keyof typeof MOTION_CONDITIONS, boolean>;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MOTION_CONDITIONS.reduced).matches;

export const hasFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia(MOTION_CONDITIONS.finePointer).matches;

export { gsap, ScrollTrigger };
