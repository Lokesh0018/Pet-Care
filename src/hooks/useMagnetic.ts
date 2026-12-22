import { useEffect, type RefObject } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/animations/gsapConfig';
import { magnetic } from '@/animations/interactions';

export function useMagnetic(ref: RefObject<HTMLElement | null>, enabled = true, strength?: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || !hasFinePointer() || prefersReducedMotion()) return;
    return magnetic(el, strength);
  }, [ref, enabled, strength]);
}
