import { useRef } from 'react';
import { Heart } from 'lucide-react';
import { gsap } from '@/animations/gsapConfig';
import { maskReveal, parallax, revealLines, revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { images } from '@/data/images';
import { Button } from '@/components/common/Button';
import { Img } from '@/components/common/Img';
import { PawDecor } from '@/components/common/PawMark';
import { Stats } from './Stats';

export function AboutSection({ showCta = true }: { showCta?: boolean }) {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.25 });
    maskReveal(r.querySelector('[data-mask]')!, r, { from: 'inset(0% 100% 0% 0% round 28px)' });
    gsap.from('[data-underline]', { strokeDashoffset: 260, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
    gsap.to('[data-float]', { y: -16, rotate: '+=10', duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.5 });
    parallax('[data-photo]', r, 50);
  });

  return (
    <section ref={root} id="about" className="section relative overflow-hidden" aria-labelledby="about-title">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-2 lg:order-1">
          <p className="eyebrow" data-reveal>About PawCare</p>
          <h2 id="about-title" className="h-section mt-5">
            <span className="line-mask"><span>Because They</span></span>
            <span className="line-mask">
              <span>
                Are{' '}
                <span className="hand relative inline-block text-[1.25em] font-semibold text-forest">
                  Family
                  <svg aria-hidden="true" viewBox="0 0 220 24" className="absolute -bottom-2 left-0 h-4 w-full text-sage-deep" fill="none">
                    <path data-underline d="M4 16 C 60 4, 140 4, 216 14" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="260" />
                  </svg>
                </span>
                <Heart className="ml-2 inline h-8 w-8 -translate-y-1 text-forest" aria-hidden="true" />
              </span>
            </span>
          </h2>
          <p className="lead mt-6 max-w-lg text-pretty" data-reveal>
            We're passionate about pets and dedicated to their well-being. Our team ensures personalized care, love, and the best
            services for your furry friends.
          </p>
          {showCta && (
            <div className="mt-8" data-reveal>
              <Button to="/about" variant="primary">Learn More</Button>
            </div>
          )}
          <Stats className="mt-12" />
        </div>

        <div className="relative order-1 lg:order-2">
          <div data-photo className="relative mx-auto aspect-[5/4] w-full max-w-[600px]">
            <div data-mask className="h-full w-full">
              <div className="h-full w-full" style={{ clipPath: 'url(#blob-about)' }}>
                <Img asset={images.about} width={1000} height={800} sizes="(min-width: 1024px) 600px, 92vw" />
              </div>
            </div>
            <span data-float aria-hidden="true" className="absolute -right-2 -top-4 grid h-16 w-16 place-items-center rounded-full bg-white shadow-[var(--shadow-soft)]">
              <Heart className="h-8 w-8 fill-[#ef8a74] text-[#ef8a74]" />
            </span>
            <PawDecor className="-bottom-6 left-6 h-12 w-12 text-sage-deep" rotate={-20} />
            <span data-float aria-hidden="true" className="absolute -left-4 top-1/3">
              <Heart className="h-9 w-9 text-forest" strokeWidth={1.6} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
