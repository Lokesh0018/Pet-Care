import { useRef, type ReactNode } from 'react';
import { gsap } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { PawDecor } from './PawMark';

export function PageHero({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string[]; subtitle?: string; children?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const tl = gsap.timeline({ delay: 0.25 });
    tl.from('[data-e]', { y: 20, autoAlpha: 0, duration: 0.7 })
      .from('.line-mask > span', { yPercent: 115, duration: 1.1, stagger: 0.1, ease: 'expo.out' }, '-=0.4')
      .from('[data-s]', { y: 20, autoAlpha: 0, duration: 0.8 }, '-=0.7');
    gsap.to('[data-blob]', { rotate: 30, scale: 1.08, duration: 12, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  return (
    <section ref={root} className="relative isolate overflow-hidden bg-beige pb-16 pt-36 md:pb-20 md:pt-44">
      <div aria-hidden="true" data-blob className="absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-[44%_56%_50%_50%/50%_42%_58%_50%] bg-sage" />
      <PawDecor className="bottom-10 left-[8%] h-12 w-12 text-sage-deep" rotate={-20} />
      <div className="container-x max-w-3xl text-center">
        <p className="eyebrow" data-e>{eyebrow}</p>
        <h1 className="h-section mt-5 text-balance" style={{ fontSize: 'clamp(2.4rem, 4vw + 1rem, 4rem)' }}>
          {title.map((t) => (
            <span key={t} className="line-mask"><span>{t}</span></span>
          ))}
        </h1>
        {subtitle && <p className="lead mx-auto mt-5 max-w-xl text-pretty" data-s>{subtitle}</p>}
        {children && <div data-s className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
