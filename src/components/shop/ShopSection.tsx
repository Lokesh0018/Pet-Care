import { useRef } from 'react';
import { products } from '@/data/products';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Info } from 'lucide-react';
import { ProductGrid } from './ProductGrid';

export function ShopSection() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    revealLines(root.current!, root.current!);
    revealUp('[data-reveal]', root.current!, { delay: 0.2 });
  });
  if (!products.length) return null;
  return (
    <section ref={root} id="shop" className="section pt-8 md:pt-10" aria-labelledby="shop-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="eyebrow" data-reveal>Pet Shop</p>
            <h2 id="shop-title" className="h-section mt-5">
              <span className="line-mask"><span>Treats, Toys &amp; More</span></span>
            </h2>
            <p className="lead mt-4" data-reveal>Premium products for your furry friends.</p>
          </div>
          <p data-reveal className="flex max-w-sm items-start gap-3 rounded-2xl bg-white p-4 text-sm text-muted shadow-[var(--shadow-soft)]">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-walnut" aria-hidden="true" />
            <span>Online checkout isn't available yet. Tap <strong className="text-charcoal">Enquire</strong> on any product for availability and pricing.</span>
          </p>
        </div>
        <div className="mt-12">
          <ProductGrid items={products} scrollOnMobile />
        </div>
      </div>
    </section>
  );
}
