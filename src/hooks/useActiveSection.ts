import { useEffect, useState } from 'react';
import { ScrollTrigger } from '@/animations/gsapConfig';
import { getViewportHeight, subscribeScroll } from '@/animations/smoothScroll';

/**
 * Scroll-spy: the last listed section whose top has passed 40% of the viewport.
 * Section tops are measured only when the layout can have changed (ScrollTrigger refresh, resize, content
 * size changes); each scroll frame just compares numbers, so it never forces a layout.
 */
export function useActiveSection(ids: string[], enabled = true) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join();
  useEffect(() => {
    if (!enabled) return setActive(null);
    let tops: [string, number][] = [];
    const pick = (y: number) => {
      const line = y + getViewportHeight() * 0.4;
      let current: string | null = null;
      for (const [id, top] of tops) if (top <= line) current = id;
      setActive(current ?? ids[0] ?? null);
    };
    const measure = () => {
      const y = window.scrollY;
      tops = [];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) tops.push([id, el.getBoundingClientRect().top + y]);
      }
      pick(y);
    };
    let timer = 0;
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 200);
    };
    const ro = new ResizeObserver(later);
    ro.observe(document.body);
    measure();
    ScrollTrigger.addEventListener('refresh', measure);
    const off = subscribeScroll(pick);
    return () => {
      off();
      ro.disconnect();
      window.clearTimeout(timer);
      ScrollTrigger.removeEventListener('refresh', measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);
  return active;
}

