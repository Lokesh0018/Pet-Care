import { useRef } from 'react';
import { CalendarHeart, Heart } from 'lucide-react';
import { aboutNote, approach } from '@/data/about';
import { gsap } from '@/animations/gsapConfig';
import { parallax, revealLines, revealUp, replay, whileVisible } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { images } from '@/data/images';
import { sectionHref } from '@/data/navigation';
import { Button } from '@/components/common/Button';
import { Img } from '@/components/common/Img';
import { BrandMark } from '@/components/common/BrandMark';
import { PawDecor } from '@/components/common/PawMark';
import { Stats } from './Stats';

const pad = (n: number) => String(n).padStart(2, '0');

export function AboutSection() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    const st = (trigger: string, start = 'top 78%') => replay(r.querySelector(trigger), start);

    // Copy
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-underline]', { strokeDashoffset: 260, duration: 1.4, ease: 'power2.inOut', scrollTrigger: st('#about-title') });

    // Photo collage
    const tl = gsap.timeline({ scrollTrigger: st('[data-stage]', 'top 75%') });
    tl.from('[data-backdrop]', { scale: 0.85, rotate: 6, autoAlpha: 0, duration: 1.1, ease: 'expo.out' })
      .fromTo('[data-main]', { clipPath: 'inset(100% 0% 0% 0% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 40px)', duration: 1.3, ease: 'expo.inOut' }, 0.1)
      .from('[data-main] img', { scale: 1.3, duration: 1.8, ease: 'expo.out' }, 0.3)
      .from('[data-second]', { yPercent: 25, rotate: 8, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.4)' }, 0.65)
      .from('[data-note]', { yPercent: 45, rotate: -14, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.8)' }, 0.95)
      .from('[data-chip]', { scale: 0, duration: 0.7, ease: 'back.out(2.4)' }, 1.05);

    // Pillars: divider draws, then content slides in
    gsap.utils.toArray<HTMLElement>('[data-pillar]').forEach((el, i) => {
      gsap.timeline({ scrollTrigger: replay(el, 'top 88%') })
        .from(el.querySelector('[data-rule]'), { scaleX: 0, duration: 0.9, ease: 'expo.out' }, i * 0.08)
        .from(el.querySelectorAll('[data-pi]'), { x: -24, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' }, i * 0.08 + 0.1);
    });

    // Ambient
    whileVisible(r, gsap.to('[data-chip]', { y: -10, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    if (c.desktop) {
      parallax('[data-backdrop]', r, 30);
      parallax('[data-second]', r, -50);
      parallax('[data-note]', r, -25);
    }
  });

  return (
    <section ref={root} id="about" className="cv section relative overflow-hidden bg-cream" aria-labelledby="about-title">
      {/* Soft ambient wash */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-[520px] w-[520px] rounded-full glow text-wheat/50" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full glow text-beige [mask-image:linear-gradient(to_top,transparent,black_45%)]" />

      <div className="container-x relative grid items-center gap-16 lg:grid-cols-[1fr_1.02fr] lg:gap-20">
        {/* Photo collage */}
        <div className="relative order-2 lg:order-1">
          <div data-stage className="relative mx-auto aspect-[1/1.06] w-full max-w-[560px]">
            <div data-backdrop aria-hidden="true" className="absolute left-[10%] top-[7%] h-[88%] w-[84%] -rotate-3 rounded-[3rem] bg-wheat" />
            <svg data-backdrop aria-hidden="true" className="absolute right-[1%] top-[1%] h-24 w-24 text-toffee/45" viewBox="0 0 96 96">
              <defs>
                <pattern id="about-dots" width="12" height="12" patternUnits="userSpaceOnUse">
                  <circle cx="3" cy="3" r="2.2" fill="currentColor" />
                </pattern>
              </defs>
              <rect width="96" height="96" fill="url(#about-dots)" />
            </svg>

            <div data-main className="absolute left-0 top-0 h-[80%] w-[74%] overflow-hidden rounded-[2.5rem] shadow-[var(--shadow-lift)]">
              <Img asset={images.about} width={820} height={880} sizes="(min-width: 1024px) 420px, 74vw" className="h-full w-full object-cover" />
            </div>

            <div data-second className="absolute bottom-0 right-0 h-[50%] w-[52%] overflow-hidden rounded-[2rem] border-[6px] border-cream shadow-[var(--shadow-lift)]">
              <Img asset={images.aboutCare} width={600} height={580} sizes="(min-width: 1024px) 300px, 52vw" className="h-full w-full object-cover" />
            </div>

            <figure data-note className="absolute bottom-[9%] left-[3%] max-w-[46%] -rotate-3 rounded-2xl bg-white px-4 py-3 shadow-[var(--shadow-lift)] sm:px-5 sm:py-4">
              <BrandMark className="mb-1.5 h-6 w-6 text-honey" />
              <blockquote className="hand text-lg leading-snug text-walnut sm:text-2xl">{aboutNote}</blockquote>
            </figure>

            <span data-chip aria-hidden="true" className="absolute right-[8%] top-[10%] grid h-16 w-16 place-items-center rounded-full bg-white shadow-[var(--shadow-soft)]">
              <Heart className="h-7 w-7 fill-[#ef8a74] text-[#ef8a74]" />
            </span>
            <PawDecor className="-bottom-8 left-[44%] h-10 w-10 text-wheat-deep" rotate={-18} />
          </div>
        </div>

        {/* Copy */}
        <div className="relative order-1 lg:order-2">
          <p className="eyebrow" data-reveal>About PawCare</p>
          <h2 id="about-title" className="h-section mt-5">
            <span className="line-mask"><span>Because They</span></span>
            <span className="line-mask">
              <span>
                Are{' '}
                <span className="hand relative inline-block text-[1.25em] font-semibold text-walnut">
                  Family.
                  <svg aria-hidden="true" viewBox="0 0 220 24" className="absolute -bottom-2 left-0 h-4 w-full text-honey" fill="none">
                    <path data-underline d="M4 16 C 60 4, 140 4, 216 14" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="260" />
                  </svg>
                </span>
              </span>
            </span>
          </h2>
          <p className="lead mt-6 max-w-xl text-pretty" data-reveal>
            We're passionate about pets and dedicated to their well-being. Our team ensures personalized care, love, and the best
            services for your furry friends.
          </p>

          <h3 className="sr-only">How we care</h3>
          <ol className="mt-9 max-w-xl">
            {approach.map((a, i) => (
              <li key={a.title} data-pillar className="relative flex items-start gap-5 py-5">
                <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-wheat-deep" />
                <span data-pi className="hidden w-7 pt-3 font-display sm:block text-sm font-semibold text-toffee" aria-hidden="true">{pad(i + 1)}</span>
                <span data-pi className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-wheat text-walnut">
                  <a.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span data-pi className="min-w-0">
                  <span className="block font-display text-lg font-semibold text-charcoal">{a.title}</span>
                  <span className="mt-1 block text-pretty text-muted">{a.text}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap items-center gap-3" data-reveal>
            <Button href={sectionHref('book')} leadingIcon={<CalendarHeart className="h-4 w-4" aria-hidden="true" />}>
              Book a visit
            </Button>
            <Button href={sectionHref('services')} variant="outline">
              Explore services
            </Button>
          </div>

          <Stats className="mt-10" />
        </div>
      </div>
    </section>
  );
}
