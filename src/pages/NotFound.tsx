import { useEffect, useRef } from 'react';
import { useSeo } from '@/hooks/useSeo';
import { useGsap } from '@/hooks/useGsap';
import { gsap } from '@/animations/gsapConfig';
import { sectionHref } from '@/data/navigation';
import { Button } from '@/components/common/Button';
import { PawMark } from '@/components/common/PawMark';
import { BrandMark } from '@/components/common/BrandMark';

/** Footsteps wandering in from the corner and stopping short: "the trail went cold" */
const TRAIL = [
  { x: 4, y: 88, r: 62 }, { x: 10, y: 80, r: 48 }, { x: 13, y: 70, r: 64 }, { x: 19, y: 63, r: 44 },
  { x: 22, y: 52, r: 58 }, { x: 28, y: 46, r: 36 }, { x: 30, y: 36, r: 52 }, { x: 36, y: 31, r: 30 },
];
const SUGGESTIONS = [
  { label: 'Services', id: 'services' },
  { label: 'Gallery', id: 'gallery' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'Contact', id: 'contact' },
];

export default function NotFound() {
  useSeo({ title: 'Page not found' });
  const root = useRef<HTMLElement>(null);

  // Keep this page out of search indexes
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useGsap(root, (c) => {
    if (c.reduced) return;
    const tl = gsap.timeline({ delay: 0.3 });
    tl.from('[data-digit]', { yPercent: 120, rotateX: -70, autoAlpha: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out' })
      .from('[data-badge]', { scale: 0, rotate: -180, duration: 1, ease: 'back.out(1.8)' }, 0.25)
      .from('[data-copy]', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.8 }, 0.6);
    gsap.to('[data-badge]', { y: -14, rotate: 10, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.3 });

    // Paw prints appear one by one, linger, then fade from the start: the scent goes cold
    gsap.set('[data-step]', { autoAlpha: 0, scale: 0.4 });
    gsap.timeline({ repeat: -1, repeatDelay: 0.8, delay: 0.8 })
      .to('[data-step]', { autoAlpha: 1, scale: 1, stagger: 0.28, duration: 0.35, ease: 'back.out(2.5)' })
      .to('[data-step]', { autoAlpha: 0, scale: 0.8, stagger: 0.18, duration: 0.6, ease: 'power1.in' }, '+=0.9');

    // Gentle pointer parallax on the big digits (fine pointers only)
    if (c.finePointer) {
      const x = gsap.quickTo('[data-digits]', 'rotateY', { duration: 0.8, ease: 'power3.out' });
      const y = gsap.quickTo('[data-digits]', 'rotateX', { duration: 0.8, ease: 'power3.out' });
      const on = (e: PointerEvent) => { x((e.clientX / innerWidth - 0.5) * 18); y((e.clientY / innerHeight - 0.5) * -14); };
      window.addEventListener('pointermove', on);
      return () => window.removeEventListener('pointermove', on);
    }
  }, [], { when: 'eager' });

  return (
    <section ref={root} className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden bg-cream px-5 pb-16 pt-32 text-center" aria-labelledby="nf-title">
      <div aria-hidden="true" className="absolute -right-32 -top-32 -z-10 h-[480px] w-[480px] rounded-[44%_56%_50%_50%/50%_42%_58%_50%] bg-wheat/70" />
      <div aria-hidden="true" className="absolute -bottom-40 -left-24 -z-10 h-[420px] w-[420px] rounded-[56%_44%_60%_40%/44%_56%_44%_56%] bg-beige" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
        {TRAIL.map((s, i) => (
          <span key={i} data-step className="absolute h-7 w-7 text-wheat-deep/70 sm:h-9 sm:w-9" style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg` }}>
            <PawMark className="h-full w-full" />
          </span>
        ))}
      </div>

      <div className="relative max-w-2xl">
        <p className="eyebrow" data-copy>Error 404</p>
        <div data-digits className="mt-6 flex items-center justify-center gap-2 sm:gap-4" style={{ perspective: 900, transformStyle: 'preserve-3d' }} aria-hidden="true">
          <span data-digit className="font-display font-bold leading-none text-espresso" style={{ fontSize: 'clamp(6.5rem, 18vw, 13rem)' }}>4</span>
          <span data-badge className="grid shrink-0 place-items-center rounded-full bg-walnut text-cream shadow-[0_24px_50px_-20px_rgb(43_29_18/0.7)]" style={{ width: 'clamp(5.5rem, 15vw, 10.5rem)', height: 'clamp(5.5rem, 15vw, 10.5rem)' }}>
            <BrandMark className="h-[58%] w-[58%] text-cream" />
          </span>
          <span data-digit className="font-display font-bold leading-none text-espresso" style={{ fontSize: 'clamp(6.5rem, 18vw, 13rem)' }}>4</span>
        </div>
        <h1 id="nf-title" className="h-section mt-8 text-balance" data-copy>This trail went cold</h1>
        <p className="lead mx-auto mt-4 max-w-md" data-copy>We couldn't sniff out that page. It may have moved, or the link might be mistyped.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3" data-copy>
          <Button href={sectionHref('top')} magnetic>Back to home</Button>
          <Button href={sectionHref('book')} variant="outline">Book an appointment</Button>
        </div>
        <nav aria-label="Popular sections" className="mt-10" data-copy>
          <p className="text-sm font-medium text-muted">Or jump straight to</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s.id}>
                <a href={sectionHref(s.id)} className="inline-flex h-11 items-center rounded-full bg-white px-5 font-display text-sm font-semibold text-charcoal shadow-[var(--shadow-soft)] transition-colors duration-200 hover:bg-wheat hover:text-walnut">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
