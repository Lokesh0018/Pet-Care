import { useRef, type CSSProperties } from 'react';
import { gsap } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';

/** Deterministic pseudo-random (stable between renders) */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const stars = Array.from({ length: 34 }, (_, i) => {
  const r = rnd(i + 100);
  return {
    left: rnd(i) * 100,
    top: 4 + rnd(i + 50) * 58,
    size: r > 0.85 ? 2.6 : r > 0.5 ? 1.8 : 1.2,
    o: 0.2 + rnd(i + 150) * 0.45,
    t: 2.6 + rnd(i + 200) * 4,
    d: -rnd(i + 250) * 6,
  };
});

/* Paw-shaped constellation: pad + four toes */
const paw = { pad: [38, 52], toes: [[14, 34], [26, 16], [46, 14], [60, 30]] } as const;

/**
 * Night-sky backdrop behind the footer content: glows, twinkling stars, a paw constellation, a shooting star
 * and a moon in the top-right corner that rises as the footer scrolls into view.
 */
export function FooterSky() {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, (c, el) => {
    if (c.reduced) return;
    gsap.fromTo(
      '[data-moon]',
      { yPercent: 220, autoAlpha: 0.25 },
      { yPercent: 0, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } },
    );
  });

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -left-32 top-6 h-96 w-96 rounded-full bg-toffee/20 blur-3xl" />
      <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-wheat/[0.07] blur-3xl" />
      <div className="absolute -right-24 bottom-32 h-80 w-80 rounded-full bg-honey/10 blur-3xl" />
      {stars.map((s, i) => (
        <span
          key={i}
          className="star absolute rounded-full bg-cream"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, '--o': s.o, '--t': `${s.t}s`, '--d': `${s.d}s` } as CSSProperties}
        />
      ))}
      <svg viewBox="0 0 76 66" className="absolute left-[2.5%] top-12 hidden w-[72px] min-[1400px]:block">
        <path d={`M${paw.toes.map((t) => t.join(' ')).join(' L ')} M${paw.toes[0].join(' ')} L ${paw.pad.join(' ')} L ${paw.toes[3].join(' ')}`} stroke="#fcf7ef" strokeOpacity="0.12" strokeWidth="0.8" fill="none" />
        {[paw.pad, ...paw.toes].map(([x, y], i) => (
          <circle key={i} className="star" cx={x} cy={y} r={i === 0 ? 2.6 : 1.9} fill="#f2dfba" style={{ '--o': 0.75, '--t': `${3 + i * 0.7}s`, '--d': `${-i}s`, transformBox: 'fill-box', transformOrigin: 'center' } as CSSProperties} />
        ))}
      </svg>
      <div data-moon className="absolute right-[4%] top-6 sm:right-[3.5%] sm:top-8">
        <span className="moon-halo absolute -inset-5 rounded-full bg-wheat/10 blur-md" />
        <div className="relative h-10 w-10 overflow-hidden rounded-full bg-wheat shadow-[0_0_44px_14px_rgb(242_223_186/0.15),0_0_110px_36px_rgb(242_223_186/0.06)] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
          <span className="absolute left-[20%] top-[26%] h-[24%] w-[24%] rounded-full bg-wheat-deep/70" />
          <span className="absolute left-[54%] top-[52%] h-[17%] w-[17%] rounded-full bg-wheat-deep/60" />
          <span className="absolute left-[34%] top-[64%] h-[10%] w-[10%] rounded-full bg-wheat-deep/60" />
          <span className="absolute left-[62%] top-[22%] h-[9%] w-[9%] rounded-full bg-wheat-deep/50" />
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_30%,transparent_52%,rgb(201_167_116/0.5))]" />
        </div>
      </div>
      <span className="shooting-star absolute left-[16%] top-[9%] h-px w-28 rotate-[20deg] rounded-full bg-linear-to-r from-transparent to-cream" />
    </div>
  );
}
