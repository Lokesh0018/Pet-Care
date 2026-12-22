import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { gsap, ScrollTrigger } from '@/animations/gsapConfig';
import { replay } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { C } from '@/components/footer/FooterPets';
import { cn } from '@/lib/cn';

const FOAM_SHADE = '#e9dbc6';
const ARCH = 'M72 446 V230 A208 208 0 0 1 488 230 V446 Z';
const TUB = 'M150 290 H500 C 500 352 468 398 408 398 H242 C 182 398 150 352 150 290 Z';

type Circle = [cx: number, cy: number, r: number];
const BACK_FOAM: Circle[] = [[176, 268, 16], [200, 258, 20], [232, 252, 22], [262, 250, 18], [340, 248, 20], [372, 252, 24], [405, 256, 20], [438, 260, 22], [468, 266, 18], [490, 274, 12]];
const FRONT_FOAM: Circle[] = [[164, 284, 14], [190, 279, 19], [222, 275, 21], [256, 271, 23], [292, 268, 24], [328, 268, 24], [362, 271, 22], [394, 275, 20], [424, 278, 20], [454, 280, 18], [482, 284, 14]];
const HAT: Circle[] = [[300, 148, 17], [283, 154, 11], [318, 153, 12], [296, 134, 9], [309, 138, 7]];
// Rising bubbles: cx, cy, r, sideways drift, delay (s), duration (s)
const BUBBLES: [number, number, number, number, number, number][] = [
  [214, 246, 7, 10, 0, 5.2], [246, 240, 11, -14, 1.1, 6], [268, 244, 5, 8, 2.6, 4.6], [352, 238, 9, 12, 0.5, 5.6],
  [384, 242, 6, -10, 2, 4.8], [410, 244, 12, -16, 3.3, 6.4], [446, 246, 7, 12, 1.6, 5], [470, 250, 5, -8, 4, 4.4], [232, 250, 4, -6, 3.8, 4.2],
];
const TAIL_DROPS: [number, number, number][] = [[-16, -14, 0], [-22, -2, 0.4], [-8, -24, 0.8]];
// Steam wisps: x, delay
const STEAM: [number, number][] = [[226, 0], [342, 1.3], [418, 2.5], [262, 3.4], [388, 0.7]];
// Sparkles: x, y, size, delay
const SPARKLES: [number, number, number, number][] = [[204, 281, 1, 0], [452, 230, 0.8, 1.3], [232, 334, 1.2, 2.4], [117, 146, 0.7, 3.1], [324, 126, 0.9, 4], [494, 302, 0.8, 4.7]];
// Dust motes drifting down the sunbeam: x, y, delay
const MOTES: [number, number, number][] = [[372, 116, 0], [358, 140, 1.6], [346, 168, 3.1], [380, 128, 4.2], [364, 186, 2.3], [336, 150, 5]];
/** Pup's head: round crown, wet fur clumped into tufts at the cheeks */
const DOG_HEAD =
  'M300 149 C 331 149 353 170 352 196 C 352 206 351 212 349 216 Q 355 219 357 224 Q 351 224 347 223 Q 352 228 351 233 Q 344 232 338 232 C 330 240 316 244 300 244 C 284 244 270 240 262 232 Q 256 232 249 233 Q 248 228 253 223 Q 249 224 243 224 Q 245 219 251 216 C 249 212 248 206 248 196 C 247 170 269 149 300 149 Z';
/** Cat's head: rounded, with fluffy cheek tufts */
const CAT_HEAD =
  'M86 228 C 104 228 118 240 118 256 C 118 262 116 266 114 270 Q 121 271 124 276 Q 117 277 112 277 Q 116 281 115 285 Q 108 283 104 281 C 98 284 92 285 86 285 C 80 285 74 284 68 281 Q 64 283 57 285 Q 56 281 60 277 Q 55 277 48 276 Q 51 271 58 270 C 56 266 54 262 54 256 C 54 240 68 228 86 228 Z';
const STAR = 'M0 -7 L 1.6 -1.6 L 7 0 L 1.6 1.6 L 0 7 L -1.6 1.6 L -7 0 L -1.6 -1.6 Z';

function Foam({ circles, fill, depth = 0 }: { circles: Circle[]; fill: string; depth?: number }) {
  return (
    <>
      {circles.map(([x, y, r], i) => (
        <g key={x} data-suds>
          {/* Only every other bubble of foam breathes: half the looping animations, the same fizzing look */}
          <g className={i % 2 ? undefined : 'cta-suds'} style={{ '--sd': `${-((i * 0.53 + depth) % 2.6)}s` } as CSSProperties}>
            <circle cx={x} cy={y + 3} r={r} fill={FOAM_SHADE} />
            <circle cx={x} cy={y} r={r} fill={fill} />
          </g>
        </g>
      ))}
    </>
  );
}

function Bubble({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke="#fff" strokeOpacity="0.9" strokeWidth={r > 6 ? 1.4 : 1.1} />
      <path
        d={`M${cx - r * 0.62} ${cy - r * 0.08} A ${r * 0.64} ${r * 0.64} 0 0 1 ${cx - r * 0.08} ${cy - r * 0.62}`}
        stroke="#fff"
        strokeWidth={Math.max(1.2, r * 0.17)}
        strokeLinecap="round"
        fill="none"
      />
      <circle cx={cx + r * 0.4} cy={cy + r * 0.4} r={Math.max(0.8, r * 0.1)} fill="#fff" opacity="0.75" />
    </>
  );
}

/**
 * Illustrated bath-time scene for the booking CTA: a pup in a foamy clawfoot tub under a sunlit window, rising
 * soap bubbles, steam, a squeaky rubber duck and a tuxedo cat on a towel stack who stalks and swats a bubble.
 * The pup sneezes when a bubble lands on its nose, shakes off the foam when the Schedule button is hovered or
 * focused, and gets a sponge scrub when clicked. On desktop its eyes follow the pointer and the layers shift for depth.
 */
export function BathScene({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const scrub = useRef<() => void>(() => {});
  const [live, setLive] = useState('');
  const liveTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(liveTimer.current), []);

  const uid = 'bs' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (n: string) => `${uid}-${n}`;
  const url = (n: string) => `url(#${id(n)})`;

  useGsap(root, (c, el) => {
    let happyTimer = 0;
    const happy = () => {
      el.classList.add('is-happy');
      window.clearTimeout(happyTimer);
      happyTimer = window.setTimeout(() => el.classList.remove('is-happy'), 2000);
    };
    scrub.current = happy;
    if (c.reduced) return () => window.clearTimeout(happyTimer);

    const q = gsap.utils.selector(el);
    const shaker = q('[data-dog-shake]');
    const splash = q('[data-splash] circle');
    const burstBubbles = q('[data-burst] g');
    const dogPupils = q('[data-dog-pupil]');
    const bottles = q('[data-bottle]');
    let busy = false;
    let lookLock = false;

    const fling = (fromY: number, angles: [number, number], dist: [number, number]) =>
      gsap.fromTo(
        splash,
        { x: 0, y: fromY, scale: 1, opacity: 1 },
        {
          x: (i: number) => Math.cos(((angles[0] + (i * (angles[1] - angles[0])) / 7) * Math.PI) / 180) * gsap.utils.random(dist[0], dist[1]),
          y: (i: number) => fromY + Math.sin(((angles[0] + (i * (angles[1] - angles[0])) / 7) * Math.PI) / 180) * gsap.utils.random(dist[0] * 0.8, dist[1] * 0.8) + 24,
          scale: 0.4,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          stagger: 0.02,
        },
      );

    // Entrance (replays on every pass, like the rest of the page)
    const intro = gsap.timeline({ scrollTrigger: replay(el, 'top 85%'), defaults: { ease: 'expo.out' } });
    intro
      .from(q('[data-s="wall"]'), { scale: 0.85, autoAlpha: 0, transformOrigin: '50% 100%', duration: 1 })
      .from(q('[data-s="window"]'), { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(2)' }, 0.3)
      .from(q('[data-s="beam"]'), { autoAlpha: 0, duration: 1.4, ease: 'power1.out' }, 0.55)
      .from(q('[data-s="shelf"] > *'), { y: -30, autoAlpha: 0, stagger: 0.07, duration: 0.6, ease: 'back.out(2)' }, 0.25)
      .from(q('[data-s="tub"]'), { y: 70, autoAlpha: 0, duration: 1 }, 0.15)
      .from(q('[data-suds]'), { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2.5)', stagger: { each: 0.02, from: 'center' } }, 0.5)
      .from(q('[data-s="dog"]'), { y: 95, duration: 1.1, ease: 'back.out(1.4)' }, 0.8)
      .call(() => { if (!intro.reversed()) fling(0, [-165, -15], [55, 85]); }, [], 1.05)
      .from(q('[data-s="paw"] > g'), { scale: 0, transformOrigin: '50% 100%', duration: 0.5, ease: 'back.out(2.4)', stagger: 0.12 }, 1.35)
      .from(q('[data-s="duck"]'), { y: -140, rotation: -40, autoAlpha: 0, duration: 0.9, ease: 'bounce.out' }, 1)
      .from(q('[data-s="cat"]'), { x: -70, y: -30, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.9)
      .from(q('[data-s="note"]'), { scale: 0, rotation: -12, autoAlpha: 0, duration: 0.7, ease: 'back.out(2)' }, 1.5);

    // The pup shakes off the foam: quick head wiggle, droplets fly, the shelf bottles wobble
    const shake = () => {
      if (busy) return;
      busy = true;
      gsap
        .timeline({ onComplete: () => { busy = false; } })
        .to(shaker, { rotation: -9, svgOrigin: '300 246', duration: 0.07, ease: 'sine.inOut' })
        .to(shaker, { rotation: 9, svgOrigin: '300 246', duration: 0.08, ease: 'sine.inOut', yoyo: true, repeat: 5 })
        .to(shaker, { rotation: 0, svgOrigin: '300 246', duration: 0.3, ease: 'back.out(2)' })
        .add(() => { fling(0, [-165, -15], [55, 85]); }, 0.08)
        .to(bottles, { rotation: (i: number) => (i % 2 ? 7 : -7), transformOrigin: '50% 100%', duration: 0.09, ease: 'sine.inOut', yoyo: true, repeat: 5, stagger: 0.05 }, 0.2)
        .to(bottles, { rotation: 0, duration: 0.2 });
    };

    // A drifting bubble lands on the pup's nose: it goes cross-eyed, wiggles its nose and sneezes
    const noseBub = q('[data-nose-bub]');
    const sneeze = () => {
      if (busy) return;
      busy = true;
      lookLock = true;
      gsap
        .timeline({ onComplete: () => { busy = false; lookLock = false; } })
        .set(noseBub, { autoAlpha: 1, x: 30, y: -100, scale: 0.6, transformOrigin: '50% 50%' })
        .to(noseBub, { keyframes: { x: [30, 6, 20, 0], y: [-100, -66, -30, 0], scale: [0.6, 0.8, 0.95, 1] }, duration: 2.2, ease: 'sine.inOut' })
        .to(dogPupils, { x: (i: number) => (i ? -2.4 : 2.4), y: 1.8, duration: 0.5, ease: 'power2.inOut' }, '-=0.9')
        .to(q('[data-dog-nose]'), { scaleX: 1.16, scaleY: 0.84, transformOrigin: '50% 50%', duration: 0.09, ease: 'sine.inOut', yoyo: true, repeat: 5 }, '+=0.2')
        .to(shaker, { rotation: -5, y: -5, svgOrigin: '300 246', duration: 0.4, ease: 'power2.out' })
        .to(shaker, { rotation: 4, y: 4, svgOrigin: '300 246', duration: 0.07, ease: 'power4.in' })
        .to(noseBub, { scale: 1.8, autoAlpha: 0, duration: 0.16, ease: 'power2.out' }, '<0.03')
        .fromTo(q('[data-nose-pop]'), { autoAlpha: 1, scale: 0.5 }, { autoAlpha: 0, scale: 1.5, svgOrigin: '300 200', duration: 0.4 }, '<')
        .add(() => { fling(14, [20, 160], [30, 55]); }, '<')
        .to(dogPupils, { x: 0, y: 0, duration: 0.3 }, '<0.1')
        .to(shaker, { rotation: 0, y: 0, svgOrigin: '300 246', duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    };

    const burst = () =>
      gsap.fromTo(
        burstBubbles,
        { x: 0, y: 0, scale: 0.3, opacity: 1 },
        {
          x: () => gsap.utils.random(-95, 95),
          y: () => gsap.utils.random(-170, -90),
          scale: () => gsap.utils.random(0.8, 1.5),
          opacity: 0,
          duration: () => gsap.utils.random(1.1, 1.7),
          ease: 'power2.out',
          stagger: 0.04,
          transformOrigin: '50% 50%',
        },
      );

    // Click: a sponge scrubs the pup's head, the foam hat puffs up, bubbles fly, then a happy shake
    const sponge = q('[data-sponge]');
    const hat = q('[data-hat]');
    let scrubbing = false;
    scrub.current = () => {
      happy();
      if (scrubbing) return;
      scrubbing = true;
      gsap
        .timeline({ onComplete: () => { scrubbing = false; } })
        .fromTo(sponge, { autoAlpha: 0, x: 0, y: -26, rotation: -12, svgOrigin: '302 130' }, { autoAlpha: 1, y: 0, rotation: 0, svgOrigin: '302 130', duration: 0.25, ease: 'back.out(2)' })
        .to(sponge, { keyframes: { x: [0, -16, 16, -16, 16, -10, 0], rotation: [0, -8, 8, -8, 8, -4, 0] }, svgOrigin: '302 130', duration: 0.85, ease: 'none' })
        .to(hat, { scale: 1.3, svgOrigin: '300 162', duration: 0.6, ease: 'back.out(2)' }, '<')
        .add(burst, '<0.3')
        .to(sponge, { autoAlpha: 0, y: -34, rotation: 14, svgOrigin: '302 130', duration: 0.3, ease: 'power2.in' })
        .add(shake)
        .to(hat, { scale: 1, svgOrigin: '300 162', duration: 0.9, ease: 'elastic.out(1, 0.4)' }, '<0.2');
    };

    // Ambient loops (only while the panel is on screen)
    const catPupils = q('[data-cat-pupil]');
    const catSlits = q('[data-cat-slit]');
    const loops = [
      // The cat locks on to a bubble, wiggles, swats it (bell jingling) and slow-blinks, satisfied
      gsap
        .timeline({ repeat: -1, repeatDelay: 3.5, delay: 3, paused: true })
        .to(catPupils, { x: 2.6, y: -1.6, duration: 0.4, ease: 'power2.out' })
        .to(catSlits, { scaleX: 2, transformOrigin: '50% 50%', duration: 0.4, ease: 'power2.out' }, '<')
        .to(q('[data-cat-head]'), { rotation: 10, svgOrigin: '86 280', duration: 0.5, ease: 'power2.inOut' }, '<')
        .to(q('[data-cat-body]'), { scaleY: 0.96, scaleX: 1.02, transformOrigin: '50% 100%', duration: 0.16, ease: 'sine.inOut', yoyo: true, repeat: 3 }, '+=0.1')
        .to(q('[data-swat]'), { rotation: -144, svgOrigin: '100 304', duration: 0.2, ease: 'power3.out' })
        .to(q('[data-bell]'), { rotation: 28, transformOrigin: '50% 0%', duration: 0.07, ease: 'sine.inOut', yoyo: true, repeat: 5 }, '<')
        .to(q('[data-target]'), { scale: 1.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.18, ease: 'power2.out' }, '<0.12')
        .fromTo(q('[data-pop]'), { opacity: 1, scale: 0.5, svgOrigin: '130 262' }, { opacity: 0, scale: 1.3, svgOrigin: '130 262', duration: 0.4 }, '<')
        .to(q('[data-swat]'), { rotation: 0, svgOrigin: '100 304', duration: 0.45, ease: 'back.out(1.6)' }, '+=0.05')
        .to(q('[data-cat-head]'), { rotation: 0, svgOrigin: '86 280', duration: 0.6, ease: 'power2.inOut' }, '<')
        .to(catPupils, { x: 0, y: 0, duration: 0.5 }, '<')
        .to(catSlits, { scaleX: 1, duration: 0.6 }, '<')
        .to(q('[data-cat-eyes]'), { scaleY: 0.1, transformOrigin: '50% 60%', duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1, repeatDelay: 0.4 }, '+=0.2')
        .set(q('[data-target]'), { scale: 0, opacity: 1 }, '+=0.4')
        .to(q('[data-target]'), { scale: 1, duration: 0.8, ease: 'back.out(2)' }),
      // The pup alternates a sneeze and a shake
      gsap
        .timeline({ repeat: -1, repeatDelay: 3, delay: 4, paused: true })
        .add(() => sneeze())
        .add(() => shake(), '+=8'),
      // A drip forms at each ear tip and falls
      ...q('[data-ear-drip]').map((d, i) =>
        gsap
          .timeline({ repeat: -1, repeatDelay: 1.4 + i * 0.9, delay: 1 + i * 1.6, paused: true })
          .fromTo(d, { scale: 0, y: 0, autoAlpha: 1, transformOrigin: '50% 0%' }, { scale: 1, duration: 0.9, ease: 'sine.out' })
          .to(d, { y: 36, scaleY: 1.3, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, '+=0.35'),
      ),
      // The pup sniffs the steam
      gsap
        .timeline({ repeat: -1, repeatDelay: 4.2, delay: 2.2, paused: true })
        .to(q('[data-sniff]'), { scaleX: 1.08, scaleY: 0.93, transformOrigin: '50% 60%', duration: 0.09, ease: 'sine.inOut', yoyo: true, repeat: 5 }),
      // The cat's whiskers twitch
      gsap
        .timeline({ repeat: -1, repeatDelay: 3.6, delay: 1.4, paused: true })
        .to(q('[data-whisker="l"]'), { rotation: 7, svgOrigin: '73 272', duration: 0.08, ease: 'sine.inOut', yoyo: true, repeat: 3 })
        .to(q('[data-whisker="r"]'), { rotation: -7, svgOrigin: '99 272', duration: 0.08, ease: 'sine.inOut', yoyo: true, repeat: 3 }, '<0.04'),
      // The cat breathes
      gsap.to(q('[data-breathe]'), { scaleY: 1.03, scaleX: 1.012, transformOrigin: '50% 100%', duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }),
      // The duck squeaks now and then
      gsap
        .timeline({ repeat: -1, repeatDelay: 7, delay: 6.5, paused: true })
        .to(q('[data-duck-sq]'), { scaleY: 0.8, scaleX: 1.14, transformOrigin: '50% 100%', duration: 0.11, ease: 'power2.in', yoyo: true, repeat: 3 })
        .fromTo(q('[data-squeak] path'), { autoAlpha: 0, x: -4, scale: 0.5, transformOrigin: '0% 50%' }, { autoAlpha: 1, x: 2, scale: 1, duration: 0.25, stagger: 0.05 }, '<')
        .to(q('[data-squeak] path'), { autoAlpha: 0, x: 9, duration: 0.4 }, '+=0.3'),
    ];

    // Loops (CSS and GSAP) only run while the panel is on screen
    const panel = el.closest<HTMLElement>('[data-cta-panel]') ?? el;
    const vis = ScrollTrigger.create({
      trigger: panel,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => {
        panel.classList.toggle('scene-paused', !s.isActive);
        loops.forEach((t) => (s.isActive ? t.play() : t.pause()));
      },
    });
    panel.classList.toggle('scene-paused', !vis.isActive);
    if (vis.isActive) loops.forEach((t) => t.play());

    // Hovering or focusing the main CTA gets the pup excited
    const cta = panel.querySelector('[data-cta]');
    cta?.addEventListener('pointerenter', shake);
    cta?.addEventListener('focusin', shake);

    // Desktop: the pup's eyes follow the pointer and the scene's layers shift for depth
    let raf = 0;
    let px = 0;
    let py = 0;
    const svg = el.querySelector('svg')!;
    const eyes = dogPupils.map((p) => ({ x: gsap.quickTo(p, 'x', { duration: 0.35, ease: 'power3' }), y: gsap.quickTo(p, 'y', { duration: 0.35, ease: 'power3' }) }));
    const layers = q('[data-depth]').map((l) => ({
      f: Number(l.getAttribute('data-depth')),
      x: gsap.quickTo(l, 'x', { duration: 1, ease: 'power3' }),
      y: gsap.quickTo(l, 'y', { duration: 1, ease: 'power3' }),
    }));
    const update = () => {
      raf = 0;
      const b = svg.getBoundingClientRect();
      const nx = gsap.utils.clamp(-1, 1, (px - (b.left + b.width / 2)) / (window.innerWidth / 2));
      const ny = gsap.utils.clamp(-1, 1, (py - (b.top + b.height / 2)) / (window.innerHeight / 2));
      layers.forEach((l) => { l.x(-nx * l.f * 12); l.y(-ny * l.f * 7); });
      if (lookLock) return;
      dogPupils.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(d / 160, 1) * 2.4;
        eyes[i].x((dx / d) * k);
        eyes[i].y((dy / d) * k);
      });
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (vis.isActive && !raf) raf = requestAnimationFrame(update);
    };
    if (c.finePointer) window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      window.clearTimeout(happyTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      cta?.removeEventListener('pointerenter', shake);
      cta?.removeEventListener('focusin', shake);
      panel.classList.remove('scene-paused');
    };
  });

  const onScrub = () => {
    scrub.current();
    setLive('Scrub-a-dub! The pup loves bath time.');
    window.clearTimeout(liveTimer.current);
    liveTimer.current = window.setTimeout(() => setLive(''), 2400);
  };

  return (
    <div ref={root} className={cn('bath-scene', className)}>
      <div className="relative">
        <svg viewBox="0 0 560 448" className="block h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={id('arch')}><path d={ARCH} /></clipPath>
            <clipPath id={id('tub')}><path d={TUB} /></clipPath>
            <clipPath id={id('dogHead')}><path d={DOG_HEAD} /></clipPath>
            <linearGradient id={id('wall')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.cream} stopOpacity="0.42" />
              <stop offset="1" stopColor={C.cream} stopOpacity="0.2" />
            </linearGradient>
            <radialGradient id={id('glass')} cx="0.4" cy="0.35" r="0.75">
              <stop offset="0" stopColor="#fffcf2" />
              <stop offset="1" stopColor="#ffdf9c" />
            </radialGradient>
            <linearGradient id={id('beam')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={id('foam')} cx="0.4" cy="0.32" r="0.72">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.6" stopColor="#fffdf9" />
              <stop offset="1" stopColor="#efe4d4" />
            </radialGradient>
            <radialGradient id={id('bub')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff" stopOpacity="0.04" />
              <stop offset="0.62" stopColor="#fff" stopOpacity="0.12" />
              <stop offset="0.8" stopColor="#bfe3ff" stopOpacity="0.38" />
              <stop offset="0.91" stopColor="#ffc9dc" stopOpacity="0.5" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.85" />
            </radialGradient>
            <linearGradient id={id('tubBody')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#eadcc6" />
              <stop offset="0.22" stopColor="#fffdf8" />
              <stop offset="0.6" stopColor="#fff9f0" />
              <stop offset="1" stopColor="#e3d1b6" />
            </linearGradient>
            <linearGradient id={id('rim')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#f1e5d3" />
            </linearGradient>
            <linearGradient id={id('shine')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={id('head')} cx="0.38" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#c99459" />
              <stop offset="0.55" stopColor={C.toffee} />
              <stop offset="1" stopColor="#71482a" />
            </radialGradient>
            <linearGradient id={id('ear')} x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0" stopColor="#7c5231" />
              <stop offset="1" stopColor="#4a2f19" />
            </linearGradient>
            <radialGradient id={id('muz')} cx="0.5" cy="0.28" r="0.8">
              <stop offset="0" stopColor="#fff6e4" />
              <stop offset="0.55" stopColor={C.wheat} />
              <stop offset="1" stopColor="#d6b27c" />
            </radialGradient>
            <radialGradient id={id('iris')} cx="0.4" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#a87645" />
              <stop offset="1" stopColor="#3f2614" />
            </radialGradient>
            <radialGradient id={id('nose')} cx="0.38" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#5d3d25" />
              <stop offset="1" stopColor="#1f140c" />
            </radialGradient>
            <radialGradient id={id('cat')} cx="0.36" cy="0.28" r="0.85">
              <stop offset="0" stopColor="#4d3727" />
              <stop offset="0.6" stopColor={C.espresso} />
              <stop offset="1" stopColor="#1c120a" />
            </radialGradient>
            <radialGradient id={id('catIris')} cx="0.45" cy="0.4" r="0.65">
              <stop offset="0" stopColor="#eef3b0" />
              <stop offset="0.55" stopColor="#cdd67a" />
              <stop offset="1" stopColor="#8f9a3e" />
            </radialGradient>
            <radialGradient id={id('duck')} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#ffe8a0" />
              <stop offset="0.55" stopColor="#f2c34f" />
              <stop offset="1" stopColor="#d99a2b" />
            </radialGradient>
            <linearGradient id={id('bottle')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
              <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {/* ---------- back: wall, window, sunbeam ---------- */}
          <g data-depth="0.15">
            <g data-s="wall">
              <path d={ARCH} fill={url('wall')} />
              <g clipPath={url('arch')}>
                <g stroke={C.cream} strokeOpacity="0.4" strokeWidth="1.5">
                  {Array.from({ length: 11 }, (_, i) => <path key={`r${i}`} d={`M72 ${60 + i * 38} H488`} />)}
                  {Array.from({ length: 11 }, (_, i) => <path key={`c${i}`} d={`M${98 + i * 38} 0 V446`} />)}
                </g>
                <g stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round">
                  <path d="M104 72 l 10 -8 M218 110 l 10 -8 M408 186 l 10 -8 M142 224 l 10 -8 M446 72 l 8 -6" />
                </g>
                <ellipse cx="322" cy="404" rx="210" ry="46" fill={C.espresso} opacity="0.08" />
              </g>
              <path d="M72 446 V230 A208 208 0 0 1 488 230 V446" fill="none" stroke={C.cream} strokeOpacity="0.6" strokeWidth="4" />
            </g>
            <g data-s="beam" clipPath={url('arch')}>
              <path className="cta-beam" d="M356 104 L 392 98 L 356 300 L 232 300 Z" fill={url('beam')} />
              {MOTES.map(([x, y, d]) => (
                <circle key={`${x}-${y}`} className="cta-mote" cx={x} cy={y} r="1.6" fill="#fff" style={{ '--md': `${d}s` } as CSSProperties} />
              ))}
            </g>
            <g data-s="window">
              <circle cx="372" cy="88" r="27" fill={C.walnut} />
              <circle cx="372" cy="88" r="22" fill={url('glass')} />
              <path d="M372 66 V110 M350 88 H394" stroke={C.walnut} strokeWidth="3.5" />
              <path d="M357 77 Q 363 70 371 69" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.85" fill="none" />
            </g>
          </g>

          {/* ---------- shelf with grooming bottles and a swinging loofah ---------- */}
          <g data-depth="0.3">
            <g data-s="shelf">
              <rect x="96" y="176" width="110" height="8" rx="4" fill={C.walnut} />
              <g data-bottle>
                <rect x="106" y="138" width="22" height="38" rx="7" fill={C.coral} />
                <rect x="106" y="138" width="22" height="38" rx="7" fill={url('bottle')} />
                <rect x="111" y="128" width="12" height="11" rx="3" fill={C.walnut} />
                <rect x="110" y="151" width="14" height="12" rx="3" fill={C.cream} opacity="0.85" />
                <path d="M113 156 H121 M113 159 H119" stroke={C.coral} strokeWidth="1.2" strokeLinecap="round" />
              </g>
              <g data-bottle>
                <rect x="138" y="146" width="22" height="30" rx="6" fill={C.cream} />
                <rect x="138" y="146" width="22" height="30" rx="6" fill={url('bottle')} />
                <rect x="145" y="137" width="8" height="10" rx="2" fill={C.walnut} />
                <path d="M149 137 V131 H161" stroke={C.walnut} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <circle cx="149" cy="162" r="4.5" fill={C.honey} />
              </g>
              <g data-bottle>
                <rect x="170" y="154" width="28" height="22" rx="6" fill={C.wheat} />
                <rect x="170" y="154" width="28" height="22" rx="6" fill={url('bottle')} />
                <rect x="168" y="148" width="32" height="8" rx="3" fill={C.toffee} />
              </g>
              <g className="cta-loofah">
                <path d="M152 184 V 198" stroke={C.walnut} strokeWidth="1.6" />
                <g fill={C.coral}>
                  <circle cx="152" cy="208" r="10" />
                  <circle cx="145" cy="204" r="6" />
                  <circle cx="159" cy="205" r="6" />
                  <circle cx="152" cy="215" r="6" />
                </g>
                <path d="M146 206 Q 152 200 158 206 M147 212 Q 152 208 157 212" stroke="#f7b3a3" strokeWidth="1.4" fill="none" strokeLinecap="round" />
              </g>
            </g>
          </g>

          {/* ---------- floor, tub, foam, pup, duck ---------- */}
          <g data-depth="0.5">
            <ellipse cx="322" cy="436" rx="192" ry="11" fill={C.espresso} opacity="0.16" />
            <rect x="178" y="426" width="292" height="16" rx="8" fill={C.coral} />
            <path d="M210 426 V442 M250 426 V442 M290 426 V442 M330 426 V442 M370 426 V442 M410 426 V442 M450 426 V442" stroke={C.cream} strokeOpacity="0.5" strokeWidth="6" />

            <g data-s="tub">
              <ellipse cx="325" cy="284" rx="176" ry="14" fill="#efe2cf" />
              <Foam fill={url('foam')} circles={BACK_FOAM} />

              {/* steam rising off the bath */}
              <g stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none">
                {STEAM.map(([x, d]) => (
                  <path key={x} className="cta-steam" d={`M${x} 246 C ${x - 10} 232 ${x + 10} 220 ${x} 206 C ${x - 8} 194 ${x + 6} 186 ${x} 176`} style={{ '--st': `${d}s` } as CSSProperties} />
                ))}
              </g>

              <g className="cta-tail">
                <path d="M206 262 C 200 244 188 232 186 214 C 185 204 196 200 199 210 C 202 226 214 240 222 258 Z" fill={C.toffee} />
                {/* feathered fur along the outside of the tail */}
                <path d="M199 249 Q 191 250 188.5 245.5 Q 193 245.5 196 241.5 Z M192.5 237 Q 184.5 237.5 182.5 232 Q 187 232.5 189.5 229 Z M188.5 225 Q 181 225 179.5 219.5 Q 184 220.5 186.5 217 Z" fill={C.toffee} />
                <path d="M203 250 C 197 240 191 230 190 218" stroke="#c99459" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" fill="none" />
                <path d="M186 214 C 185 204 196 200 199 210 C 196 212 190 214 186 214 Z" fill={C.wheat} />
                <circle cx="190" cy="206" r="4.4" fill={url('foam')} />
                <circle cx="196.5" cy="203" r="3" fill={url('foam')} />
              </g>
              <g fill="#fff">
                {TAIL_DROPS.map(([dx, dy, d]) => (
                  <circle key={d} className="cta-drop" cx="191" cy="204" r="2.6" style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--dd': `${d}s` } as CSSProperties} />
                ))}
              </g>

              <g data-s="dog">
                <g data-dog-shake>
                  <g className="cta-bob">
                    {/* shoulders, mostly under the suds */}
                    <path d="M234 292 C 232 252 256 232 300 232 C 344 232 368 252 366 292 Z" fill={url('head')} />
                    {/* floppy ears: clumped wet tips, darker inner flap, a rim of light, a drip forming at the tip */}
                    <g className="cta-ear-l">
                      <path d="M258 166 C 232 162 222 192 228 224 C 228 232 231 239 236 236 C 239 242 245 241 246 235 C 250 236 253 230 252 224 C 258 204 266 182 258 166 Z" fill={url('ear')} />
                      <path d="M252 178 C 241 192 238 210 240 228 C 244 230 247 226 248 220 C 251 204 255 190 252 178 Z" fill="#3a2414" opacity="0.35" />
                      <path d="M248 178 C 238 192 236 210 238 226" stroke="#8b5d36" strokeWidth="2.6" strokeLinecap="round" opacity="0.6" fill="none" />
                      <path d="M246 168 C 234 176 229 196 230 214" stroke={C.cream} strokeWidth="2" strokeLinecap="round" opacity="0.22" fill="none" />
                      <circle data-ear-drip cx="236" cy="240" r="2.4" fill="#fff" opacity="0" />
                    </g>
                    <g className="cta-ear-r">
                      <path d="M342 166 C 368 162 378 192 372 224 C 372 232 369 239 364 236 C 361 242 355 241 354 235 C 350 236 347 230 348 224 C 342 204 334 182 342 166 Z" fill={url('ear')} />
                      <path d="M348 178 C 359 192 362 210 360 228 C 356 230 353 226 352 220 C 349 204 345 190 348 178 Z" fill="#3a2414" opacity="0.35" />
                      <path d="M352 178 C 362 192 364 210 362 226" stroke="#8b5d36" strokeWidth="2.6" strokeLinecap="round" opacity="0.6" fill="none" />
                      <path d="M354 168 C 366 176 371 196 370 214" stroke={C.cream} strokeWidth="2" strokeLinecap="round" opacity="0.22" fill="none" />
                      <circle data-ear-drip cx="364" cy="240" r="2.4" fill="#fff" opacity="0" />
                    </g>
                    <path d={DOG_HEAD} fill={url('head')} />
                    {/* shading: under the ears, under the foam hat, under the chin, and a rim of light */}
                    <g clipPath={url('dogHead')}>
                      <ellipse cx="255" cy="178" rx="14" ry="22" fill="#3a2414" opacity="0.3" />
                      <ellipse cx="345" cy="178" rx="14" ry="22" fill="#3a2414" opacity="0.3" />
                      <ellipse cx="300" cy="161" rx="26" ry="9" fill="#3a2414" opacity="0.22" />
                      <ellipse cx="300" cy="249" rx="42" ry="12" fill="#3a2414" opacity="0.22" />
                      <path d="M252 206 C 250 188 256 172 268 161" stroke={C.cream} strokeWidth="3" strokeLinecap="round" opacity="0.22" fill="none" />
                    </g>
                    <ellipse cx="279" cy="170" rx="16" ry="7" fill={C.cream} opacity="0.16" transform="rotate(-24 279 170)" />
                    <path d="M300 150 C 290 160 292 176 295 186 C 296 194 292 202 290 207 L 310 207 C 308 202 304 194 305 186 C 308 176 310 160 300 150 Z" fill={C.wheat} opacity="0.92" />
                    {/* fur strokes */}
                    <path d="M262 190 q 3 -5 8 -7 M258 204 q 2 -4 6 -6 M340 190 q -3 -5 -8 -7 M342 204 q -2 -4 -6 -6 M282 167 q 3 -4 7 -5 M318 167 q -3 -4 -7 -5" stroke="#6e4628" strokeWidth="1.6" strokeLinecap="round" opacity="0.4" fill="none" />
                    {/* wet fur: drops on the cheeks */}
                    <path d="M256 208 C 259 214 259 218 256 220 C 253 218 253 214 256 208 Z M345 200 C 348 206 348 210 345 212 C 342 210 342 206 345 200 Z" fill="#fff" opacity="0.85" />
                    <g data-hat>
                      <g className="cta-hat">
                        {HAT.map(([x, y, r]) => <circle key={`s${x}`} cx={x} cy={y + 3} r={r} fill={FOAM_SHADE} />)}
                        {HAT.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={url('foam')} />)}
                        <circle cx="290" cy="126" r="4" fill="none" stroke="#fff" strokeWidth="1.2" />
                        <circle cx="322" cy="134" r="2.6" fill="none" stroke="#fff" strokeWidth="1" />
                      </g>
                    </g>
                    <path className="cta-brows" d="M270 180 Q 279 174 288 180 M312 180 Q 321 174 330 180" stroke={C.walnut} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <g className="cta-open-eyes">
                      <g className="cta-blink">
                        {[279, 321].map((x) => (
                          <g key={x}>
                            <ellipse cx={x} cy="193" rx="9" ry="9.5" fill={C.cream} stroke="#3f2614" strokeWidth="1.2" />
                            <g data-dog-pupil>
                              <circle cx={x} cy="194" r="6.2" fill={url('iris')} />
                              <circle cx={x} cy="194" r="5.9" fill="none" stroke="#2b1a0e" strokeWidth="0.8" opacity="0.55" />
                              <circle cx={x} cy="194" r="3.7" fill={C.espresso} />
                              <circle cx={x + 2.4} cy="191.4" r="2" fill="#fff" />
                              <circle cx={x - 2.2} cy="196.6" r="0.9" fill="#fff" opacity="0.8" />
                            </g>
                            {/* upper lid shadow, lower lid shine */}
                            <path d={`M${x - 8.6} 191 Q ${x} 182 ${x + 8.6} 191 Q ${x} 186.5 ${x - 8.6} 191 Z`} fill={C.walnut} opacity="0.26" />
                            <path d={`M${x - 6} 200.6 Q ${x} 203.6 ${x + 6} 200.6`} stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity="0.45" fill="none" />
                            <path d={`M${x - 9} 191 Q ${x} 181 ${x + 9} 191`} stroke="#5a3a22" strokeWidth="2" strokeLinecap="round" opacity="0.5" fill="none" />
                          </g>
                        ))}
                      </g>
                    </g>
                    <path className="cta-happy-eyes" d="M271 196 Q 279 186 287 196 M313 196 Q 321 186 329 196" stroke={C.espresso} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    {/* muzzle: two puffy whisker pads */}
                    <path d="M300 203 C 315 201 330 208 331 220 C 332 232 318 239 300 238 C 282 239 268 232 269 220 C 270 208 285 201 300 203 Z" fill={url('muz')} />
                    <path d="M276 232 C 284 238 292 238 300 236 C 308 238 316 238 324 232" stroke="#c9a06a" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" fill="none" />
                    <g fill="#b98e5c">
                      <circle cx="283" cy="216" r="1.2" /><circle cx="286.5" cy="221" r="1.2" /><circle cx="281" cy="222" r="1.1" />
                      <circle cx="317" cy="216" r="1.2" /><circle cx="313.5" cy="221" r="1.2" /><circle cx="319" cy="222" r="1.1" />
                    </g>
                    <path d="M277 219 Q 264 215 254 216 M277 224 Q 265 225 256 229 M323 219 Q 336 215 346 216 M323 224 Q 335 225 344 229" stroke="#8b5d36" strokeWidth="1" strokeLinecap="round" opacity="0.5" fill="none" />
                    <g className="cta-blush" fill={C.coral}>
                      <ellipse cx="262" cy="211" rx="8" ry="5" />
                      <ellipse cx="338" cy="211" rx="8" ry="5" />
                    </g>
                    <g className="cta-tongue">
                      <path d="M294 226 Q 294 240 300 240 Q 306 240 306 226 Z" fill={C.coral} />
                      <path d="M300 229 V236" stroke="#d0705a" strokeWidth="1.4" strokeLinecap="round" />
                      <ellipse cx="297.2" cy="232" rx="1.5" ry="3" fill="#fff" opacity="0.35" />
                    </g>
                    <g data-dog-nose>
                      <g data-sniff>
                        <path d="M290 208.5 Q 300 201.5 310 208.5 Q 308 217.5 300 218.5 Q 292 217.5 290 208.5 Z" fill={url('nose')} />
                        <path d="M293 213.6 q 2.4 -2 4.6 -0.2 q -1.6 2.6 -4.6 0.2 Z M307 213.6 q -2.4 -2 -4.6 -0.2 q 1.6 2.6 4.6 0.2 Z" fill="#0d0704" />
                        <ellipse cx="295.5" cy="207.2" rx="3.4" ry="1.6" fill="#fff" opacity="0.45" />
                        <circle cx="303.6" cy="206.8" r="0.9" fill="#fff" opacity="0.5" />
                      </g>
                    </g>
                    <path d="M300 218.5 V223 M300 223 Q 293 230 287 225 M300 223 Q 307 230 313 225 M287 225 q -2.4 -0.6 -3.2 -2.8 M313 225 q 2.4 -0.6 3.2 -2.8" stroke={C.espresso} strokeWidth="2.4" strokeLinecap="round" fill="none" />
                    {/* the bubble that makes it sneeze */}
                    <g data-nose-bub opacity="0"><Bubble cx={300} cy={199} r={7} fill={url('bub')} /></g>
                    <g data-nose-pop opacity="0" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                      <path d="M300 186 V181 M310 190 L 314 186 M290 190 L 286 186 M313 200 H318 M287 200 H282" />
                    </g>
                  </g>
                </g>
              </g>

              <Foam fill={url('foam')} circles={FRONT_FOAM} depth={1.3} />
              {/* tiny bubbles caught in the suds */}
              <g fill="none" stroke="#e2d3bd" strokeWidth="1.2">
                <circle cx="206" cy="280" r="2.6" /><circle cx="270" cy="276" r="2" /><circle cx="348" cy="276" r="2.8" /><circle cx="414" cy="282" r="2.2" /><circle cx="470" cy="286" r="1.8" />
              </g>

              {/* water rings around the duck, and where the tap drips */}
              <g fill="none" stroke="#fff" strokeWidth="1.6">
                <ellipse className="cta-ripple" cx="440" cy="271" rx="26" ry="4.5" />
                <ellipse className="cta-ripple" cx="440" cy="271" rx="26" ry="4.5" style={{ '--rd': '1.3s' } as CSSProperties} />
                <ellipse className="cta-drip-ring" cx="460" cy="254" rx="9" ry="2.4" />
              </g>

              <g data-s="duck">
                <g className="cta-duck-drift">
                  <g data-duck-sq>
                    <g className="cta-duck">
                      <path d="M418 254 C 412 250 410 245 412 242 C 416 246 420 248 424 250 Z" fill="#d99a2b" />
                      <ellipse cx="440" cy="259" rx="22" ry="13" fill={url('duck')} />
                      <circle cx="452" cy="241" r="11" fill={url('duck')} />
                      <path d="M461 239 L 473 242 L 461 246 Z" fill={C.coral} strokeLinejoin="round" />
                      <path d="M461 243 L 470 243.5" stroke="#d66f58" strokeWidth="1" strokeLinecap="round" />
                      <circle cx="455" cy="238" r="2" fill={C.espresso} />
                      <circle cx="455.7" cy="237.3" r="0.7" fill="#fff" />
                      <path d="M427 255 C 433 250 444 252 447 259 C 440 263 432 262 427 255 Z" fill="#d99a2b" />
                      <ellipse cx="446" cy="235" rx="3.6" ry="2" fill="#fff" opacity="0.55" transform="rotate(-30 446 235)" />
                      <path d="M432 256.5 Q 436 258.5 441 257.5 M434 260 Q 438 261.5 443 260.5" stroke="#c4831f" strokeWidth="1" strokeLinecap="round" fill="none" />
                      <path d="M420 265 Q 440 272 461 264" stroke="#d99a2b" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" fill="none" />
                      <path d="M449 231 Q 450 225 454 224 Q 452 228 453 231" fill="#f2c34f" />
                      <ellipse cx="449.5" cy="245.5" rx="3" ry="1.8" fill={C.coral} opacity="0.45" />
                      <circle cx="465" cy="240.6" r="0.6" fill="#c25e48" />
                    </g>
                  </g>
                  <g data-squeak stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M478 232 l 7 -5" opacity="0" />
                    <path d="M480 241 l 8 0" opacity="0" />
                    <path d="M478 250 l 7 5" opacity="0" />
                  </g>
                </g>
              </g>

              {/* clawfoot tub */}
              <path d="M188 392 C 190 410 184 420 176 428 H214 C 208 420 206 408 210 392 Z" fill={C.walnut} />
              <path d="M440 392 C 444 408 442 420 434 428 H472 C 466 420 462 408 462 392 Z" fill={C.walnut} />
              <path d="M196 398 C 198 410 194 418 190 424 M450 398 C 452 410 450 418 446 424" stroke="#8a5e38" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d={TUB} fill={url('tubBody')} />
              <path d="M160 300 C 168 350 200 388 246 390 H404 C 450 388 484 352 490 300 C 470 340 440 366 400 368 H250 C 210 366 178 340 160 300 Z" fill={C.wheatDeep} opacity="0.3" />
              <g clipPath={url('tub')}>
                <rect className="cta-shine" x="70" y="280" width="46" height="130" fill={url('shine')} transform="skewX(-18)" opacity="0.7" />
              </g>
              <path d="M182 308 C 188 332 202 350 222 360" stroke="#fff" strokeOpacity="0.85" strokeWidth="6" strokeLinecap="round" fill="none" />
              <rect x="138" y="276" width="374" height="20" rx="10" fill={url('rim')} />
              <rect x="150" y="278" width="350" height="3" rx="1.5" fill="#fff" opacity="0.9" />
              <rect x="146" y="292" width="358" height="5" rx="2.5" fill={C.wheatDeep} opacity="0.6" />
              <path d="M492 278 V238 C 492 220 476 214 462 222" stroke={C.walnut} strokeWidth="9" strokeLinecap="round" fill="none" />
              <path d="M489 270 V240 C 489 228 480 224 472 226" stroke="#a4744a" strokeWidth="2" strokeLinecap="round" fill="none" />
              <circle cx="504" cy="252" r="6" fill={C.walnut} />
              <circle cx="502.5" cy="250.5" r="1.8" fill="#a4744a" />
              <circle className="cta-drip" cx="460" cy="232" r="3" fill="#fff" />
            </g>

            {/* pup's paws on the rim, in front of everything */}
            <g data-s="paw">
              {[266, 334].map((x) => (
                <g key={x}>
                  <ellipse cx={x} cy="286" rx="16" ry="2.6" fill={C.espresso} opacity="0.14" />
                  <path d={`M${x - 16} 284 C ${x - 17} 270 ${x - 9} 264 ${x} 264 C ${x + 9} 264 ${x + 17} 270 ${x + 16} 284 Z`} fill={url('head')} />
                  {/* toes curling over the rim, with little claws */}
                  <path d={`M${x - 16} 283 Q ${x - 11} 288.5 ${x - 5.5} 283.5 Q ${x} 289 ${x + 5.5} 283.5 Q ${x + 11} 288.5 ${x + 16} 283 Z`} fill={C.toffee} />
                  <path d={`M${x - 11} 286.6 q 0.5 1.2 -0.3 2 M${x} 287.2 q 0.5 1.2 -0.3 2 M${x + 11} 286.6 q 0.5 1.2 -0.3 2`} stroke="#4a2f19" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" fill="none" />
                  <path d={`M${x - 12} 270 Q ${x} 265 ${x + 12} 270`} stroke="#c99459" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
                  <path d={`M${x - 5.5} 274 V284 M${x + 5.5} 274 V284`} stroke={C.walnut} strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx={x - 8} cy={266} r={5.5} fill={url('foam')} />
                  <circle cx={x + 7} cy={263} r={4} fill={url('foam')} />
                </g>
              ))}
            </g>

            {/* sponge for the click-to-scrub */}
            <g data-sponge opacity="0">
              <rect x="282" y="118" width="40" height="24" rx="9" fill={C.honey} />
              <rect x="282" y="118" width="40" height="9" rx="4.5" fill="#f3c47c" />
              <g fill="#c4863a" opacity="0.6">
                <circle cx="292" cy="133" r="1.6" /><circle cx="304" cy="136" r="1.3" /><circle cx="313" cy="131" r="1.5" /><circle cx="298" cy="129" r="1" />
              </g>
            </g>

            {/* shake droplets and scrub bubbles (GSAP) */}
            <g data-splash fill="#fff">
              {Array.from({ length: 8 }, (_, i) => <circle key={i} cx="300" cy="196" r={3 + (i % 3) * 0.8} opacity="0" />)}
            </g>
            <g data-burst>
              {Array.from({ length: 8 }, (_, i) => (
                <g key={i} opacity="0"><Bubble cx={300} cy={150} r={6 + (i % 4) * 1.6} fill={url('bub')} /></g>
              ))}
            </g>
          </g>

          {/* ---------- tuxedo cat on a stack of towels ---------- */}
          <g data-depth="0.65">
            <g data-s="cat">
              <rect x="26" y="404" width="116" height="34" rx="11" fill={C.coral} />
              <rect x="26" y="417" width="116" height="6" fill={C.cream} opacity="0.6" />
              <path d="M134 408 V434 M138 410 V432" stroke="#f7b3a3" strokeWidth="1.6" strokeLinecap="round" />
              <rect x="34" y="376" width="100" height="30" rx="10" fill={C.cream} />
              <rect x="34" y="388" width="100" height="5" fill={C.wheatDeep} opacity="0.8" />
              <path d="M126 380 V402 M130 382 V400" stroke={C.wheatDeep} strokeWidth="1.6" strokeLinecap="round" />
              <rect x="40" y="352" width="88" height="26" rx="9" fill={C.wheat} />
              <rect x="40" y="362" width="88" height="5" fill={C.coral} opacity="0.7" />
              <rect x="40" y="352" width="88" height="6" rx="3" fill="#fff" opacity="0.35" />
              <g data-cat-body>
                <g className="cta-cat-tail">
                  <path d="M110 352 C 138 346 150 320 140 302 C 134 292 124 296 128 304" stroke="#4d3727" strokeWidth="13" strokeLinecap="round" opacity="0.45" fill="none" />
                  <path d="M110 352 C 138 346 150 320 140 302 C 134 292 124 296 128 304" stroke={C.espresso} strokeWidth="10" strokeLinecap="round" fill="none" />
                  <path d="M128 344 C 140 336 146 322 143 308" stroke="#6a4a35" strokeWidth="2" strokeLinecap="round" opacity="0.6" fill="none" />
                  <path d="M131 297 C 128 298 126 301 128 304" stroke={C.cream} strokeWidth="10" strokeLinecap="round" fill="none" />
                </g>
                <g data-breathe>
                  <path d="M54 356 C 50 316 62 288 86 282 C 110 288 122 316 118 356 Z" fill={url('cat')} />
                  {/* haunches and a rim of window light */}
                  <path d="M57 352 C 54 338 60 326 69 323 M115 352 C 118 338 112 326 103 323" stroke="#0d0805" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" fill="none" />
                  <path d="M114 348 C 118 326 110 300 94 289" stroke="#7a5a44" strokeWidth="2" strokeLinecap="round" opacity="0.55" fill="none" />
                </g>
                <ellipse cx="62" cy="354" rx="11" ry="5.5" fill={C.espresso} />
                <ellipse cx="110" cy="354" rx="11" ry="5.5" fill={C.espresso} />
                <ellipse cx="58.5" cy="355.6" rx="7" ry="3.3" fill={C.cream} />
                <ellipse cx="113.5" cy="355.6" rx="7" ry="3.3" fill={C.cream} />
                <rect x="70" y="314" width="13" height="40" rx="6.5" fill={C.espresso} />
                <ellipse cx="76.5" cy="353" rx="8" ry="5" fill={C.cream} />
                <path d="M73.5 352.5 v 3 M79.5 352.5 v 3 M56 355 v 2.6 M61 355 v 2.6 M111 355 v 2.6 M116 355 v 2.6" stroke={C.wheatDeep} strokeWidth="1" strokeLinecap="round" />
                <g data-swat>
                  <rect x="94" y="304" width="12" height="46" rx="6" fill={C.espresso} />
                  <ellipse cx="100" cy="350" rx="8" ry="5" fill={C.cream} />
                  <g fill={C.coral}>
                    <circle cx="97" cy="351" r="1.3" />
                    <circle cx="100" cy="352.4" r="1.3" />
                    <circle cx="103" cy="351" r="1.3" />
                    <ellipse cx="100" cy="348" rx="3" ry="1.8" />
                  </g>
                </g>
                <g data-breathe>
                  {/* chest fluff with a scalloped edge */}
                  <path d="M68 334 C 66 312 76 297 86 293 C 96 297 106 312 104 334 Q 100 338 97 336 Q 93 341 89 338 Q 86 342 83 338 Q 79 341 75 336 Q 72 338 68 334 Z" fill={C.cream} />
                  <path d="M78 312 Q 86 318 94 312 M80 324 Q 86 329 92 324 M74 304 q 3 3 6 3 M98 304 q -3 3 -6 3" stroke={C.wheatDeep} strokeWidth="1.6" strokeLinecap="round" fill="none" />
                </g>
                <ellipse cx="86" cy="289" rx="18" ry="4" fill="#0d0805" opacity="0.25" />
                <path d="M66 286 Q 86 296 106 286" stroke={C.coral} strokeWidth="4.5" strokeLinecap="round" fill="none" />
                <g data-bell>
                  <circle cx="86" cy="296" r="4.2" fill={C.honey} stroke="#b9802f" strokeWidth="1" />
                  <path d="M83.4 297 H 88.6" stroke="#9c6a26" strokeWidth="1" strokeLinecap="round" />
                  <circle cx="84.8" cy="294.6" r="1" fill="#fff" opacity="0.7" />
                </g>
                <g data-cat-head>
                  <path d="M62 248 L 60 208 L 84 228 Z" fill={C.espresso} strokeLinejoin="round" />
                  <path d="M66 240 L 65 216 L 80 229 Z" fill={C.coral} opacity="0.8" />
                  <path d="M66 232 L 70 226 M67 238 L 72 233" stroke={C.cream} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
                  <g className="cta-cat-ear">
                    <path d="M110 248 L 112 208 L 88 228 Z" fill={C.espresso} strokeLinejoin="round" />
                    <path d="M106 240 L 107 216 L 92 229 Z" fill={C.coral} opacity="0.8" />
                    <path d="M106 232 L 102 226 M105 238 L 100 233" stroke={C.cream} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
                  </g>
                  <path d={CAT_HEAD} fill={url('cat')} />
                  <path d="M80 236 l 1.5 5 M86 234 v 5 M92 236 l -1.5 5" stroke="#5a4231" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
                  <path d="M86 240 C 78 252 71 264 73 274 C 78 283 94 283 99 274 C 101 264 94 252 86 240 Z" fill={C.cream} />
                  <path d="M76 274 C 79 279 84 279 86 277 C 88 279 93 279 96 274 M82.5 280.5 Q 86 283 89.5 280.5" stroke="#d9c6a8" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                  <g fill="#c9b7a0">
                    <circle cx="78.5" cy="271" r="0.8" /><circle cx="80.5" cy="274" r="0.8" /><circle cx="77" cy="274.5" r="0.7" />
                    <circle cx="93.5" cy="271" r="0.8" /><circle cx="91.5" cy="274" r="0.8" /><circle cx="95" cy="274.5" r="0.7" />
                  </g>
                  <path d="M70 246 Q 64 240 63 233 M102 246 Q 108 240 109 233" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.6" fill="none" />
                  <g data-cat-eyes>
                    <g className="cta-blink-cat">
                      {[73, 99].map((x, i) => (
                        <g key={x}>
                          <ellipse cx={x} cy="256" rx="6.8" ry="7.2" fill={url('catIris')} stroke="#120b06" strokeWidth="1" />
                          <ellipse cx={x} cy="256" rx="5.3" ry="5.7" fill="none" stroke="#8f9a3e" strokeWidth="0.8" opacity="0.6" />
                          <g data-cat-pupil>
                            <ellipse data-cat-slit cx={x + 1.6} cy="254.5" rx="2.2" ry="5.4" fill="#120b06" />
                            <circle cx={x + 3.2} cy="252" r="1.3" fill="#fff" />
                            <circle cx={x - 2.4} cy="259.4" r="0.7" fill="#fff" opacity="0.7" />
                          </g>
                          {/* upper lid shadow and a little flick at the outer corner */}
                          <path d={`M${x - 6.6} 254 Q ${x} 247 ${x + 6.6} 254 Q ${x} 250.6 ${x - 6.6} 254 Z`} fill="#120b06" opacity="0.35" />
                          <path d={i ? `M${x + 6.6} 254.5 l 3 -2` : `M${x - 6.6} 254.5 l -3 -2`} stroke="#120b06" strokeWidth="1.2" strokeLinecap="round" />
                        </g>
                      ))}
                    </g>
                  </g>
                  <path d="M82 267.5 Q 86 265.8 90 267.5 Q 89.6 270.6 86 272.6 Q 82.4 270.6 82 267.5 Z" fill={C.coral} />
                  <ellipse cx="84.6" cy="267.7" rx="1.3" ry="0.6" fill="#fff" opacity="0.6" />
                  <path d="M86 272.6 Q 82 277 78 274 M86 272.6 Q 90 277 94 274" stroke={C.espresso} strokeWidth="1.6" strokeLinecap="round" fill="none" />
                  <g data-whisker="l">
                    <path d="M73 269 Q 58 262 44 263 M73 272 Q 58 272 45 277 M74 275 Q 62 279 51 286" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  </g>
                  <g data-whisker="r">
                    <path d="M99 269 Q 114 262 128 263 M99 272 Q 114 272 127 277 M98 275 Q 110 279 121 286" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  </g>
                </g>
              </g>
              <g data-target>
                <g className="cta-target">
                  <Bubble cx={130} cy={262} r={10} fill={url('bub')} />
                </g>
              </g>
              <g data-pop opacity="0" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                <path d="M130 246 V240 M142 250 L147 245 M146 262 H152 M142 274 L147 279 M118 250 L113 245 M114 262 H108" />
              </g>
            </g>
          </g>

          {/* ---------- front: rising bubbles and sparkles ---------- */}
          <g data-depth="1">
            {BUBBLES.map(([x, y, r, dx, d, t]) => (
              <g key={`${x}-${y}`} className="cta-bub" style={{ '--bx': `${dx}px`, '--bd': `${d}s`, '--bt': `${t}s` } as CSSProperties}>
                {/* Wobble only on the bigger bubbles; the small ones just rise */}
                <g className={r >= 9 ? 'cta-wobble' : undefined} style={{ '--wd': `${-d}s` } as CSSProperties}>
                  <Bubble cx={x} cy={y} r={r} fill={url('bub')} />
                </g>
              </g>
            ))}
            {SPARKLES.map(([x, y, s, d]) => (
              <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
                <path className="cta-twinkle" d={STAR} fill="#fff" style={{ '--tw': `${d}s` } as CSSProperties} />
              </g>
            ))}
          </g>
        </svg>

        {/* Hand-written note */}
        <p
          data-s="note"
          className="cta-note hand pointer-events-none absolute right-[2%] top-[3%] rounded-2xl bg-cream px-3.5 py-1.5 text-lg leading-tight text-espresso shadow-[var(--shadow-lift)] sm:text-xl md:top-[6%]"
          aria-hidden="true"
        >
          Bubble bath, anyone?
        </p>

        {/* Give the pup a scrub */}
        <button
          type="button"
          onClick={onScrub}
          aria-label="Give the pup in the bath a scrub"
          className="absolute left-[40%] top-[28%] h-[25%] w-[27%] cursor-pointer rounded-[45%] outline-none focus-visible:ring-4 focus-visible:ring-espresso/60"
          data-dog-btn
        />
        <span className="sr-only" aria-live="polite">{live}</span>
      </div>
    </div>
  );
}
