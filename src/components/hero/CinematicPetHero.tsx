import { useRef } from 'react';
import { ArrowRight, CalendarDays, Sparkles } from 'lucide-react';
import { gsap } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { cinematicHero as c } from '@/data/cinematicHero';
import { sectionHref } from '@/data/navigation';
import { Button } from '@/components/common/Button';
import { PawMark } from '@/components/common/PawMark';
import { HeroVideo } from './HeroVideo';

/**
 * Full-bleed video hero shown above the main hero. Content lives in src/data/cinematicHero.ts.
 * Landscape: copy on the left over a soft espresso gradient, the dog on the right.
 * Portrait: the 4:5 crop with the copy anchored to the bottom, below the dog's face.
 */
export function CinematicPetHero() {
  const root = useRef<HTMLElement>(null);
  const lines = c.heading;
  const last = lines[lines.length - 1];
  const cut = last.lastIndexOf(' ');
  const [lastLead, accent] = cut > 0 ? [last.slice(0, cut + 1), last.slice(cut + 1)] : ['', last];

  useGsap(root, (m) => {
    if (m.reduced) return;
    const r = root.current!;
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('[data-ch="media"]', { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'power2.out' })
      .from('[data-ch="eyebrow"]', { y: 16, autoAlpha: 0, duration: 0.5 }, 0.45)
      .from('[data-ch="line"] > span', { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.6)
      .from('[data-ch="copy"]', { y: 24, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, 1.0)
      .from('[data-ch="primary"]', { x: -28, autoAlpha: 0, duration: 0.6, ease: 'power3.out' }, 1.2)
      .from('[data-ch="secondary"]', { x: -18, autoAlpha: 0, duration: 0.6, ease: 'power3.out' }, 1.35)
      .from('[data-ch="trust"]', { autoAlpha: 0, y: 10, duration: 0.6 }, 1.5)
      .from('[data-ch="decor"]', { autoAlpha: 0, scale: 0.6, duration: 0.9, stagger: 0.15, ease: 'power2.out' }, 1.4);

    if (m.desktop) {
      gsap.to('[data-ch="decor"]', { y: -10, rotate: '+=6', duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.8, delay: 2.2 });
    }

    // Leaving the hero: video drifts slower than the page, copy lifts and fades, light dims.
    // Scrubbed only (no pinning), so scrolling stays native.
    const st = { trigger: r, start: 'top top', end: 'bottom top', scrub: 0.5 };
    gsap.to('[data-ch="parallax"]', { yPercent: 18, scale: 1.06, ease: 'none', scrollTrigger: st });
    gsap.to('[data-ch="content"]', { yPercent: -18, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: '70% top' } });
    gsap.to('[data-ch="dim"]', { autoAlpha: 1, ease: 'none', scrollTrigger: st });
  });

  return (
    <section
      ref={root}
      id="top"
      className="relative isolate flex h-[100svh] overflow-hidden bg-espresso"
      aria-labelledby="cinematic-title"
    >
      {/* Media */}
      <div data-ch="media" className="absolute inset-0 -z-10">
        <div data-ch="parallax" className="absolute inset-0 will-change-transform">
          <HeroVideo className="[@media(max-aspect-ratio:1/1)]:-top-[12%]" />
        </div>
        {/* Contrast: left wash on landscape, bottom wash on portrait, light vignette under the nav */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(43_29_18/0.86)_0%,rgb(43_29_18/0.62)_30%,rgb(43_29_18/0.18)_54%,transparent_68%)] lg:block" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgb(43_29_18/0.94)_0%,rgb(43_29_18/0.72)_32%,rgb(43_29_18/0.1)_62%,transparent_72%)] lg:bg-[linear-gradient(0deg,rgb(43_29_18/0.35)_0%,transparent_30%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgb(43_29_18/0.55),transparent)]" />
        <div data-ch="dim" aria-hidden="true" className="pointer-events-none invisible absolute inset-0 bg-espresso/45 opacity-0" />
      </div>

      {/* Soft decorative paws, landscape only */}
      <div data-ch="decor" aria-hidden="true" className="pointer-events-none absolute left-[44%] top-[22%] hidden lg:block">
        <PawMark className="h-9 w-9 rotate-[18deg] text-cream/20" />
      </div>
      <div data-ch="decor" aria-hidden="true" className="pointer-events-none absolute bottom-[22%] left-[5%] hidden lg:block">
        <PawMark className="h-12 w-12 -rotate-[16deg] text-wheat/25" />
      </div>

      {/* Copy */}
      <div className="container-x relative flex w-full items-end pb-16 pt-24 sm:pb-20 lg:items-center lg:pb-10 lg:pt-28">
        <div data-ch="content" className="max-w-[560px] lg:max-w-[min(560px,46vw)]">
          <p data-ch="eyebrow" className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-cream/25 bg-white/10 px-3.5 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur-md sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.18em]">
            <PawMark className="h-3.5 w-3.5 text-wheat" /> {c.eyebrow}
          </p>
          <h1 id="cinematic-title" className="mt-4 font-display sm:mt-5 [@media(max-height:700px)]:mt-3 font-bold leading-[1.04] tracking-tight text-cream [text-shadow:0_2px_24px_rgb(43_29_18/0.35)]" style={{ fontSize: 'clamp(2.1rem, min(3.8vw + 1rem, 7.2vh + 0.4rem), 5rem)' }}>
            {lines.map((l, i) => (
              <span key={l} data-ch="line" className="block overflow-hidden pb-[0.08em]">
                <span className="block">
                  {i < lines.length - 1 ? l : (
                    <>
                      {lastLead}
                      <span className="hand relative inline-block text-[1.12em] font-semibold text-wheat">
                        {accent}
                        <svg aria-hidden="true" viewBox="0 0 220 24" className="absolute -bottom-1 left-0 h-3 w-full text-honey/80" fill="none">
                          <path d="M4 16 C 60 4, 140 4, 216 14" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                        </svg>
                      </span>
                    </>
                  )}
                </span>
              </span>
            ))}
          </h1>
          <p data-ch="copy" className="mt-4 max-w-md text-pretty text-[0.95rem] leading-relaxed sm:mt-5 text-cream/85 sm:text-lg [@media(max-height:700px)]:mt-3 [@media(max-height:700px)]:text-base">{c.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 whitespace-nowrap sm:mt-7 sm:gap-4 [@media(max-height:700px)]:mt-5 [&_a]:max-sm:h-12 [&_a]:max-sm:px-5 [&_a]:max-sm:text-[0.95rem]">
            <div data-ch="primary">
              <Button href={sectionHref(c.primaryCta.section)} variant="wheat" size="lg" magnetic icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                {c.primaryCta.label}
              </Button>
            </div>
            <div data-ch="secondary">
              <Button href={sectionHref(c.secondaryCta.section)} variant="glass" size="lg" icon={null} leadingIcon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}>
                {c.secondaryCta.label}
              </Button>
            </div>
          </div>
          {c.trust && (
            <p data-ch="trust" className="mt-7 hidden items-center gap-3 text-sm font-medium text-wheat sm:flex [@media(max-height:760px)]:hidden">
              <Sparkles className="h-4 w-4 shrink-0 text-honey" aria-hidden="true" />
              {c.trust}
            </p>
          )}
        </div>
      </div>

      {/* Cream wave hands off to the main hero below */}
      <svg aria-hidden="true" className="absolute inset-x-0 -bottom-px h-10 w-full text-cream md:h-14" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path fill="currentColor" d="M0,70 C260,120 460,30 760,62 C1060,94 1240,40 1440,58 L1440,120 L0,120 Z" />
      </svg>
    </section>
  );
}
