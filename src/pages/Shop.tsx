import { Info } from 'lucide-react';
import { products } from '@/data/products';
import { useSeo } from '@/hooks/useSeo';
import { PageHero } from '@/components/common/PageHero';
import { ProductGrid } from '@/components/shop/ProductGrid';
import { BookingCta } from '@/components/booking/BookingCta';

export default function Shop() {
  useSeo({ title: 'Pet Shop', description: 'Treats, toys, food and accessories for your furry friends.' });
  return (
    <>
      <PageHero eyebrow="Pet Shop" title={['Treats, Toys & More']} subtitle="Premium products for your furry friends." />
      <section className="section pt-12" aria-label="Products">
        <div className="container-x">
          <p className="mx-auto mb-10 flex max-w-2xl items-start gap-3 rounded-2xl bg-white p-4 text-sm text-muted shadow-[var(--shadow-soft)]">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
            Online checkout isn't available yet. Tap <strong className="text-charcoal">Enquire</strong> on any product and we'll get back to you with availability and pricing.
          </p>
          <ProductGrid items={products} />
        </div>
      </section>
      <BookingCta />
    </>
  );
}
