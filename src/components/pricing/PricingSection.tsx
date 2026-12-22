import { useRef, useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { allPlanFeatures, plans } from '@/data/pricing';
import { images } from '@/data/images';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { gsap } from '@/animations/gsapConfig';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Button } from '@/components/common/Button';
import { sectionHref } from '@/data/navigation';
import { requestBooking } from '@/lib/bookingIntent';
import { Img } from '@/components/common/Img';
import { PawMark } from '@/components/common/PawMark';

export function PricingSection() {
  const root = useRef<HTMLElement>(null);
  const recommended = plans.find((p) => p.recommended)?.id ?? plans[0]?.id;
  const [active, setActive] = useState(recommended);
  const anyPlaceholder = plans.some((p) => p.isPlaceholder);

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-plan]', {
      rotateY: (i: number) => (i - 1) * 24,
      z: -200,
      y: 60,
      autoAlpha: 0,
      duration: 1.3,
      stagger: 0.12,
      ease: 'expo.out',
      scrollTrigger: { trigger: '[data-plans]', start: 'top 80%', once: true },
    });
    gsap.from('[data-photo]', { x: -60, rotate: -6, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
  });

  if (!plans.length) return null;
  return (
    <section ref={root} id="pricing" className="section relative overflow-hidden bg-beige" aria-labelledby="pricing-title">
      <div className="container-x grid gap-12 lg:grid-cols-[300px_1fr] lg:gap-10">
        <div data-photo className="relative mx-auto hidden w-full max-w-[300px] lg:block">
          <div className="sticky top-28">
            <div className="aspect-[3/4] overflow-hidden rounded-[46%_54%_48%_52%/40%_40%_60%_60%] shadow-[var(--shadow-lift)]">
              <Img asset={images.pricing} width={600} height={800} sizes="300px" />
            </div>
            <p className="hand mt-4 rotate-[-4deg] text-center text-3xl text-walnut">Pampered &amp; proud</p>
          </div>
        </div>

        <div>
          <div className="max-w-xl">
            <p className="eyebrow" data-reveal>Pricing Plans</p>
            <h2 id="pricing-title" className="h-section mt-5">
              <span className="line-mask"><span>Flexible Plans for</span></span>
              <span className="line-mask"><span>Every Pet</span></span>
            </h2>
            <p className="lead mt-4" data-reveal>Choose the perfect plan for your pet's needs.</p>
          </div>

          <ul data-plans className="mt-12 grid gap-5 md:grid-cols-3" style={{ perspective: 1400 }} onMouseLeave={() => setActive(recommended)}>
            {plans.map((plan) => {
              const on = active === plan.id;
              return (
                <li
                  key={plan.id}
                  data-plan
                  onMouseEnter={() => setActive(plan.id)}
                  onFocus={() => setActive(plan.id)}
                  className={cn(
                    'relative flex flex-col rounded-[var(--radius-card)] p-6 transition-[background-color,color,transform,box-shadow] duration-500 ease-[var(--ease-out-soft)] lg:p-7',
                    on ? 'bg-walnut text-cream shadow-[var(--shadow-lift)] md:-translate-y-3' : 'bg-white text-charcoal shadow-[var(--shadow-soft)]',
                  )}
                >
                  {plan.recommended && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-honey px-3.5 py-1 font-display text-xs font-semibold text-espresso">
                      Recommended
                    </span>
                  )}
                  <PawMark className={cn('h-7 w-7 transition-colors', on ? 'text-honey' : 'text-walnut')} />
                  <h3 className={cn('mt-4 text-xl font-semibold', on ? 'text-cream' : 'text-charcoal')}>{plan.name}</h3>
                  <p className={cn('text-sm', on ? 'text-wheat' : 'text-muted')}>{plan.summary}</p>
                  <p className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-bold">{formatPrice(plan.price)}</span>
                    {plan.price !== null && <span className={cn('text-sm', on ? 'text-wheat' : 'text-muted')}>/ {plan.unit}</span>}
                  </p>
                  {plan.isPlaceholder && (
                    <span className={cn('mt-2 w-fit rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider', on ? 'bg-white/15 text-wheat' : 'bg-beige text-muted')}>
                      Sample price
                    </span>
                  )}
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {allPlanFeatures.map((f) => {
                      const has = plan.features.includes(f);
                      return (
                        <li key={f} className={cn('flex items-start gap-2.5', !has && (on ? 'text-wheat/50' : 'text-muted/60'))}>
                          {has ? (
                            <Check className={cn('mt-0.5 h-4 w-4 shrink-0', on ? 'text-honey' : 'text-walnut')} aria-hidden="true" />
                          ) : (
                            <Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {f}
                            {!has && <span className="sr-only"> — not included</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-auto pt-7">
                    <Button href={sectionHref('book')} onClick={() => requestBooking({ plan: plan.id })} variant={on ? 'light' : 'primary'} className="w-full" ariaLabel={`Book ${plan.name}`}>
                      Book Now
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          {anyPlaceholder && (
            <p className="mt-6 text-sm text-muted" data-reveal>
              Prices shown are samples for illustration. Final pricing depends on your pet's breed, size and coat and is confirmed before your appointment.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
