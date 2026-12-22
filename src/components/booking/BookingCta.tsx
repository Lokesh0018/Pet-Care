import { useRef } from 'react';
import { CalendarDays } from 'lucide-react';
import { gsap } from '@/animations/gsapConfig';
import { revealUp } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { images } from '@/data/images';
import { Button } from '@/components/common/Button';
import { sectionHref } from '@/data/navigation';
import { Img } from '@/components/common/Img';
import { PawDecor } from '@/components/common/PawMark';
import { Canvas3D } from '@/components/three/Canvas3D';

export function BookingCta() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    gsap.from('[data-panel]', { y: 80, rotateX: 14, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 80%', once: true } });
    revealUp('[data-reveal]', r, { delay: 0.3, stagger: 0.1 });
    gsap.fromTo('[data-cat]', { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
    gsap.to('[data-shape]', { rotate: 360, duration: 60, ease: 'none', repeat: -1 });
    gsap.to('[data-shape2]', { rotate: -360, duration: 80, ease: 'none', repeat: -1 });
  });

  return (
    <section ref={root} className="py-16 md:py-24" aria-labelledby="cta-title" style={{ perspective: 1600 }}>
      <div className="container-x">
        <div data-panel className="relative isolate overflow-hidden rounded-[36px] bg-forest-deep px-6 py-14 sm:px-12 md:py-16 lg:px-16">
          <div aria-hidden="true" data-shape className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-[42%_58%_46%_54%/50%_40%_60%_50%] bg-forest" />
          <div aria-hidden="true" data-shape2 className="absolute -bottom-32 right-1/4 -z-10 h-96 w-96 rounded-[56%_44%_60%_40%/44%_56%_44%_56%] bg-forest/70" />
          <Canvas3D scene="cta" className="-z-[5]" />
          <PawDecor className="bottom-8 left-[42%] h-10 w-10 text-white/10" rotate={20} />

          <div className="grid items-center gap-10 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span data-reveal className="grid h-16 w-16 place-items-center rounded-2xl bg-sage text-forest">
                <CalendarDays className="h-8 w-8" aria-hidden="true" />
              </span>
              <h2 id="cta-title" data-reveal className="mt-6 text-balance text-cream" style={{ fontSize: 'clamp(2rem, 3.2vw + 0.8rem, 3.4rem)', fontWeight: 700 }}>
                Book an Appointment Today!
              </h2>
              <p data-reveal className="mt-4 max-w-md text-lg text-sage">Give your pet the care they deserve.</p>
              <div data-reveal className="mt-8">
                <Button href={sectionHref('book')} variant="light" size="lg" magnetic>Schedule Now</Button>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[340px]">
              <div data-cat className="aspect-square">
                <div className="h-full w-full" style={{ clipPath: 'url(#blob-cta)' }}>
                  <Img asset={images.cta} width={680} height={680} sizes="340px" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
