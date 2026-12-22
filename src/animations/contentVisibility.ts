import { ScrollTrigger } from './gsapConfig';

/**
 * Turns on `content-visibility: auto` for the `.cv` sections once the page has been laid out in full,
 * so each section's real height is remembered (`contain-intrinsic-size: auto`) and scroll positions,
 * anchor targets and ScrollTrigger start/end values stay exact. It is switched off while ScrollTrigger
 * re-measures (resize, font swap), then on again two frames later, after the new sizes are recorded.
 */
export function startContentVisibility(): () => void {
  if (typeof CSS === 'undefined' || !CSS.supports('content-visibility', 'auto')) return () => {};
  const root = document.documentElement;
  let raf = 0;
  const on = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => root.classList.add('cv-on')); });
  };
  const off = () => {
    cancelAnimationFrame(raf);
    root.classList.remove('cv-on');
  };
  const onLoad = () => on();
  if (document.readyState === 'complete') on();
  else window.addEventListener('load', onLoad, { once: true });
  ScrollTrigger.addEventListener('refreshInit', off);
  ScrollTrigger.addEventListener('refresh', on);
  return () => {
    window.removeEventListener('load', onLoad);
    ScrollTrigger.removeEventListener('refreshInit', off);
    ScrollTrigger.removeEventListener('refresh', on);
    off();
  };
}
