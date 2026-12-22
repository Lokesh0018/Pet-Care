import type { CSSProperties } from 'react';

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

/** Night-sky backdrop behind the footer content: glows, twinkling stars, a paw constellation and a shooting star. */
export function FooterSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -left-32 top-6 h-96 w-96 rounded-full bg-toffee/20 blur-3xl" />
      <div className="absolute -right-24 bottom-32 h-80 w-80 rounded-full bg-honey/10 blur-3xl" />
      {stars.map((s, i) => (
        <span
          key={i}
          className="star absolute rounded-full bg-cream"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, '--o': s.o, '--t': `${s.t}s`, '--d': `${s.d}s` } as CSSProperties}
        />
      ))}
      <svg viewBox="0 0 76 66" className="absolute right-[2.5%] top-10 hidden w-[72px] min-[1400px]:block">
        <path d={`M${paw.toes.map((t) => t.join(' ')).join(' L ')} M${paw.toes[0].join(' ')} L ${paw.pad.join(' ')} L ${paw.toes[3].join(' ')}`} stroke="#fcf7ef" strokeOpacity="0.12" strokeWidth="0.8" fill="none" />
        {[paw.pad, ...paw.toes].map(([x, y], i) => (
          <circle key={i} className="star" cx={x} cy={y} r={i === 0 ? 2.6 : 1.9} fill="#f2dfba" style={{ '--o': 0.75, '--t': `${3 + i * 0.7}s`, '--d': `${-i}s`, transformBox: 'fill-box', transformOrigin: 'center' } as CSSProperties} />
        ))}
      </svg>
      <span className="shooting-star absolute left-[16%] top-[9%] h-px w-28 rotate-[20deg] rounded-full bg-linear-to-r from-transparent to-cream" />
    </div>
  );
}
