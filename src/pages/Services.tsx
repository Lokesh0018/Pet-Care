import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { services } from '@/data/services';
import { useSeo } from '@/hooks/useSeo';
import { useGsap } from '@/hooks/useGsap';
import { maskReveal, revealUp } from '@/animations/scrollAnimations';
import { PageHero } from '@/components/common/PageHero';
import { Img } from '@/components/common/Img';
import { Button } from '@/components/common/Button';
import { PricingSection } from '@/components/pricing/PricingSection';
import { BookingCta } from '@/components/booking/BookingCta';
import { cn } from '@/lib/cn';

export default function Services() {
  useSeo({ title: 'Services', description: 'Grooming, spa, daycare, boarding and more — explore PawCare services and book online.' });
  const root = useRef<HTMLDivElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    root.current!.querySelectorAll<HTMLElement>('[data-row]').forEach((row) => {
      maskReveal(row.querySelector('[data-mask]')!, row);
      revealUp(row.querySelectorAll('[data-reveal]'), row, { delay: 0.2 });
    });
  });

  return (
    <>
      <PageHero eyebrow="Our Services" title={['Complete Pet Care']} subtitle="From grooming to boarding, we've got your pet covered." />
      <div ref={root} className="container-x space-y-20 py-20 md:space-y-28 md:py-28">
        {services.map((s, i) => (
          <article key={s.slug} data-row id={s.slug} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <div data-mask className={cn('aspect-[5/4] overflow-hidden rounded-[var(--radius-media)]', i % 2 === 1 && 'md:order-2')}>
              <Img asset={s.image} width={800} height={640} sizes="(min-width: 768px) 50vw, 100vw" />
            </div>
            <div>
              <span data-reveal className="grid h-14 w-14 place-items-center rounded-2xl bg-sage text-forest">
                <s.icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 data-reveal className="mt-5 text-3xl font-bold md:text-4xl">{s.title}</h2>
              <p data-reveal className="lead mt-4">{s.description}</p>
              <ul data-reveal className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {s.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5"><Check className="h-5 w-5 text-forest" aria-hidden="true" /> {f}</li>
                ))}
              </ul>
              <div data-reveal className="mt-8 flex flex-wrap items-center gap-4">
                {s.slug === 'store' ? <Button to="/shop">Visit the shop</Button> : <Button to={`/book?service=${s.slug}`}>Book {s.title}</Button>}
                <Link to={`/services/${s.slug}`} className="font-display font-semibold text-forest underline decoration-sage-deep decoration-2 underline-offset-4 hover:decoration-forest">
                  Details
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      <PricingSection />
      <BookingCta />
    </>
  );
}
