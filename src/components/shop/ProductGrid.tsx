import { useRef, useState } from 'react';
import type { Product } from '@/types';
import { gsap } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { Dialog } from '@/components/common/Dialog';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { cn } from '@/lib/cn';
import { ProductCard } from './ProductCard';

export function ProductGrid({ items, scrollOnMobile }: { items: Product[]; scrollOnMobile?: boolean }) {
  const root = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<Product | null>(null);

  useGsap(root, (c) => {
    if (c.reduced) return;
    // Animate the <li> wrappers so the card's own CSS hover transform never fights GSAP
    gsap.from('[data-product]', {
      y: 90,
      rotate: (i: number) => (i % 2 ? 4 : -4),
      autoAlpha: 0,
      duration: 1.1,
      stagger: 0.1,
      ease: 'expo.out',
      scrollTrigger: { trigger: root.current!, start: 'top 85%', once: true },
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
            ? '-mx-5 flex snap-x snap-mandatory overflow-x-auto px-5 pb-6 pt-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4'
            : 'grid sm:grid-cols-2 lg:grid-cols-4',
        )}
      >
        {items.map((p, i) => (
          <li key={p.id} data-product className={cn(scrollOnMobile && 'w-[78vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none')}>
            <ProductCard product={p} index={i} onEnquire={setActive} />
          </li>
        ))}
      </ul>
      <Dialog
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? active.name : 'Product enquiry'}
        description="Online checkout isn't available yet — send us an enquiry and we'll reply with availability and pricing."
      >
        {active && <EnquiryForm product={active} />}
      </Dialog>
    </>
  );
}
