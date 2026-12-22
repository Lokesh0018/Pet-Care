import { useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { gsap, MOTION_CONDITIONS, type MotionConditions } from '@/animations/gsapConfig';

/**
 * Scoped GSAP effect. Everything created inside (tweens, ScrollTriggers, listeners returned
 * as cleanup) is reverted on unmount, on dependency change and when media conditions change.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (c: MotionConditions, root: HTMLElement) => void | (() => void),
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    mm.add(MOTION_CONDITIONS, (ctx) => setup(ctx.conditions as MotionConditions, root));
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
