import { useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { gsap, MOTION_CONDITIONS, type MotionConditions } from '@/animations/gsapConfig';

/*
 * Idle warm-up queue: after the page has loaded, sections that are still waiting get built one at a time in
 * idle periods, so their setup is usually done before the visitor scrolls there (instead of costing a hitch
 * on the first pass). Approaching a section still builds it straight away.
 */
const queue: (() => void)[] = [];
let pumping = false;
const idle = (cb: () => void) =>
  typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(cb, { timeout: 4000 }) : window.setTimeout(cb, 200);
function pump() {
  if (pumping) return;
  pumping = true;
  const next = () => {
    const job = queue.shift();
    if (!job) { pumping = false; return; }
    job();
    idle(next);
  };
  const start = () => idle(next);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}

export interface GsapOptions {
  /**
   * When to build the animations:
   * - 'near' (default): once the scoped element comes within about one screen of the viewport. Building every
   *   section's timelines and ScrollTriggers at mount blocked the main thread for seconds (each trigger measures
   *   layout right after other sections wrote styles), so off-screen sections wait until they are needed.
   * - 'eager': immediately at mount (content visible on first paint, e.g. the opening hero).
   */
  when?: 'near' | 'eager';
}

/**
 * Scoped GSAP effect. Everything created inside (tweens, ScrollTriggers, listeners returned
 * as cleanup) is reverted on unmount, on dependency change and when media conditions change.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (c: MotionConditions, root: HTMLElement) => void | (() => void),
  deps: DependencyList = [],
  { when = 'near' }: GsapOptions = {},
) {
  useLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    let mm: gsap.MatchMedia | undefined;
    const init = () => {
      if (mm) return;
      mm = gsap.matchMedia(root);
      mm.add(MOTION_CONDITIONS, (ctx) => setup(ctx.conditions as MotionConditions, root));
    };
    if (when === 'eager' || typeof IntersectionObserver === 'undefined') {
      init();
      return () => mm?.revert();
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        init();
      },
      { rootMargin: '100% 0px 100% 0px' },
    );
    io.observe(root);
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      io.disconnect();
      init();
    };
    queue.push(warm);
    pump();
    return () => {
      cancelled = true;
      const i = queue.indexOf(warm);
      if (i >= 0) queue.splice(i, 1);
      io.disconnect();
      mm?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
