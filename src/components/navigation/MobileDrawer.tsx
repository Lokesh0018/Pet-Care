import { useLayoutEffect, useRef } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { navItems, sectionHref } from '@/data/navigation';
import { services } from '@/data/services';
import { useModal } from '@/hooks/useModal';
import { Button } from '@/components/common/Button';
import { Logo } from '@/components/common/Logo';
import { PawDecor } from '@/components/common/PawMark';
import { cn } from '@/lib/cn';

export function MobileDrawer({ open, active, onClose }: { open: boolean; active: string | null; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  useModal(open, panel, onClose);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(root.current, { autoAlpha: 1 })
        .from('[data-drawer-bg]', { autoAlpha: 0, duration: 0.3 })
        .from(panel.current, { xPercent: 100, duration: 0.6, ease: 'expo.out' }, 0)
        .from('[data-drawer-item]', { x: 40, autoAlpha: 0, stagger: 0.045, duration: 0.5 }, 0.15);
    }, root);
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (prefersReducedMotion()) t.progress(open ? 1 : 0).pause();
    else if (open) t.timeScale(1).play();
    else t.timeScale(1.8).reverse();
  }, [open]);

  return (
    <div ref={root} className="invisible fixed inset-0 z-[70] lg:hidden" inert={!open} aria-hidden={!open}>
      <div data-drawer-bg className="absolute inset-0 bg-forest-deep/60 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={panel}
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        data-lenis-prevent
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto overflow-x-hidden bg-cream px-6 pb-8 pt-5 outline-none"
      >
        <PawDecor className="-bottom-6 -right-8 h-48 w-48 text-sage" rotate={-20} />
        <div className="flex items-center justify-between" data-drawer-item>
          <Logo />
          <button type="button" onClick={onClose} className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-beige" aria-label="Close menu">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <ul className="mt-10 space-y-1">
          {navItems.map((n) => (
            <li key={n.id} data-drawer-item>
              <a
                href={sectionHref(n.id)}
                onClick={onClose}
                aria-current={active === n.id ? 'true' : undefined}
                className={cn('flex h-14 items-center rounded-2xl px-4 font-display text-2xl font-semibold transition-colors', active === n.id ? 'bg-sage text-forest' : 'text-charcoal hover:bg-beige')}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted" data-drawer-item>Services</p>
        <ul className="mt-2 grid grid-cols-2 gap-2">
          {services.map((s) => (
            <li key={s.slug} data-drawer-item>
              <a href={sectionHref(`service-${s.slug}`)} onClick={onClose} className="flex min-h-12 items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-medium text-charcoal">
                <s.icon className="h-4 w-4 text-forest" aria-hidden="true" /> {s.title}
              </a>
            </li>
          ))}
        </ul>
        <div className="relative mt-auto pt-8" data-drawer-item>
          <Button href={sectionHref('book')} size="lg" className="w-full" onClick={onClose} leadingIcon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}>
            Book Appointment
          </Button>
        </div>
      </div>
    </div>
  );
}
