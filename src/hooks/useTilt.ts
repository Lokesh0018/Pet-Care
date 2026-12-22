import { useEffect, type RefObject } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/animations/gsapConfig';
import { tilt3D } from '@/animations/interactions';

export function useTilt(ref: RefObject<HTMLElement | null>, glare?: RefObject<HTMLElement | null>, max = 8) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !hasFinePointer() || prefersReducedMotion()) return;
    return tilt3D(el, { max, glare: glare?.current });
  }, [ref, glare, max]);
}
