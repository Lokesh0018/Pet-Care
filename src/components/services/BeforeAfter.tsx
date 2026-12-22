import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import type { ImageAsset } from '@/types';
import { gsap } from '@/animations/gsapConfig';
import { Img } from '@/components/common/Img';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

interface Props {
  before: ImageAsset;
  after: ImageAsset;
  beforeLabel: string;
  afterLabel: string;
  /** Accessible name of the slider, e.g. "Pet Grooming before and after" */
  label: string;
  /** Play a short drag hint (e.g. when the panel first appears) */
  hint?: boolean;
  className?: string;
}

const clamp = (v: number) => Math.min(100, Math.max(0, v));

/**
 * Before/after comparison. The "after" photo fills the frame; the "before" photo sits on top,
 * clipped to the left of the divider. Drag anywhere (mouse/touch), or focus the handle and use
 * the arrow keys / Home / End. Vertical page scrolling still works on touch (touch-action: pan-y).
 */
export function BeforeAfter({ before, after, beforeLabel, afterLabel, label, hint, className }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const touched = useRef(false);
  const [pos, setPos] = useState(50);
  const reduced = useReducedMotion();

  const fromClientX = useCallback((x: number) => {
    const r = frame.current!.getBoundingClientRect();
    setPos(clamp(((x - r.left) / r.width) * 100));
  }, []);

  const stopHint = () => {
    touched.current = true;
    gsap.killTweensOf(hintProxy.current);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    stopHint();
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromClientX(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) fromClientX(e.clientX);
  };
  const onPointerUp = () => { dragging.current = false; };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 5;
    const next =
      e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? pos - step
      : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? pos + step
      : e.key === 'Home' ? 0
      : e.key === 'End' ? 100
      : null;
    if (next === null) return;
    e.preventDefault();
    stopHint();
    setPos(clamp(next));
  };

  // Gentle "drag me" hint: 50 → 72 → 28 → 50, skipped for reduced motion or once the user interacts
  const hintProxy = useRef({ p: 50 });
  useEffect(() => {
    if (!hint || reduced || touched.current) return;
    const o = hintProxy.current;
    o.p = 50;
    setPos(50);
    const tl = gsap.timeline({ delay: 0.5, onUpdate: () => setPos(o.p) })
      .to(o, { p: 72, duration: 0.7, ease: 'power2.inOut' })
      .to(o, { p: 28, duration: 0.9, ease: 'power2.inOut' })
      .to(o, { p: 50, duration: 0.6, ease: 'power2.out' });
    return () => { tl.kill(); };
  }, [hint, reduced, before]);

  return (
    <div
      ref={frame}
      className={cn('group/ba relative isolate select-none overflow-hidden rounded-[var(--radius-media)] bg-beige touch-pan-y', className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ cursor: 'ew-resize' }}
    >
      {/* After (full frame) */}
      <Img asset={after} width={1040} height={780} sizes="(min-width: 1024px) 660px, 100vw" className="pointer-events-none absolute inset-0" />
      {/* Before (clipped to the left of the divider) */}
      <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Img asset={before} width={1040} height={780} sizes="(min-width: 1024px) 660px, 100vw" className="absolute inset-0" />
      </div>

      {/* Labels */}
      <span className={cn('pointer-events-none absolute left-4 top-4 rounded-full bg-espresso/75 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-cream backdrop-blur transition-opacity duration-300', pos < 18 && 'opacity-0')}>
        Before <span className="hidden font-medium normal-case tracking-normal text-wheat sm:inline">· {beforeLabel}</span>
      </span>
      <span className={cn('pointer-events-none absolute right-4 top-4 rounded-full bg-cream/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-walnut backdrop-blur transition-opacity duration-300', pos > 82 && 'opacity-0')}>
        After <span className="hidden font-medium normal-case tracking-normal text-charcoal sm:inline">· {afterLabel}</span>
      </span>

      {/* Divider + handle */}
      <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-cream shadow-[0_0_12px_rgb(43_29_18/0.45)]" style={{ left: `${pos}%` }} />
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% before, ${100 - Math.round(pos)}% after`}
        onKeyDown={onKeyDown}
        className="absolute top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border-4 border-cream bg-walnut text-cream shadow-[var(--shadow-lift)] transition-transform duration-200 group-hover/ba:scale-105 focus-visible:scale-110"
        style={{ left: `${pos}%` }}
      >
        <ChevronsLeftRight className="h-6 w-6" aria-hidden="true" />
      </div>
    </div>
  );
}
