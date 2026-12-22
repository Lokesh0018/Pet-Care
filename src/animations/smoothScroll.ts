import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsapConfig';

let lenis: Lenis | null = null;
export const HEADER_OFFSET = -96;

export function startSmoothScroll() {
  if (lenis) return () => {};
  lenis = new Lenis({ duration: 1.1, smoothWheel: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(target: string | HTMLElement | number, immediate = false) {
  if (lenis) {
    lenis.resize(); // the page may have just changed height (route change, expanded panel)
    lenis.scrollTo(target, { offset: typeof target === 'number' ? 0 : HEADER_OFFSET, immediate, duration: 1.2, force: true });
    return;
  }
  if (typeof target === 'number') return window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET;
  window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
}

export const stopScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();
