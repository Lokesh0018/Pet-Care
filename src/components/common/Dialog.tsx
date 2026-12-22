import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { useModal } from '@/hooks/useModal';
import { cn } from '@/lib/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  /** md: forms and short content; lg: media or two-column layouts */
  size?: 'md' | 'lg';
}

/** Accessible modal dialog with a 3D entrance */
export function Dialog({ open, onClose, title, description, children, className, size = 'md' }: DialogProps) {
  const overlay = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  useModal(open, panel, onClose);

  useLayoutEffect(() => {
    if (!open || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(overlay.current, { autoAlpha: 0, duration: 0.35 });
      gsap.from(panel.current, { y: 50, rotateX: 10, scale: 0.96, autoAlpha: 0, duration: 0.6, ease: 'expo.out' });
    });
    return () => ctx.revert();
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" style={{ perspective: 1200 }}>
      <div ref={overlay} className="absolute inset-0 bg-espresso/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        data-lenis-prevent
        className={cn(
          'relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] bg-cream p-6 shadow-[var(--shadow-lift)] outline-none sm:rounded-[28px] sm:p-8',
          size === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-lg',
          className,
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-2xl font-bold">{title}</h2>
            {description && <p id={descId} className="mt-1.5 text-sm text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-1 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-charcoal transition-colors hover:bg-beige"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
