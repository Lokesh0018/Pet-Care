import { useEffect, useRef, useState } from 'react';
import { SectionWave } from '@/components/common/SectionWave';
import { Check, Info, MessageCircleQuestion, Minus } from 'lucide-react';
import { allPlanFeatures, plans } from '@/data/pricing';
import { images } from '@/data/images';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { gsap } from '@/animations/gsapConfig';
import { revealLines, revealUp, replay, scrollFrom } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Button } from '@/components/common/Button';
import { sectionHref } from '@/data/navigation';
import { requestBooking } from '@/lib/bookingIntent';
import { Img } from '@/components/common/Img';
import { PawMark } from '@/components/common/PawMark';

export function PricingSection() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const anyPlaceholder = plans.some((p) => p.isPlaceholder);
  const featuredIndex = Math.max(0, plans.findIndex((p) => p.recommended));
  const [active, setActive] = useState(featuredIndex);

  // Below lg the plans sit in a swipeable row: `true` while it actually scrolls sideways
  const isRow = () => !!list.current && list.current.scrollWidth > list.current.clientWidth + 1;
  const scrollToPlan = (i: number, instant = false) => {
    const ul = list.current;
    const li = ul?.children[i] as HTMLElement | undefined;
    if (!ul || !li || !isRow()) return;
    ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: instant ? 'auto' : 'smooth' });
  };
  // Open on the most popular plan
  useEffect(() => {
    scrollToPlan(featuredIndex, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onRowScroll = () => {
    const ul = list.current;
    if (!ul || !isRow()) return;
    const mid = ul.scrollLeft + ul.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(ul.children).forEach((li, i) => {
      const el = li as HTMLElement;
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
      if (d < dist) { dist = d; best = i; }
    });
    setActive(best);
  };

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });

    // Photo badge
    gsap.from('[data-photo]', { scale: 0.6, rotate: -20, autoAlpha: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: replay(r, 'top 70%') });
    scrollFrom('[data-photo-note]', { y: 16, rotate: 4, autoAlpha: 0, duration: 0.9, delay: 0.5, ease: 'back.out(2)' }, replay(r, 'top 70%'));

    // Plans rise in; the featured plan settles last
    const trigger = () => replay(r.querySelector('[data-plans]'), 'top 80%');
    gsap.from('[data-plan]', { y: 70, autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out', scrollTrigger: trigger() });
    scrollFrom('[data-plan] [data-feature]', { x: -12, autoAlpha: 0, duration: 0.5, stagger: 0.025, delay: 0.45, ease: 'power2.out' }, trigger());

    // Prices count up to their value
    r.querySelectorAll<HTMLElement>('[data-price]').forEach((el) => {
      const to = Number(el.dataset.price);
      const o = { v: Math.round(to * 0.4) };
      gsap.timeline({ scrollTrigger: trigger() }).to(o, {
        v: to,
        duration: 1.4,
        ease: 'power3.out',
        onStart: () => { el.textContent = formatPrice(o.v); },
        onUpdate: () => { el.textContent = formatPrice(Math.round(o.v / 10) * 10 || o.v); },
        onComplete: () => { el.textContent = formatPrice(to); },
      }, 0.3);
    });
  });

  if (!plans.length) return null;
  return (
    <section ref={root} id="pricing" className="section relative isolate overflow-hidden bg-espresso text-cream" aria-labelledby="pricing-title">
      {/* Warm glows */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-walnut/60 blur-3xl [mask-image:linear-gradient(to_bottom,transparent_31%,black_62%,black_78%,transparent)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-20 -z-10 h-[420px] w-[420px] rounded-full bg-toffee/25 blur-3xl" />
      <PawMark className="pointer-events-none absolute left-[4%] top-24 -z-10 h-24 w-24 -rotate-12 text-white/[0.04]" />
      <PawMark className="pointer-events-none absolute bottom-16 right-[6%] -z-10 h-32 w-32 rotate-12 text-white/[0.04]" />

      <div className="container-x">
        {/* Header */}
        <div className="flex flex-col items-start gap-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow !bg-white/10 !text-wheat" data-reveal>Pricing Plans</p>
            <h2 id="pricing-title" className="h-section mt-5 text-cream">
              <span className="line-mask"><span>Flexible Plans for</span></span>
              <span className="line-mask">
                <span>
                  Every <span className="hand text-[1.25em] font-semibold text-honey">Pet.</span>
                </span>
              </span>
            </h2>
            <p className="lead mt-4 !text-wheat/85" data-reveal>Choose the perfect plan for your pet's needs.</p>
          </div>

          <div className="relative hidden shrink-0 md:block">
            <div data-photo className="h-40 w-40 overflow-hidden rounded-full border-4 border-honey/80 shadow-[0_20px_50px_rgb(0_0_0/0.35)] lg:h-48 lg:w-48">
              <Img asset={images.pricing} width={400} height={400} sizes="192px" />
            </div>
            <p data-photo-note className="hand absolute -bottom-4 -left-16 -rotate-6 rounded-xl bg-cream px-3 py-1.5 text-xl text-walnut shadow-lg">
              Pampered &amp; proud
            </p>
          </div>
        </div>

        {/* Phones and tablets: a plan picker with every price at a glance; it steers the swipeable row below */}
        {plans.length > 1 && (
          <div role="group" aria-label="Choose a plan" className="mx-auto mt-10 grid max-w-md gap-1.5 rounded-[1.4rem] border border-white/12 bg-white/[0.06] p-1.5 backdrop-blur-sm sm:mt-12 lg:hidden" style={{ gridTemplateColumns: `repeat(${plans.length}, minmax(0, 1fr))` }} data-reveal>
            {plans.map((plan, i) => {
              const on = i === active;
              return (
                <button
                  key={plan.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => { setActive(i); scrollToPlan(i); }}
                  className={cn(
                    'flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-2xl px-1 py-2 font-display transition-colors duration-200',
                    on ? 'bg-cream text-espresso shadow-[var(--shadow-soft)]' : 'text-wheat hover:bg-white/10',
                  )}
                >
                  <span className="text-[0.8rem] font-semibold leading-tight">{plan.name.replace(/ Care$/, '')}</span>
                  <span className={cn('mt-0.5 text-xs tabular-nums', on ? 'text-walnut' : 'text-wheat/70')}>{formatPrice(plan.price)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Plans: a swipeable row below lg (one card in view, the next peeking), three columns from lg */}
        <ul
          ref={list}
          data-plans
          onScroll={onRowScroll}
          className={cn(
            '-mx-5 mt-4 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overflow-y-hidden px-5 pb-6 pt-6 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden',
            'lg:mx-0 lg:mt-20 lg:grid lg:grid-cols-3 lg:gap-7 lg:overflow-visible lg:p-0',
          )}
        >
          {plans.map((plan, i) => {
            const featured = !!plan.recommended;
            return (
              <li key={plan.id} data-plan className={cn('flex w-[86%] max-w-[26rem] shrink-0 snap-center lg:w-auto lg:max-w-none', featured && 'lg:-my-5')}>
                <article
                  aria-labelledby={`plan-${plan.id}`}
                  className={cn(
                    'relative flex w-full flex-col rounded-[var(--radius-card)] p-6 transition-[transform,box-shadow,border-color] duration-300 ease-[var(--ease-out-soft)] lg:p-8',
                    featured
                      ? 'bg-cream text-charcoal shadow-[0_30px_70px_rgb(0_0_0/0.4)] ring-2 ring-honey lg:py-12'
                      : 'border border-white/12 bg-white/[0.06] text-cream backdrop-blur-sm hover:-translate-y-1.5 hover:border-wheat/40 hover:bg-white/[0.09]',
                  )}
                >
                  {featured && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-honey px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-espresso shadow-md">
                      Most popular
                    </span>
                  )}

                  {/* Tier marker: one paw per level */}
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {Array.from({ length: i + 1 }, (_, k) => (
                      <PawMark key={k} className={cn('h-5 w-5', featured ? 'text-walnut' : 'text-honey')} />
                    ))}
                  </div>
                  <h3 id={`plan-${plan.id}`} className={cn('mt-4 text-2xl sm:mt-5 font-bold', featured ? 'text-charcoal' : 'text-cream')}>{plan.name}</h3>
                  <p className={cn('mt-1 text-sm', featured ? 'text-muted' : 'text-wheat/80')}>{plan.summary}</p>

                  <div className={cn('mt-5 border-y py-4 sm:mt-6 sm:py-5', featured ? 'border-wheat-deep/60' : 'border-white/10')}>
                    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="font-display text-[2.6rem] font-bold leading-none tabular-nums" data-price={plan.price ?? undefined}>
                        {formatPrice(plan.price)}
                      </span>
                      {plan.price !== null && <span className={cn('text-sm', featured ? 'text-muted' : 'text-wheat/75')}>/ {plan.unit}</span>}
                    </p>
                    {plan.isPlaceholder && (
                      <span className={cn('mt-3 inline-block rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider', featured ? 'bg-wheat text-walnut' : 'bg-white/10 text-wheat')}>
                        Sample price
                      </span>
                    )}
                  </div>

                  <p className={cn('mt-6 font-display text-xs font-semibold uppercase tracking-[0.16em]', featured ? 'text-walnut' : 'text-honey')}>What's included</p>
                  <ul className="mt-4 space-y-2.5 text-[0.95rem] sm:space-y-3">
                    {allPlanFeatures.map((f) => {
                      const has = plan.features.includes(f);
                      return (
                        <li key={f} data-feature className={cn('flex items-start gap-3', !has && (featured ? 'text-muted/70' : 'text-wheat/45'))}>
                          <span
                            className={cn(
                              'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full',
                              has ? (featured ? 'bg-walnut text-cream' : 'bg-honey text-espresso') : featured ? 'bg-beige' : 'bg-white/10',
                            )}
                          >
                            {has ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /> : <Minus className="h-3 w-3" aria-hidden="true" />}
                          </span>
                          <span className={cn(!has && 'line-through decoration-1')}>
                            {f}
                            {!has && <span className="sr-only"> — not included</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-auto pt-7 sm:pt-8">
                    <Button
                      href={sectionHref('book')}
                      onClick={() => requestBooking({ plan: plan.id })}
                      variant={featured ? 'primary' : 'light'}
                      className="w-full"
                      ariaLabel={`Book ${plan.name}`}
                    >
                      Book {plan.name}
                    </Button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        {/* Notes */}
        {plans.length > 1 && (
          <div aria-hidden="true" className="flex justify-center gap-1.5 lg:hidden">
            {plans.map((plan, i) => (
              <span key={plan.id} className={cn('h-1.5 rounded-full transition-all duration-300', i === active ? 'w-6 bg-honey' : 'w-1.5 bg-white/25')} />
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-col gap-4 lg:mt-16 lg:flex-row lg:items-center lg:justify-between" data-reveal>
          {anyPlaceholder && (
            <p className="flex max-w-2xl items-start gap-2.5 text-sm text-wheat/80">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden="true" />
              Prices shown are samples for illustration. Final pricing depends on your pet's breed, size and coat and is confirmed before your appointment.
            </p>
          )}
          <a
            href={sectionHref('contact')}
            className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-white/15 px-5 font-display text-sm font-semibold text-cream transition-colors duration-200 hover:border-wheat/50 hover:bg-white/5"
          >
            <MessageCircleQuestion className="h-4 w-4 text-honey" aria-hidden="true" />
            Not sure which plan? Ask us
          </a>
        </div>
      </div>
      <SectionWave className="text-cream" />
    </section>
  );
}
