import { gsap } from './gsapConfig';

/** Curtain wipe that reveals the newly routed page */
export function playPageEnter(curtain: HTMLElement, main: HTMLElement) {
  const tl = gsap.timeline();
  tl.set(curtain, { yPercent: 0, autoAlpha: 1 })
    .to(curtain, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' })
    .from(main, { y: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, '-=0.45')
    .set(curtain, { autoAlpha: 0 });
  return tl;
}
