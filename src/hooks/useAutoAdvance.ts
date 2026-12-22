import { useEffect, useState, type RefObject } from 'react';
import { useInView } from './useInView';
import { useReducedMotion } from './useMediaQuery';

/**
 * Automatic rotation for a tab set or carousel, following the WAI-ARIA carousel guidance:
 * - runs only while `area` is well in view and the browser tab is visible;
 * - pauses while the mouse is over `area`, while a keyboard user has focus inside it and while a
 *   finger is down on it, then carries on from where it stopped;
 * - `stop()` (call it when the user picks an item themselves) and the pause button's `toggle()` turn it
 *   off until they choose to play again;
 * - off entirely when the system asks for reduced motion.
 * The countdown itself is the <AutoProgress> bar: its CSS animation pauses with `running`.
 */
export function useAutoAdvance(area: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();
  const inView = useInView(area, '-25% 0px -25% 0px');
  const [stopped, setStopped] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touch, setTouch] = useState(false);
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') setHover(true); };
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') setHover(false); };
    const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse') setTouch(true); };
    const up = () => setTouch(false);
    // Only keyboard focus holds it: a mouse click on the pause button must not keep it paused
    const focusIn = (e: FocusEvent) => setFocus(e.target instanceof Element && e.target.matches(':focus-visible'));
    const focusOut = (e: FocusEvent) => { if (!el.contains(e.relatedTarget as Node | null)) setFocus(false); };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('focusin', focusIn);
    el.addEventListener('focusout', focusOut);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('focusin', focusIn);
      el.removeEventListener('focusout', focusOut);
    };
  }, [area]);

  /** Rotation is switched on (not stopped by the user, motion allowed) */
  const enabled = !reduced && !stopped;
  /** The countdown is ticking right now */
  const running = enabled && inView && !hidden && !hover && !focus && !touch;
  return {
    /** Rotation is possible at all (show the pause/play button) */
    available: !reduced,
    enabled,
    running,
    stopped,
    stop: () => setStopped(true),
    toggle: () => setStopped((s) => !s),
  };
}
