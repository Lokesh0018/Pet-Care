import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { SectionWave } from '@/components/common/SectionWave';
import { ArrowLeft, ArrowRight, Check, Info } from 'lucide-react';
import { services } from '@/data/services';
import { gsap } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { sectionHref } from '@/data/navigation';
import { requestBooking } from '@/lib/bookingIntent';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { Img } from '@/components/common/Img';
import { PawDecor } from '@/components/common/PawMark';
import { cn } from '@/lib/cn';
import { BeforeAfter } from './BeforeAfter';

const pad = (n: number) => String(n).padStart(2, '0');

export function ServicesSection() {
  const root = useRef<HTMLElement>(null);
  const showcase = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const seen = useInView(showcase, '0px', true);
  const reduced = useReducedMotion();
  const first = useRef(true);
  const s = services[index];
  const Icon = s.icon;
  const isStore = s.slug === 'store';

  // Section entrance
  useGsap(root, (c) => {
    if (c.reduced) return;
    revealLines(root.current!, root.current!);
    revealUp('[data-heading] [data-reveal]', root.current!, { delay: 0.2 });
    gsap.from('[data-tabs] > *', { y: 18, autoAlpha: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '[data-tabs]', start: 'top 85%', once: true } });
    gsap.fromTo('[data-stage]', { clipPath: 'inset(12% 12% 12% 12% round 28px)', autoAlpha: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', autoAlpha: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '[data-stage]', start: 'top 80%', once: true } });
    gsap.from('[data-details]', { x: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '[data-stage]', start: 'top 80%', once: true } });
  });

  // Swap animation when the service changes
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduced || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-swap]', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out' });
      gsap.fromTo('[data-stage] img', { scale: 1.08 }, { scale: 1, duration: 1, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, [index, reduced]);

  // Deep links (navbar dropdown, footer, mobile menu): /#service-<slug> opens that tab
  useEffect(() => {
    const select = (hash: string) => {
      const m = hash.match(/#service-([\w-]+)$/);
      const i = m ? services.findIndex((x) => x.slug === m[1]) : -1;
      if (i >= 0) setIndex(i);
    };
    select(window.location.hash);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (a) select(a.getAttribute('href') ?? '');
    };
    const onHash = () => select(window.location.hash);
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  const go = (i: number, focus = false) => {
    const n = (i + services.length) % services.length;
    setIndex(n);
    if (focus) tabs.current[n]?.focus();
  };

  // Roving focus for the tab list (WAI-ARIA tabs pattern)
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const map: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: services.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key], true);
  };

  return (
    <section ref={root} id="services" className="section relative overflow-hidden bg-beige" aria-labelledby="services-title">
      <PawDecor className="right-[8%] top-16 h-10 w-10 text-wheat-deep" rotate={15} />
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow="Our Services"
          title="Complete Pet Care"
          subtitle="See the difference care makes — drag the slider to compare before and after."
        />

        {/* Deep-link targets for each service */}
        <div className="relative">
          {services.map((x) => <span key={x.slug} id={`service-${x.slug}`} className="absolute top-0 scroll-mt-28" aria-hidden="true" />)}
        </div>

        {/* Service tabs */}
        <div className="-mx-5 mt-12 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          <div data-tabs role="tablist" aria-label="Services" className="mx-auto flex w-max gap-2 rounded-full border border-wheat-deep/60 bg-white/70 p-1.5 shadow-[var(--shadow-soft)] backdrop-blur">
            {services.map((x, i) => {
              const TabIcon = x.icon;
              const on = i === index;
              return (
                <button
                  key={x.slug}
                  ref={(el) => { tabs.current[i] = el; }}
                  id={`svc-tab-${x.slug}`}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  aria-controls="svc-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => go(i)}
                  onKeyDown={onTabKey}
                  className={cn(
                    'inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 font-display text-sm font-semibold transition-colors duration-300',
                    on ? 'bg-walnut text-cream shadow-[var(--shadow-soft)]' : 'text-charcoal hover:bg-wheat hover:text-walnut',
                  )}
                >
                  <TabIcon className="h-4 w-4" aria-hidden="true" />
                  {x.title.replace(/^Pet /, '')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Showcase */}
        <div ref={showcase} id="svc-panel" role="tabpanel" aria-labelledby={`svc-tab-${s.slug}`} className="mt-8 grid items-start gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
          <figure data-stage className="relative">
            {s.compare ? (
              <BeforeAfter
                key={s.slug}
                before={s.compare.before}
                after={s.compare.after}
                beforeLabel={s.compare.beforeLabel}
                afterLabel={s.compare.afterLabel}
                label={`${s.title}: before and after comparison`}
                hint={seen}
                className="aspect-[4/3] w-full shadow-[var(--shadow-lift)]"
              />
            ) : (
              <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-media)] shadow-[var(--shadow-lift)]">
                <Img asset={s.image} width={960} height={720} sizes="(min-width: 1024px) 640px, 100vw" />
              </div>
            )}
            {s.compare?.isSample && (
              <figcaption className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                AI-generated examples of this service.
              </figcaption>
            )}
          </figure>

          <div data-details className="relative flex flex-col rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)] sm:p-9">
            <div data-swap className="flex items-center justify-between">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-wheat text-walnut">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <span className="font-display text-sm font-semibold tracking-widest text-muted" aria-hidden="true">
                <span className="text-walnut">{pad(index + 1)}</span> / {pad(services.length)}
              </span>
            </div>
            <h3 data-swap className="mt-6 text-[1.75rem] font-bold leading-tight sm:text-3xl">{s.title}</h3>
            <p data-swap className="mt-3 text-pretty text-muted">{s.description}</p>

            <div data-swap className="mt-6">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-walnut">What's included</p>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {s.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-[0.95rem] text-charcoal">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-wheat text-walnut">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div data-swap className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
              {isStore ? (
                <Button href={sectionHref('shop')}>Browse products</Button>
              ) : (
                <Button href={sectionHref('book')} onClick={() => requestBooking({ service: s.slug })}>
                  Book {s.title.replace(/^Pet /, '').toLowerCase()}
                </Button>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => go(index - 1)} aria-label="Previous service" className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-wheat-deep text-walnut transition-colors hover:bg-wheat">
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label="Next service" className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-walnut text-cream transition-colors hover:bg-espresso">
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <SectionWave flip className="text-cream" />
    </section>
  );
}
