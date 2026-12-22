import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '@/types';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { useModal } from '@/hooks/useModal';
import { imgSrcSet, imgUrl } from '@/lib/img';
import { cn } from '@/lib/cn';

interface Props {
  items: GalleryItem[];
  index: number | null;
  onChange: (i: number) => void;
  onClose: () => void;
}

/** Keyboard (←/→/Esc), swipe and button navigable photo viewer */
export function Lightbox({ items, index, onChange, onClose }: Props) {
  const open = index !== null;
  const panel = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const dir = useRef(0);
  const startX = useRef<number | null>(null);
  useModal(open, panel, onClose);

  const go = (d: number) => {
    if (index === null) return;
    dir.current = d;
    onChange((index + d + items.length) % items.length);
  };

  // Open animation
  useLayoutEffect(() => {
    if (!open || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(panel.current, { autoAlpha: 0, duration: 0.35 });
      gsap.from(frame.current, { scale: 0.86, rotateX: 12, y: 40, autoAlpha: 0, duration: 0.7, ease: 'expo.out' });
    });
    return () => ctx.revert();
  }, [open]);

  // Slide between photos
  useLayoutEffect(() => {
    if (!open || !dir.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(frame.current,
        { x: dir.current * 80, rotateY: dir.current * -12, autoAlpha: 0 },
        { x: 0, rotateY: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out' });
    });
    return () => ctx.revert();
  }, [index, open]);

  useLayoutEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;
  const item = items[index];
  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${items.length}: ${item.caption}`}
      tabIndex={-1}
      className="fixed inset-0 z-[85] flex flex-col bg-[#150e08]/95 outline-none backdrop-blur"
      style={{ perspective: 1400 }}
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        startX.current = null;
      }}
    >
      <div className="flex items-center justify-between p-4 text-cream sm:p-6">
        <p className="font-display text-sm" aria-live="polite">{index + 1} / {items.length}</p>
        <button type="button" onClick={onClose} className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close photo viewer">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div ref={frame} className="flex max-h-full max-w-5xl flex-col items-center">
          <img
            key={item.id}
            src={imgUrl(item.image, 1400)}
            srcSet={imgSrcSet(item.image, 1400)}
            sizes="(min-width: 1024px) 1024px, 100vw"
            alt={item.image.alt}
            className="max-h-[72dvh] w-auto select-none rounded-3xl object-contain shadow-2xl"
            draggable={false}
          />
          <p className="mt-4 flex items-center gap-3 text-center">
            <span className="rounded-full bg-cream/15 px-2.5 py-1 font-display text-[0.7rem] font-semibold uppercase tracking-wider text-wheat">{item.category}</span>
            <span className="hand text-2xl text-cream">{item.caption}</span>
          </p>
        </div>
        <button type="button" onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-cream text-walnut shadow-lg transition-transform hover:scale-105 sm:left-6" aria-label="Previous photo">
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-cream text-walnut shadow-lg transition-transform hover:scale-105 sm:right-6" aria-label="Next photo">
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      {/* Thumbnails */}
      <div className="flex justify-center px-4 pb-5 pt-3 sm:pb-8">
        <div className="flex max-w-full gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { dir.current = i > index ? 1 : -1; onChange(i); }}
              aria-label={`Show photo ${i + 1}: ${t.caption}`}
              aria-current={i === index ? 'true' : undefined}
              className={cn(
                'h-14 w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-2 transition-[opacity,box-shadow] duration-200 sm:h-16 sm:w-14',
                i === index ? 'opacity-100 ring-honey' : 'opacity-50 ring-transparent hover:opacity-90',
              )}
            >
              <img src={imgUrl(t.image, 120, 140)} srcSet={imgSrcSet(t.image, 120, 140)} sizes="64px" alt="" className="h-full w-full object-cover" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
