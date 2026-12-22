import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsapConfig';

let lenis: Lenis | null = null;
export const HEADER_OFFSET = -96;

/*
 * One shared scroll position. Scroll listeners that each read window.scrollY / getBoundingClientRect after
 * GSAP has written styles force the browser to recalculate style and layout several times per frame, so
 * everything that only needs "where are we" subscribes here instead. Lenis reports the position it has just
 * set; without Lenis (reduced motion) a single native listener reads it once per event.
 */
type ScrollListener = (y: number) => void;
const listeners = new Set<ScrollListener>();
let scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
let viewportH = typeof window !== 'undefined' ? window.innerHeight : 0;
let nativeBound = false;

const emit = (y: number) => {
  scrollY = y;
  listeners.forEach((fn) => fn(y));
};
const onNative = () => { if (!lenis) emit(window.scrollY); };
const onResize = () => { viewportH = window.innerHeight; };

/** Latest known scroll position (no layout read) */
export const getScrollY = () => scrollY;
/** Viewport height, cached on resize (no layout read) */
export const getViewportHeight = () => viewportH;

export function subscribeScroll(fn: ScrollListener) {
  if (!nativeBound && typeof window !== 'undefined') {
    nativeBound = true;
    window.addEventListener('scroll', onNative, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
  }
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function startSmoothScroll() {
  if (lenis) return () => {};
  lenis = new Lenis({ duration: 1.1, smoothWheel: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', (l: Lenis) => {
    ScrollTrigger.update();
    emit(l.scroll);
  });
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
