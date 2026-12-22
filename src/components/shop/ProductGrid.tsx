import { useRef, useState } from 'react';
import type { Product } from '@/types';
import { depthReveal } from '@/animations/scrollAnimations';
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
    depthReveal('[data-product]', root.current!, 0.1);
  });

  return (
    <>
      <ul
        ref={root}
        className={cn(
          'perspective gap-5',
          scrollOnMobile
            ? '-mx-5 flex snap-x snap-mandatory overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4'
            : 'grid sm:grid-cols-2 lg:grid-cols-4',
        )}
      >
        {items.map((p) => (
          <li key={p.id} className={cn(scrollOnMobile && 'w-[75vw] shrink-0 snap-start sm:w-auto')}>
            <ProductCard product={p} onEnquire={setActive} />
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
