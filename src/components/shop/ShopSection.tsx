import { useRef } from 'react';
import { SectionWave } from '@/components/common/SectionWave';
import { MessageCircleQuestion, MousePointerClick, PackageSearch, Send } from 'lucide-react';
import { products } from '@/data/products';
import { gsap } from '@/animations/gsapConfig';
import { revealLines, revealUp, replay, scrollFromTo } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { sectionHref } from '@/data/navigation';
import { PawDecor } from '@/components/common/PawMark';
import { ProductGrid } from './ProductGrid';

const steps = [
  { icon: MousePointerClick, label: 'Tap Enquire on a product' },
  { icon: Send, label: 'Send us a quick note' },
  { icon: MessageCircleQuestion, label: 'We reply with price & availability' },
];

export function ShopSection() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-step]', { x: 30, autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', scrollTrigger: replay('[data-steps]', 'top 85%') });
    scrollFromTo('[data-squiggle]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, delay: 0.6, ease: 'power2.inOut' }, replay(r, 'top 70%'));
  });
  if (!products.length) return null;

  return (
    <section ref={root} id="shop" className="cv section relative overflow-hidden bg-beige" aria-labelledby="shop-title">
      <PawDecor className="pointer-events-none absolute -left-6 top-16 hidden h-24 w-24 xl:block text-wheat-deep/60" rotate={-18} />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full glow text-wheat/70" />

      <div className="container-x relative">
        <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-xl">
            <p className="eyebrow" data-reveal>Pet Shop</p>
            <h2 id="shop-title" className="h-section mt-5">
              <span className="line-mask"><span>Treats, Toys</span></span>
              <span className="line-mask">
                <span>
                  &amp;{' '}
                  <span className="relative inline-block">
                    <span className="hand text-[1.25em] font-semibold text-walnut">More.</span>
                    <svg aria-hidden="true" viewBox="0 0 120 14" className="absolute -bottom-1 left-0 h-3 w-full text-honey" preserveAspectRatio="none">
                      <path data-squiggle d="M2 9 Q 15 2 30 8 T 60 8 T 90 8 T 118 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
                    </svg>
                  </span>
                </span>
              </span>
            </h2>
            <p className="lead mt-5 text-pretty" data-reveal>Premium products for your furry friends — ask us about anything you see here.</p>
          </div>

          {/* How ordering works (no online checkout yet) */}
          <div data-steps className="rounded-[1.75rem] border border-dashed border-wheat-deep bg-cream/70 p-4 sm:p-6">
            <p className="flex items-center justify-center gap-2 font-display text-sm font-semibold text-charcoal sm:justify-start">
              <PackageSearch className="h-4 w-4 text-walnut" aria-hidden="true" />
              Online checkout isn't available yet
            </p>
            <ol className="relative mt-4 grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-1 xl:grid-cols-3">
              {/* phones: a dashed line joining the three steps */}
              <span aria-hidden="true" className="absolute inset-x-[16%] top-5 border-t-2 border-dashed border-wheat-deep sm:hidden" />
              {steps.map(({ icon: Icon, label }, i) => (
                <li key={label} data-step className="relative flex flex-col items-center gap-2 text-center sm:items-start sm:gap-3 sm:text-left lg:flex-row lg:items-center xl:flex-col xl:items-start">
                  <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-walnut shadow-sm">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-honey text-[0.65rem] font-bold text-espresso">{i + 1}</span>
                  </span>
                  <span className="text-xs leading-snug text-muted sm:text-sm">{label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-9 sm:mt-12 lg:mt-14">
          <ProductGrid items={products} scrollOnMobile />
        </div>

        <p className="mt-6 flex flex-wrap items-center gap-x-2 text-sm text-muted sm:mt-8 lg:mt-12" data-reveal>
          Looking for something you don't see here?
          <a href={sectionHref('contact')} className="inline-flex min-h-11 items-center gap-1 font-semibold sm:min-h-0 text-walnut underline decoration-honey decoration-2 underline-offset-4 transition-colors hover:text-espresso">
            Ask us about it
          </a>
        </p>
      </div>
      <SectionWave className="text-cream" />
    </section>
  );
}
