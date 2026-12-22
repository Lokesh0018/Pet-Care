import { useRef } from 'react';
import { products } from '@/data/products';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Button } from '@/components/common/Button';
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
          <div data-reveal><Button to="/shop">Shop Now</Button></div>
        </div>
        <div className="mt-12">
          <ProductGrid items={products} scrollOnMobile />
        </div>
      </div>
    </section>
  );
}
