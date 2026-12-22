import { useRef } from 'react';
import { CalendarCheck, ClipboardList, Clock, MessageCircle } from 'lucide-react';
import { gsap } from '@/animations/gsapConfig';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { images } from '@/data/images';
import { Button } from '@/components/common/Button';
import { sectionHref } from '@/data/navigation';
import { Img } from '@/components/common/Img';
import { PawMark } from '@/components/common/PawMark';
import { Canvas3D } from '@/components/three/Canvas3D';

const steps = [
  { icon: ClipboardList, label: 'Choose a service' },
  { icon: Clock, label: 'Pick a date & time' },
  { icon: CalendarCheck, label: 'We get back to you to confirm' },
];

export function BookingCta() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    const st = () => ({ trigger: r, start: 'top 75%', once: true });
    gsap.fromTo('[data-panel]', { clipPath: 'inset(12% 8% 12% 8% round 48px)', y: 60 }, { clipPath: 'inset(0% 0% 0% 0% round 36px)', y: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: st() });
    revealLines(r, r, 0.25);
    revealUp('[data-reveal]', r, { delay: 0.45, stagger: 0.1 });
    gsap.from('[data-arch]', { yPercent: 40, autoAlpha: 0, duration: 1.4, delay: 0.2, ease: 'expo.out', scrollTrigger: st() });
    gsap.from('[data-arch] img', { scale: 1.35, duration: 1.8, delay: 0.2, ease: 'expo.out', scrollTrigger: st() });
    gsap.from('[data-chip]', { scale: 0, rotate: -20, duration: 0.8, delay: 1, stagger: 0.15, ease: 'back.out(2)', scrollTrigger: st() });
    gsap.to('[data-ring]', { rotate: 360, duration: 50, ease: 'none', repeat: -1 });
    gsap.to('[data-chip]', { y: -8, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2, stagger: 0.6 });
    if (c.desktop) gsap.to('[data-arch]', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  return (
    <section ref={root} className="py-16 md:py-24" aria-labelledby="cta-title">
      <div className="container-x">
        <div data-panel className="relative isolate overflow-hidden rounded-[36px] bg-walnut">
          {/* Texture + glows */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(#fcf7ef_1.2px,transparent_1.2px)] [background-size:20px_20px]" />
          <div aria-hidden="true" className="absolute -left-32 -top-40 -z-10 h-[460px] w-[460px] rounded-full bg-toffee/60 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-40 right-0 -z-10 h-[420px] w-[520px] rounded-full bg-espresso/50 blur-3xl" />
          <Canvas3D scene="cta" className="-z-[5]" />

          <div className="grid items-end md:grid-cols-[1.15fr_0.85fr]">
            <div className="px-6 pb-10 pt-12 sm:px-12 md:pb-16 md:pt-16 lg:px-16">
              <p data-reveal className="eyebrow !bg-cream/10 !text-wheat">Ready when you are</p>
              <h2 id="cta-title" className="mt-5 text-balance font-display font-bold leading-[1.05] text-cream" style={{ fontSize: 'clamp(2.2rem, 3.4vw + 0.9rem, 3.9rem)' }}>
                <span className="line-mask"><span>Book an Appointment</span></span>
                <span className="line-mask"><span className="hand text-[1.2em] font-semibold text-honey">Today!</span></span>
              </h2>
              <p data-reveal className="mt-4 max-w-md text-lg text-wheat/90">Give your pet the care they deserve.</p>

              <ol data-reveal className="mt-8 grid max-w-lg gap-3 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
                {steps.map(({ icon: Icon, label }, i) => (
                  <li key={label} className="flex items-center gap-3 rounded-2xl bg-cream/[0.07] p-3 ring-1 ring-cream/10 sm:flex-col sm:items-start md:flex-row md:items-center lg:flex-col lg:items-start">
                    <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cream/10 text-honey">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      <span className="sr-only">Step {i + 1}: </span>
                    </span>
                    <span className="text-sm leading-snug text-cream/85">{label}</span>
                  </li>
                ))}
              </ol>

              <div data-reveal className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Button href={sectionHref('book')} variant="honey" size="lg" magnetic>Schedule Now</Button>
                <a href={sectionHref('contact')} className="inline-flex items-center gap-2 font-display text-sm font-semibold text-cream underline decoration-cream/30 decoration-2 underline-offset-[6px] transition-colors duration-200 hover:decoration-honey">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Have a question first?
                </a>
              </div>
            </div>

            {/* Arched photo, anchored to the panel's bottom edge */}
            <div className="relative mx-auto w-[78%] max-w-[380px] pt-4 md:mx-0 md:w-full md:max-w-none md:pr-10 md:pt-16 lg:pr-16">
              <div aria-hidden="true" data-ring className="absolute left-1/2 top-0 aspect-square w-[92%] -translate-x-1/2 rounded-full border-2 border-dashed border-honey/40 md:top-10" />
              <div data-arch className="relative aspect-[4/5] overflow-hidden rounded-t-full border-[6px] border-b-0 border-wheat/30">
                <Img asset={images.cta} width={760} height={950} sizes="(min-width: 768px) 420px, 80vw" />
              </div>
              <span data-chip className="absolute left-0 top-[38%] grid h-14 w-14 place-items-center rounded-2xl bg-cream text-walnut shadow-[var(--shadow-lift)] md:-left-4">
                <CalendarCheck className="h-7 w-7" aria-hidden="true" />
              </span>
              <span data-chip className="absolute right-0 top-[18%] grid h-12 w-12 place-items-center rounded-full bg-honey text-espresso shadow-[var(--shadow-lift)] md:right-6 lg:right-12">
                <PawMark className="h-6 w-6" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
