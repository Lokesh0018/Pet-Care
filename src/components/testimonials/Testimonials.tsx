import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, Quote, Star } from 'lucide-react';
import { testimonials } from '@/data/testimonials';
import { images } from '@/data/images';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Img } from '@/components/common/Img';
import { cn } from '@/lib/cn';

export function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const slide = useRef<HTMLDivElement>(null);
  const dir = useRef(1);
  const [index, setIndex] = useState(0);
  const n = testimonials.length;

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-photo]', { rotateY: -25, x: 80, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
    gsap.to('[data-float]', { y: -10, rotate: '+=6', duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });

  // Animate only on slide change; the first slide is revealed with the section
  const shown = useRef(index);
  useLayoutEffect(() => {
    const el = slide.current;
    if (!el || shown.current === index || prefersReducedMotion()) return;
    shown.current = index;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { rotateY: dir.current * 18, x: dir.current * 60, autoAlpha: 0 }, { rotateY: 0, x: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out' });
      gsap.fromTo(el.querySelectorAll('[data-t]'), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.5, delay: 0.15 });
    });
    return () => ctx.revert();
  }, [index]);

  if (!n) return null;
  const go = (d: number) => {
    dir.current = d;
    setIndex((i) => (i + d + n) % n);
  };
  const t = testimonials[index];

  return (
    <section ref={root} id="testimonials" className="section relative overflow-hidden" aria-labelledby="testimonials-title">
      <div className="container-x">
        <div className="grid items-center gap-12 overflow-hidden rounded-[36px] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-14">
          <div>
            <p className="eyebrow" data-reveal>Testimonials</p>
            <h2 id="testimonials-title" className="h-section mt-5">
              <span className="line-mask"><span>What Our Pet</span></span>
              <span className="line-mask"><span>Parents Say</span></span>
            </h2>

            <div
              className="mt-10"
              role="group"
              aria-roledescription="carousel"
              aria-label="Customer testimonials"
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') go(1);
                if (e.key === 'ArrowLeft') go(-1);
              }}
              style={{ perspective: 1200 }}
            >
              <div ref={slide} aria-live="polite" aria-atomic="true" className="relative min-h-[300px] rounded-3xl bg-cream p-6 sm:min-h-[270px] sm:p-8">
                <Quote className="absolute right-6 top-6 h-10 w-10 text-sage" aria-hidden="true" />
                {t.isSample && (
                  <span data-t className="inline-block rounded-full bg-honey/25 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-forest-deep">
                    Sample review — replace with real feedback
                  </span>
                )}
                {t.verified && t.rating && (
                  <p data-t className="mt-3 flex gap-0.5" aria-label={`Rated ${t.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className={cn('h-5 w-5', i < (t.rating ?? 0) ? 'fill-honey text-honey' : 'text-beige')} aria-hidden="true" />
                    ))}
                  </p>
                )}
                <blockquote data-t className="mt-4 font-display text-lg leading-relaxed text-charcoal sm:text-xl">“{t.quote}”</blockquote>
                <div data-t className="mt-6 flex items-center gap-3">
                  {t.photo ? (
                    <span className="h-12 w-12 overflow-hidden rounded-full"><Img asset={t.photo} width={96} height={96} sizes="48px" /></span>
                  ) : (
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-sage font-display font-semibold text-forest" aria-hidden="true">
                      {t.customer.charAt(0)}
                    </span>
                  )}
                  <span>
                    <span className="block font-display font-semibold text-charcoal">{t.customer}</span>
                    <span className="block text-sm text-muted">Pet parent of a {t.pet}</span>
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="flex gap-1">
                  {testimonials.map((x, i) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => { dir.current = i > index ? 1 : -1; setIndex(i); }}
                      aria-label={`Show testimonial ${i + 1} of ${n}`}
                      aria-current={i === index}
                      className="grid h-11 w-8 cursor-pointer place-items-center"
                    >
                      <span className={cn('block h-2.5 rounded-full transition-all duration-500', i === index ? 'w-7 bg-forest' : 'w-2.5 bg-sage-deep')} />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border-2 border-forest/15 text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream">
                    <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-forest text-cream transition-colors hover:bg-forest-deep">
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="relative" style={{ perspective: 1200 }}>
            <div data-photo className="relative aspect-[4/5] overflow-hidden rounded-[32px]">
              <Img asset={images.testimonials} width={720} height={900} sizes="(min-width: 1024px) 480px, 92vw" />
            </div>
            <div data-float className="absolute -left-4 top-8 rounded-2xl bg-cream px-4 py-3 shadow-[var(--shadow-lift)] sm:-left-8">
              <p className="hand text-2xl leading-tight text-forest">Happy clients,<br />happy pets!</p>
              <Heart className="absolute -right-3 -top-3 h-7 w-7 fill-[#ef8a74] text-[#ef8a74]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
