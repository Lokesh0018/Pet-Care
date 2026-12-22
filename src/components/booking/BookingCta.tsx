import { useRef, type CSSProperties } from 'react';
import { CalendarCheck, ClipboardList, Clock, MessageCircle } from 'lucide-react';
import { gsap } from '@/animations/gsapConfig';
import { revealLines, revealUp, replay, scrollFromTo } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Button } from '@/components/common/Button';
import { sectionHref } from '@/data/navigation';
import { BathScene } from './BathScene';

const steps = [
  { icon: ClipboardList, label: 'Choose a service' },
  { icon: Clock, label: 'Pick a date & time' },
  { icon: CalendarCheck, label: 'We get back to you to confirm' },
];

// Soap-bubble rings drifting in the panel: left, top, size (px), delay (s), duration (s)
const RINGS: [string, string, number, number, number][] = [
  ['5%', '12%', 18, 0, 7], ['46%', '6%', 26, 1.2, 8], ['36%', '78%', 14, 2, 6], ['90%', '8%', 22, 0.6, 7.5], ['64%', '3%', 12, 3, 6.5], ['54%', '44%', 10, 1.8, 5.5],
];

export function BookingCta() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    gsap.fromTo(
      '[data-panel]',
      { clipPath: 'inset(10% 6% 10% 6% round 56px)', y: 60 },
      { clipPath: 'inset(0% 0% 0% 0% round 40px)', y: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: replay(r, 'top 78%') },
    );
    revealLines(r, r, 0.25);
    revealUp('[data-reveal]', r, { delay: 0.35, stagger: 0.1 });
    scrollFromTo('[data-squiggle]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, delay: 0.9, ease: 'power2.inOut' }, replay(r, 'top 70%'));
  });

  return (
    <section ref={root} className="py-16 md:py-24" aria-labelledby="cta-title">
      <div className="container-x">
        <div
          data-panel
          data-cta-panel
          className="relative isolate overflow-hidden rounded-[40px] bg-[linear-gradient(135deg,#f0c375_0%,#e0a54f_48%,#cf8d3f_100%)] shadow-[var(--shadow-lift)]"
        >
          <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.08] [background-image:radial-gradient(#2b1d12_1.1px,transparent_1.1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
          <div aria-hidden="true" className="absolute -left-28 -top-36 -z-10 h-[420px] w-[420px] rounded-full bg-cream/40 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-32 -right-20 -z-10 h-[380px] w-[480px] rounded-full bg-walnut/25 blur-3xl" />
          {RINGS.map(([left, top, size, d, t]) => (
            <span
              key={left + top}
              aria-hidden="true"
              className="cta-float pointer-events-none absolute -z-10 rounded-full border-2 border-cream/60 bg-cream/10"
              style={{ left, top, width: size, height: size, '--fd': `${d}s`, '--ft': `${t}s` } as CSSProperties}
            />
          ))}

          <div className="grid items-end lg:grid-cols-[1.05fr_0.95fr]">
            <div className="px-6 pb-6 pt-12 sm:px-12 sm:pt-14 lg:pb-16 lg:pl-16 lg:pr-6 lg:pt-16">
              <p data-reveal className="eyebrow !bg-espresso/10 !text-espresso">Ready when you are</p>
              <h2 id="cta-title" className="mt-5 text-balance font-display font-bold leading-[1.05] text-espresso" style={{ fontSize: 'clamp(2.2rem, 3.4vw + 0.9rem, 3.9rem)' }}>
                <span className="line-mask"><span>Book an Appointment</span></span>
                <span className="line-mask">
                  <span>
                    <span className="hand relative inline-block pb-2 text-[1.25em] font-semibold text-walnut">
                      Today!
                      <svg aria-hidden="true" viewBox="0 0 240 16" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3 w-full">
                        <path data-squiggle d="M4 10 C 40 2 80 2 120 8 S 190 14 236 6" pathLength={1} strokeDasharray="1" stroke="#fcf7ef" strokeWidth="5" strokeLinecap="round" fill="none" />
                      </svg>
                    </span>
                  </span>
                </span>
              </h2>
              <p data-reveal className="mt-4 max-w-md text-lg text-espresso/80">Give your pet the care they deserve.</p>

              <ol data-reveal className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                {steps.map(({ icon: Icon, label }, i) => (
                  <li key={label} className="flex flex-1 items-center gap-3 rounded-2xl bg-cream/50 px-3.5 py-3 ring-1 ring-espresso/10">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-walnut text-honey">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium leading-snug text-espresso/85">
                      <span className="block text-[0.66rem] font-bold uppercase tracking-[0.14em] text-walnut/75">Step {i + 1}</span>
                      {label}
                    </span>
                  </li>
                ))}
              </ol>

              <div data-reveal className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <span data-cta className="inline-flex">
                  <Button href={sectionHref('book')} variant="primary" size="lg" magnetic>Schedule Now</Button>
                </span>
                <a href={sectionHref('contact')} className="inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold text-espresso underline decoration-espresso/30 decoration-2 underline-offset-[6px] transition-colors duration-200 hover:decoration-walnut">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Have a question first?
                </a>
              </div>
            </div>

            <BathScene className="mx-auto w-full max-w-[560px] px-3 sm:px-8 lg:mx-0 lg:max-w-none lg:px-0 lg:pr-6 lg:pt-12 xl:pr-8" />
          </div>
        </div>
      </div>
    </section>
  );
}
