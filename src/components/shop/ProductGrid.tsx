import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '@/types';
import { gsap } from '@/animations/gsapConfig';
import { replay } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Dialog } from '@/components/common/Dialog';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { cn } from '@/lib/cn';
import { Img } from '@/components/common/Img';
import { formatPrice } from '@/lib/format';
import { ProductCard } from './ProductCard';

export function ProductGrid({ items, scrollOnMobile }: { items: Product[]; scrollOnMobile?: boolean }) {
  const root = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<Product | null>(null);
  const [idx, setIdx] = useState(0); // the card in view in the mobile carousel

  // Mobile carousel: keep the counter and dots in step with swiping
  useEffect(() => {
    const ul = root.current;
    if (!ul || !scrollOnMobile) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const kids = ul.children as HTMLCollectionOf<HTMLElement>;
      if (kids.length < 2) return;
      const step = kids[1].offsetLeft - kids[0].offsetLeft || 1;
      const max = ul.scrollWidth - ul.clientWidth;
      const i = ul.scrollLeft >= max - 4 ? kids.length - 1 : Math.round(ul.scrollLeft / step);
      setIdx(Math.min(kids.length - 1, Math.max(0, i)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    ul.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ul.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [scrollOnMobile]);

  const go = (i: number) => {
    const ul = root.current;
    const kids = ul?.children as HTMLCollectionOf<HTMLElement> | undefined;
    if (!ul || !kids?.[i]) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ul.scrollTo({ left: kids[i].offsetLeft - kids[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
  };

  useGsap(root, (c) => {
    if (c.reduced) return;
    // Phones: the carousel's cards slide in from the side, the way it scrolls
    if (scrollOnMobile && window.matchMedia('(max-width: 639.98px)').matches) {
      gsap.from('[data-product]', { x: 80, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: replay(root.current!, 'top 85%') });
      return;
    }
    // Animate the <li> wrappers so the card's own CSS hover transform never fights GSAP
    gsap.from('[data-product]', {
      yPercent: 22, // yPercent, so it never fights the desktop drift on y
      rotate: (i: number) => (i % 2 ? 4 : -4),
      autoAlpha: 0,
      duration: 1.1,
      stagger: 0.1,
      ease: 'expo.out',
      scrollTrigger: replay(root.current!, 'top 85%'),
    });
    if (c.desktop) {
      gsap.utils.toArray<HTMLElement>('[data-product]').forEach((el, i) => {
        if (i % 2) gsap.fromTo(el, { y: 40 }, { y: -10, ease: 'none', scrollTrigger: { trigger: root.current!, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }
  });

  return (
    <>
      <ul
        ref={root}
        className={cn(
          'gap-5 lg:gap-6',
          scrollOnMobile
            ? 'relative -mx-5 flex scroll-px-5 snap-x snap-mandatory overflow-x-auto px-5 pb-5 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4'
            : 'grid sm:grid-cols-2 lg:grid-cols-4',
        )}
      >
        {items.map((p, i) => (
          <li key={p.id} data-product className={cn(scrollOnMobile && 'w-[80vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none')}>
            <ProductCard product={p} index={i} onEnquire={setActive} />
          </li>
        ))}
      </ul>
      {/* Phones: where you are in the carousel, with buttons for those who don't swipe */}
      {scrollOnMobile && items.length > 1 && (
        <div className="flex items-center justify-between gap-4 sm:hidden">
          <div className="flex items-center gap-3">
            <p className="font-display text-sm font-semibold tabular-nums text-walnut">
              <span className="sr-only">Showing product </span>
              {idx + 1}
              <span className="text-muted"> / {items.length}</span>
            </p>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {items.map((p, i) => (
                <span key={p.id} className={cn('h-1.5 rounded-full transition-[width,background-color] duration-300', i === idx ? 'w-6 bg-walnut' : 'w-1.5 bg-wheat-deep')} />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => go(idx - 1)}
              disabled={idx === 0}
              aria-label="Previous product"
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-wheat-deep bg-white text-walnut shadow-sm transition-[background-color,opacity] duration-200 hover:bg-cream disabled:cursor-default disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(idx + 1)}
              disabled={idx === items.length - 1}
              aria-label="Next product"
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-walnut text-cream shadow-sm transition-[background-color,opacity] duration-200 hover:bg-espresso disabled:cursor-default disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      <Dialog
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? active.name : 'Product enquiry'}
        description="Send us an enquiry and we'll reply with availability and pricing."
        size="lg"
      >
        {active && (
          <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr] md:gap-8">
            {/* Product summary */}
            <div className="flex gap-4 rounded-[1.5rem] bg-beige p-3 md:flex-col md:self-start md:p-4">
              <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-2xl bg-wheat md:w-full">
                <Img asset={active.image} width={480} height={480} sizes="(min-width: 768px) 260px, 96px" />
                {active.isSample && (
                  <span className="absolute right-2 top-2 hidden rounded-full bg-espresso/85 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wider text-cream md:block">Sample</span>
                )}
              </div>
              <div className="min-w-0 self-center md:self-auto md:px-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-walnut">{active.category}</p>
                <p className="mt-1 text-sm text-muted">{active.description}</p>
                <dl className="mt-3 flex items-baseline gap-2 border-t border-dashed border-wheat-deep pt-3 text-sm">
                  <dt className="text-muted">Price</dt>
                  <dd className="font-display font-semibold text-walnut">{active.price == null ? 'On request' : formatPrice(active.price)}</dd>
                </dl>
                <p className="mt-3 hidden text-xs leading-relaxed text-muted md:block">Online checkout isn't available yet — nothing is charged when you enquire.</p>
              </div>
            </div>
            <EnquiryForm product={active} />
          </div>
        )}
      </Dialog>
    </>
  );
}
