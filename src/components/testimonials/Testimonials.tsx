import { useRef, useState } from 'react';
import { SectionWave } from '@/components/common/SectionWave';
import { ArrowLeft, ArrowRight, Heart, Quote, Star } from 'lucide-react';
import { testimonials } from '@/data/testimonials';
import { images } from '@/data/images';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Img } from '@/components/common/Img';
import { cn } from '@/lib/cn';

const pad = (n: number) => String(n).padStart(2, '0');

export function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const startX = useRef<number | null>(null);
  const busy = useRef(false);
  const [index, setIndex] = useState(0);
  const n = testimonials.length;

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.fromTo('[data-photo]', { clipPath: 'inset(100% 0% 0% 0% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 40px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
    gsap.from('[data-note]', { y: 24, rotate: -14, autoAlpha: 0, duration: 0.9, delay: 0.9, ease: 'back.out(2)', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
    gsap.from('[data-deck] [data-card]', { y: 80, rotate: (i: number) => (i ? 8 : -4), autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '[data-deck]', start: 'top 80%', once: true } });
    gsap.to('[data-note]', { y: -8, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2 });
  });

  if (!n) return null;

  /** Flick the top card away, then bring the target to the front */
  const show = (target: number, dir: number) => {
    const next = (target + n) % n;
    if (next === index || busy.current) return;
    const leaving = cards.current[index];
    if (!leaving || prefersReducedMotion()) { setIndex(next); return; }
    busy.current = true;
    gsap.to(leaving, {
      x: dir > 0 ? '-60%' : '60%',
      rotate: dir > 0 ? -10 : 10,
      autoAlpha: 0,
      duration: 0.38,
      ease: 'power2.in',
      onComplete: () => {
        setIndex(next);
        gsap.set(leaving, { x: 0, rotate: 0 });
        gsap.to(leaving, { autoAlpha: 1, duration: 0.35, delay: 0.15 });
        busy.current = false;
      },
    });
  };
  const go = (d: number) => show(index + d, d);

  return (
    <section ref={root} id="testimonials" className="section relative overflow-hidden bg-cream" aria-labelledby="testimonials-title">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-1/4 h-[560px] w-[560px] rounded-full bg-wheat/45 blur-3xl" />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        {/* Heading + photo */}
        <div>
          <p className="eyebrow" data-reveal>Testimonials</p>
          <h2 id="testimonials-title" className="h-section mt-5">
            <span className="line-mask"><span>What Our Pet</span></span>
            <span className="line-mask">
              <span>
                Parents <span className="hand text-[1.25em] font-semibold text-walnut">Say.</span>
              </span>
            </span>
          </h2>
          <p className="lead mt-5 max-w-md text-pretty" data-reveal>
            Every visit should end with a happy pet — and a happy pet parent.
          </p>

          <div className="relative mt-10 hidden max-w-[440px] md:block">
            <div data-photo className="aspect-[5/4] overflow-hidden rounded-[2.5rem] shadow-[var(--shadow-lift)]">
              <Img asset={images.testimonials} width={880} height={704} sizes="440px" />
            </div>
            <div data-note className="absolute -right-6 -top-6 rotate-3 rounded-2xl bg-white px-4 py-3 shadow-[var(--shadow-lift)]">
              <p className="hand text-2xl leading-tight text-walnut">Happy clients,<br />happy pets!</p>
              <Heart className="absolute -left-3 -top-3 h-7 w-7 fill-[#ef8a74] text-[#ef8a74]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Card deck */}
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Customer testimonials"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
          }}
        >
          <p className="sr-only" aria-live="polite">Testimonial {index + 1} of {n}</p>
          <div
            data-deck
            className="relative grid touch-pan-y select-none pr-6 pt-8 sm:pr-10 sm:pt-10"
            onPointerDown={(e) => { startX.current = e.clientX; }}
            onPointerUp={(e) => {
              if (startX.current === null) return;
              const dx = e.clientX - startX.current;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              startX.current = null;
            }}
          >
            {testimonials.map((t, i) => {
              const depth = (i - index + n) % n;
              const top = depth === 0;
              return (
                <div
                  key={t.id}
                  className="relative [grid-area:1/1] transition-[transform,opacity] duration-500 ease-[var(--ease-out-soft)] motion-reduce:transition-none"
                  style={{
                    zIndex: n - depth,
                    opacity: depth > 2 ? 0 : 1,
                    transform: `translate(${depth * 16}px, ${depth * -16}px) rotate(${depth * 2.5}deg) scale(${1 - depth * 0.04})`,
                  }}
                  aria-hidden={!top}
                  inert={!top}
                >
                  <div
                    data-card
                    ref={(el) => { cards.current[i] = el; }}
                    className={cn(
                      'flex h-full flex-col rounded-[2rem] p-7 transition-colors duration-500 sm:p-10',
                      top ? 'bg-white shadow-[var(--shadow-lift)]' : depth === 1 ? 'bg-beige shadow-[var(--shadow-soft)]' : 'bg-wheat shadow-[var(--shadow-soft)]',
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-honey text-espresso">
                        <Quote className="h-7 w-7 fill-current" aria-hidden="true" />
                      </span>
                      {t.isSample && (
                        <span className="rounded-full bg-beige px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-muted">
                          Sample review
                        </span>
                      )}
                    </div>

                    {t.verified && t.rating && (
                      <p className="mt-6 flex gap-0.5" aria-label={`Rated ${t.rating} out of 5`}>
                        {Array.from({ length: 5 }, (_, k) => (
                          <Star key={k} className={cn('h-5 w-5', k < (t.rating ?? 0) ? 'fill-honey text-honey' : 'text-beige')} aria-hidden="true" />
                        ))}
                      </p>
                    )}

                    <blockquote className="mb-8 mt-6 text-pretty font-display text-xl font-medium leading-relaxed text-charcoal sm:text-2xl sm:leading-relaxed">
                      “{t.quote}”
                    </blockquote>

                    <div className="mt-auto flex items-center gap-4 border-t border-wheat-deep/50 pt-6">
                      {t.photo ? (
                        <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full ring-4 ring-wheat">
                          <Img asset={t.photo} width={112} height={112} sizes="56px" />
                        </span>
                      ) : (
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-wheat font-display text-lg font-bold text-walnut ring-4 ring-cream" aria-hidden="true">
                          {t.customer.charAt(0)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block font-display text-lg font-semibold text-charcoal">{t.customer}</span>
                        <span className="block text-sm text-muted">Pet parent of a {t.pet}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controls */}
          <div className="mt-8 flex items-center justify-between gap-6 pr-6 sm:pr-10">
            <div className="flex items-center gap-3">
              <span className="font-display text-sm font-semibold tabular-nums text-walnut" aria-hidden="true">{pad(index + 1)}</span>
              <div className="flex gap-1.5">
                {testimonials.map((x, i) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => show(i, i > index ? 1 : -1)}
                    aria-label={`Show testimonial ${i + 1} of ${n}`}
                    aria-current={i === index ? 'true' : undefined}
                    className="grid h-11 cursor-pointer place-items-center"
                  >
                    <span className={cn('block h-1.5 rounded-full transition-all duration-500', i === index ? 'w-10 bg-walnut' : 'w-5 bg-wheat-deep hover:bg-toffee')} />
                  </button>
                ))}
              </div>
              <span className="font-display text-sm font-semibold tabular-nums text-muted" aria-hidden="true">{pad(n)}</span>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-wheat-deep bg-white text-walnut transition-colors duration-200 hover:border-walnut hover:bg-walnut hover:text-cream">
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-walnut text-cream transition-colors duration-200 hover:bg-espresso">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          {testimonials.some((t) => t.isSample) && (
            <p className="mt-4 text-xs text-muted">Sample reviews shown for layout — replace them with real, permission-granted feedback.</p>
          )}
        </div>
      </div>
      <SectionWave flip className="text-beige" />
    </section>
  );
}
