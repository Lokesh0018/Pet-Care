import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap, ScrollTrigger } from '@/animations/gsapConfig';
import { replay } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { C } from '@/components/footer/FooterPets';
import { cn } from '@/lib/cn';

const DUCK = '#f2c34f';
const DUCK_DEEP = '#dba33a';
const FOAM_SHADE = '#eadcc6';
const CAT_EYE = '#cdd67a';

type Circle = [cx: number, cy: number, r: number];
const BACK_FOAM: Circle[] = [[176, 268, 16], [200, 258, 20], [232, 252, 22], [262, 250, 18], [340, 248, 20], [372, 252, 24], [405, 256, 20], [438, 260, 22], [468, 266, 18], [490, 274, 12]];
const FRONT_FOAM: Circle[] = [[164, 284, 14], [190, 279, 19], [222, 275, 21], [256, 271, 23], [292, 268, 24], [328, 268, 24], [362, 271, 22], [394, 275, 20], [424, 278, 20], [454, 280, 18], [482, 284, 14]];
const HAT: Circle[] = [[300, 148, 17], [283, 154, 11], [318, 153, 12], [296, 134, 9], [309, 138, 7]];
// Rising bubbles: cx, cy, r, sideways drift, delay (s), duration (s)
const BUBBLES: [number, number, number, number, number, number][] = [
  [214, 246, 7, 10, 0, 5.2], [246, 240, 11, -14, 1.1, 6], [268, 244, 5, 8, 2.6, 4.6], [352, 238, 9, 12, 0.5, 5.6],
  [384, 242, 6, -10, 2, 4.8], [410, 244, 12, -16, 3.3, 6.4], [446, 246, 7, 12, 1.6, 5], [470, 250, 5, -8, 4, 4.4], [232, 250, 4, -6, 3.8, 4.2],
];
const DROPS: [number, number, number][] = [[-16, -14, 0], [-22, -2, 0.4], [-8, -24, 0.8]];

function Foam({ circles }: { circles: Circle[] }) {
  return (
    <>
      <g fill={FOAM_SHADE}>{circles.map(([x, y, r]) => <circle key={`s${x}`} cx={x} cy={y + 3} r={r} />)}</g>
      <g fill="#fff">{circles.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
    </>
  );
}

function Bubble({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="#fff" fillOpacity="0.28" stroke="#fff" strokeWidth="1.6" />
      <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={Math.max(1.2, r * 0.22)} fill="#fff" opacity="0.9" />
    </>
  );
}

/**
 * Illustrated bath-time scene for the booking CTA: a pup in a foamy clawfoot tub, rising bubbles,
 * a bobbing rubber duck and a tuxedo cat on a towel stack who swats at a bubble now and then.
 * The pup shakes when the Schedule button is hovered or focused, and can be "scrubbed" with a click.
 */
export function BathScene({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const scrub = useRef<() => void>(() => {});
  const [live, setLive] = useState('');
  const liveTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(liveTimer.current), []);

  useGsap(root, (c, el) => {
    let happyTimer = 0;
    const happy = () => {
      el.classList.add('is-happy');
      window.clearTimeout(happyTimer);
      happyTimer = window.setTimeout(() => el.classList.remove('is-happy'), 1800);
    };
    scrub.current = happy;
    if (c.reduced) return () => window.clearTimeout(happyTimer);

    // Entrance (replays on every pass, like the rest of the page)
    gsap
      .timeline({ scrollTrigger: replay(el, 'top 85%'), defaults: { ease: 'expo.out' } })
      .from('[data-s="wall"]', { scale: 0.85, autoAlpha: 0, transformOrigin: '50% 100%', duration: 1 })
      .from('[data-s="shelf"] > *', { y: -30, autoAlpha: 0, stagger: 0.07, duration: 0.6, ease: 'back.out(2)' }, 0.25)
      .from('[data-s="tub"]', { y: 70, autoAlpha: 0, duration: 1 }, 0.15)
      .from('[data-s="dog"]', { y: 95, duration: 1.1, ease: 'back.out(1.4)' }, 0.55)
      .from('[data-s="paw"]', { scale: 0, transformOrigin: '50% 100%', duration: 0.5, ease: 'back.out(2.4)' }, 1.15)
      .from('[data-s="duck"]', { y: -140, rotation: -40, autoAlpha: 0, duration: 0.9, ease: 'bounce.out' }, 0.9)
      .from('[data-s="cat"]', { x: -70, y: -30, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.8)
      .from('[data-s="note"]', { scale: 0, rotation: -12, autoAlpha: 0, duration: 0.7, ease: 'back.out(2)' }, 1.3);

    const q = gsap.utils.selector(el);
    const shaker = q('[data-dog-shake]');
    const splash = q('[data-splash] circle');
    const burstBubbles = q('[data-burst] g');

    // The pup shakes off the foam: quick head wiggle, droplets fly
    let busy = false;
    const shake = () => {
      if (busy) return;
      busy = true;
      gsap
        .timeline({ onComplete: () => { busy = false; } })
        .to(shaker, { rotation: -9, svgOrigin: '300 246', duration: 0.07, ease: 'sine.inOut' })
        .to(shaker, { rotation: 9, svgOrigin: '300 246', duration: 0.08, ease: 'sine.inOut', yoyo: true, repeat: 5 })
        .to(shaker, { rotation: 0, svgOrigin: '300 246', duration: 0.3, ease: 'back.out(2)' })
        .fromTo(
          splash,
          { x: 0, y: 0, scale: 1, opacity: 1 },
          {
            x: (i: number) => Math.cos(((-165 + i * 21) * Math.PI) / 180) * gsap.utils.random(55, 85),
            y: (i: number) => Math.sin(((-165 + i * 21) * Math.PI) / 180) * gsap.utils.random(45, 70) + 26,
            scale: 0.5,
            opacity: 0,
            duration: 0.75,
            ease: 'power2.out',
            stagger: 0.02,
          },
          0.08,
        );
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
    scrub.current = () => {
      happy();
      shake();
      burst();
    };

    // The cat eyes up a drifting bubble and swats it
    const loops = [
      gsap
        .timeline({ repeat: -1, repeatDelay: 4, delay: 3, paused: true })
        .to(q('[data-cat-head]'), { rotation: 10, svgOrigin: '86 280', duration: 0.5, ease: 'power2.inOut' })
        .to(q('[data-swat]'), { rotation: -144, svgOrigin: '100 304', duration: 0.2, ease: 'power3.out' }, '+=0.35')
        .to(q('[data-target]'), { scale: 1.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.18, ease: 'power2.out' }, '<0.12')
        .fromTo(q('[data-pop]'), { opacity: 1, scale: 0.5, svgOrigin: '130 262' }, { opacity: 0, scale: 1.3, svgOrigin: '130 262', duration: 0.4 }, '<')
        .to(q('[data-swat]'), { rotation: 0, svgOrigin: '100 304', duration: 0.45, ease: 'back.out(1.6)' }, '+=0.05')
        .to(q('[data-cat-head]'), { rotation: 0, svgOrigin: '86 280', duration: 0.6, ease: 'power2.inOut' }, '<')
        .set(q('[data-target]'), { scale: 0, opacity: 1 }, '+=0.6')
        .to(q('[data-target]'), { scale: 1, duration: 0.8, ease: 'back.out(2)' }),
      gsap.timeline({ repeat: -1, repeatDelay: 7.5, delay: 5, paused: true }).add(() => shake()),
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
    return () => {
      window.clearTimeout(happyTimer);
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
        <svg viewBox="0 0 560 448" className="block h-auto w-full" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id="cta-arch-clip">
              <path d="M72 446 V230 A208 208 0 0 1 488 230 V446 Z" />
            </clipPath>
          </defs>

          {/* Tiled bathroom wall in an arch */}
          <g data-s="wall">
            <path d="M72 446 V230 A208 208 0 0 1 488 230 V446 Z" fill={C.cream} fillOpacity="0.3" />
            <g clipPath="url(#cta-arch-clip)" stroke={C.cream} strokeOpacity="0.4" strokeWidth="1.5">
              {Array.from({ length: 11 }, (_, i) => <path key={`r${i}`} d={`M72 ${60 + i * 38} H488`} />)}
              {Array.from({ length: 11 }, (_, i) => <path key={`c${i}`} d={`M${98 + i * 38} 0 V446`} />)}
            </g>
            <path d="M72 446 V230 A208 208 0 0 1 488 230 V446" fill="none" stroke={C.cream} strokeOpacity="0.6" strokeWidth="4" />
          </g>

          {/* Shelf with grooming bottles */}
          <g data-s="shelf">
            <rect x="96" y="176" width="110" height="8" rx="4" fill={C.walnut} />
            <g>
              <rect x="106" y="138" width="22" height="38" rx="7" fill={C.coral} />
              <rect x="111" y="128" width="12" height="11" rx="3" fill={C.walnut} />
              <rect x="110" y="151" width="14" height="12" rx="3" fill={C.cream} opacity="0.85" />
            </g>
            <g>
              <rect x="138" y="146" width="22" height="30" rx="6" fill={C.cream} />
              <rect x="145" y="137" width="8" height="10" rx="2" fill={C.walnut} />
              <path d="M149 137 V131 H161" stroke={C.walnut} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx="149" cy="162" r="4.5" fill={C.honey} />
            </g>
            <g>
              <rect x="170" y="154" width="28" height="22" rx="6" fill={C.wheat} />
              <rect x="168" y="148" width="32" height="8" rx="3" fill={C.toffee} />
            </g>
          </g>

          {/* Floor shadow + bath mat */}
          <ellipse cx="322" cy="436" rx="192" ry="11" fill={C.espresso} opacity="0.16" />
          <rect x="178" y="426" width="292" height="16" rx="8" fill={C.coral} />
          <path d="M210 426 V442 M250 426 V442 M290 426 V442 M330 426 V442 M370 426 V442 M410 426 V442 M450 426 V442" stroke={C.cream} strokeOpacity="0.5" strokeWidth="6" />

          {/* Tuxedo cat on a stack of towels */}
          <g data-s="cat">
            <rect x="26" y="404" width="116" height="34" rx="11" fill={C.coral} />
            <rect x="26" y="417" width="116" height="6" fill={C.cream} opacity="0.6" />
            <rect x="34" y="376" width="100" height="30" rx="10" fill={C.cream} />
            <rect x="34" y="388" width="100" height="5" fill={C.wheatDeep} opacity="0.8" />
            <rect x="40" y="352" width="88" height="26" rx="9" fill={C.wheat} />
            <rect x="40" y="362" width="88" height="5" fill={C.coral} opacity="0.7" />
            <path className="cta-cat-tail" d="M110 352 C 138 346 150 320 140 302 C 134 292 124 296 128 304" stroke={C.espresso} strokeWidth="10" strokeLinecap="round" fill="none" />
            <path d="M54 356 C 50 316 62 288 86 282 C 110 288 122 316 118 356 Z" fill={C.espresso} />
            <ellipse cx="62" cy="354" rx="11" ry="5.5" fill={C.espresso} />
            <ellipse cx="110" cy="354" rx="11" ry="5.5" fill={C.espresso} />
            <rect x="70" y="314" width="13" height="40" rx="6.5" fill={C.espresso} />
            <ellipse cx="76.5" cy="353" rx="8" ry="5" fill={C.cream} />
            <g data-swat>
              <rect x="94" y="304" width="12" height="46" rx="6" fill={C.espresso} />
              <ellipse cx="100" cy="350" rx="8" ry="5" fill={C.cream} />
              <g fill={C.coral}>
                <circle cx="97" cy="351" r="1.3" />
                <circle cx="100" cy="352.4" r="1.3" />
                <circle cx="103" cy="351" r="1.3" />
              </g>
            </g>
            <path d="M68 334 C 66 312 76 297 86 293 C 96 297 106 312 104 334 C 97 341 75 341 68 334 Z" fill={C.cream} />
            <path d="M78 312 Q 86 318 94 312 M80 324 Q 86 329 92 324" stroke={C.wheatDeep} strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <g data-cat-head>
              <path d="M62 248 L 60 208 L 84 228 Z" fill={C.espresso} strokeLinejoin="round" />
              <path d="M66 240 L 65 216 L 80 229 Z" fill={C.coral} opacity="0.8" />
              <g className="cta-cat-ear">
                <path d="M110 248 L 112 208 L 88 228 Z" fill={C.espresso} strokeLinejoin="round" />
                <path d="M106 240 L 107 216 L 92 229 Z" fill={C.coral} opacity="0.8" />
              </g>
              <ellipse cx="86" cy="256" rx="32" ry="28" fill={C.espresso} />
              <path d="M86 240 C 78 252 71 264 73 274 C 78 283 94 283 99 274 C 101 264 94 252 86 240 Z" fill={C.cream} />
              <g className="cta-blink-cat">
                <ellipse cx="73" cy="256" rx="6.5" ry="7" fill={CAT_EYE} />
                <ellipse cx="99" cy="256" rx="6.5" ry="7" fill={CAT_EYE} />
                <ellipse cx="74.8" cy="254" rx="2.4" ry="5.4" fill={C.espresso} />
                <ellipse cx="100.8" cy="254" rx="2.4" ry="5.4" fill={C.espresso} />
                <circle cx="76.4" cy="251.4" r="1.3" fill={C.cream} />
                <circle cx="102.4" cy="251.4" r="1.3" fill={C.cream} />
              </g>
              <path d="M82.5 268 L 89.5 268 L 86 272 Z" fill={C.coral} strokeLinejoin="round" />
              <path d="M86 272 Q 82 277 78 274 M86 272 Q 90 277 94 274" stroke={C.espresso} strokeWidth="1.6" strokeLinecap="round" fill="none" />
              <path d="M72 270 L 46 264 M72 274 L 46 280 M100 270 L 120 264 M100 274 L 120 280" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.2" strokeLinecap="round" />
            </g>
            <g data-target>
              <g className="cta-target">
                <Bubble cx={130} cy={262} r={10} />
              </g>
            </g>
            <g data-pop opacity="0" stroke="#fff" strokeWidth="2" strokeLinecap="round">
              <path d="M130 246 V240 M142 250 L147 245 M146 262 H152 M142 274 L147 279 M118 250 L113 245 M114 262 H108" />
            </g>
          </g>

          {/* Tub, foam, pup and duck */}
          <g data-s="tub">
            <ellipse cx="325" cy="284" rx="176" ry="14" fill="#efe2cf" />
            <g className="cta-foam"><Foam circles={BACK_FOAM} /></g>
            <g className="cta-tail">
              <path d="M206 262 C 200 244 188 232 186 214 C 185 204 196 200 199 210 C 202 226 214 240 222 258 Z" fill={C.toffee} />
              <path d="M186 214 C 185 204 196 200 199 210 C 196 212 190 214 186 214 Z" fill={C.wheat} />
            </g>
            <g fill="#fff">
              {DROPS.map(([dx, dy, d]) => (
                <circle key={d} className="cta-drop" cx="191" cy="204" r="2.6" style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--dd': `${d}s` } as CSSProperties} />
              ))}
            </g>

            <g data-s="dog">
              <g data-dog-shake>
                <g className="cta-bob">
                  <g className="cta-ear-l"><path d="M258 166 C 232 162 222 192 228 224 C 231 238 248 238 252 224 C 258 204 266 182 258 166 Z" fill={C.walnut} /></g>
                  <g className="cta-ear-r"><path d="M342 166 C 368 162 378 192 372 224 C 369 238 352 238 348 224 C 342 204 334 182 342 166 Z" fill={C.walnut} /></g>
                  <ellipse cx="300" cy="196" rx="52" ry="47" fill={C.toffee} />
                  <ellipse cx="280" cy="172" rx="15" ry="7" fill={C.cream} opacity="0.14" transform="rotate(-24 280 172)" />
                  <path d="M300 150 C 292 166 291 186 295 202 L 305 202 C 309 186 308 166 300 150 Z" fill={C.wheat} opacity="0.92" />
                  <g fill={FOAM_SHADE}>{HAT.map(([x, y, r]) => <circle key={x} cx={x} cy={y + 3} r={r} />)}</g>
                  <g fill="#fff">{HAT.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
                  <path className="cta-brows" d="M270 180 Q 279 174 288 180 M312 180 Q 321 174 330 180" stroke={C.walnut} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                  <g className="cta-open-eyes">
                    <g className="cta-blink">
                      <circle cx="279" cy="193" r="8.5" fill={C.cream} />
                      <circle cx="321" cy="193" r="8.5" fill={C.cream} />
                      <circle cx="279" cy="192" r="5.8" fill={C.walnut} />
                      <circle cx="321" cy="192" r="5.8" fill={C.walnut} />
                      <circle cx="279" cy="192" r="3.8" fill={C.espresso} />
                      <circle cx="321" cy="192" r="3.8" fill={C.espresso} />
                      <circle cx="281.3" cy="189.6" r="1.8" fill={C.cream} />
                      <circle cx="323.3" cy="189.6" r="1.8" fill={C.cream} />
                    </g>
                  </g>
                  <path className="cta-happy-eyes" d="M271 196 Q 279 186 287 196 M313 196 Q 321 186 329 196" stroke={C.espresso} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                  <ellipse cx="300" cy="219" rx="29" ry="20" fill={C.wheat} />
                  <g fill="#b98e5c">
                    <circle cx="283" cy="217" r="1.2" /><circle cx="287" cy="222" r="1.2" /><circle cx="317" cy="217" r="1.2" /><circle cx="313" cy="222" r="1.2" />
                  </g>
                  <g className="cta-blush" fill={C.coral}>
                    <ellipse cx="262" cy="211" rx="8" ry="5" />
                    <ellipse cx="338" cy="211" rx="8" ry="5" />
                  </g>
                  <g className="cta-tongue">
                    <path d="M294 226 Q 294 240 300 240 Q 306 240 306 226 Z" fill={C.coral} />
                    <path d="M300 229 V236" stroke="#d0705a" strokeWidth="1.4" strokeLinecap="round" />
                  </g>
                  <path d="M291 208 Q 300 202 309 208 Q 307 217 300 218 Q 293 217 291 208 Z" fill={C.espresso} />
                  <ellipse cx="296" cy="207.5" rx="2.8" ry="1.4" fill={C.cream} opacity="0.45" />
                  <path d="M300 218 V223 M300 223 Q 293 230 287 225 M300 223 Q 307 230 313 225" stroke={C.espresso} strokeWidth="2.4" strokeLinecap="round" fill="none" />
                </g>
              </g>
            </g>

            <g className="cta-foam" style={{ animationDelay: '-2s' }}><Foam circles={FRONT_FOAM} /></g>

            <g data-s="duck">
              <g className="cta-duck">
                <path d="M418 254 L 411 247 L 421 250 Z" fill={DUCK_DEEP} />
                <ellipse cx="440" cy="259" rx="22" ry="13" fill={DUCK} />
                <circle cx="452" cy="241" r="11" fill={DUCK} />
                <path d="M461 239 L 473 242 L 461 246 Z" fill={C.coral} strokeLinejoin="round" />
                <circle cx="455" cy="238" r="1.9" fill={C.espresso} />
                <path d="M427 255 C 433 250 444 252 447 259 C 440 263 432 262 427 255 Z" fill={DUCK_DEEP} />
              </g>
            </g>

            {/* Clawfoot tub */}
            <path d="M188 392 C 190 410 184 420 176 428 H214 C 208 420 206 408 210 392 Z" fill={C.walnut} />
            <path d="M440 392 C 444 408 442 420 434 428 H472 C 466 420 462 408 462 392 Z" fill={C.walnut} />
            <path d="M150 290 H500 C 500 352 468 398 408 398 H242 C 182 398 150 352 150 290 Z" fill={C.cream} />
            <path d="M160 300 C 168 350 200 388 246 390 H404 C 450 388 484 352 490 300 C 470 340 440 366 400 368 H250 C 210 366 178 340 160 300 Z" fill={C.wheatDeep} opacity="0.35" />
            <path d="M182 308 C 188 332 202 350 222 360" stroke="#fff" strokeOpacity="0.8" strokeWidth="6" strokeLinecap="round" fill="none" />
            <rect x="138" y="276" width="374" height="20" rx="10" fill="#fffaf3" />
            <rect x="146" y="292" width="358" height="5" rx="2.5" fill={C.wheatDeep} opacity="0.6" />
            <path d="M492 278 V238 C 492 220 476 214 462 222" stroke={C.walnut} strokeWidth="9" strokeLinecap="round" fill="none" />
            <circle cx="504" cy="252" r="6" fill={C.walnut} />
            <circle className="cta-drip" cx="460" cy="232" r="3" fill="#fff" />
          </g>

          {/* Pup's paw on the rim, in front of everything */}
          <g data-s="paw">
            {[266, 334].map((x) => (
              <g key={x}>
                <path d={`M${x - 16} 284 C ${x - 17} 270 ${x - 9} 264 ${x} 264 C ${x + 9} 264 ${x + 17} 270 ${x + 16} 284 Z`} fill={C.toffee} />
                <path d={`M${x - 5.5} 274 V283 M${x + 5.5} 274 V283`} stroke={C.walnut} strokeWidth="2.2" strokeLinecap="round" />
                <circle cx={x - 8} cy={266} r={5.5} fill="#fff" />
                <circle cx={x + 7} cy={263} r={4} fill="#fff" />
              </g>
            ))}
          </g>

          {/* Shake droplets and scrub bubbles (GSAP) */}
          <g data-splash fill="#fff">
            {Array.from({ length: 8 }, (_, i) => <circle key={i} cx="300" cy="196" r={3 + (i % 3) * 0.8} opacity="0" />)}
          </g>
          <g data-burst>
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} opacity="0"><Bubble cx={300} cy={150} r={6 + (i % 4) * 1.6} /></g>
            ))}
          </g>

          {/* Bubbles drifting up from the foam */}
          {BUBBLES.map(([x, y, r, dx, d, t]) => (
            <g key={`${x}-${y}`} className="cta-bub" style={{ '--bx': `${dx}px`, '--bd': `${d}s`, '--bt': `${t}s` } as CSSProperties}>
              <Bubble cx={x} cy={y} r={r} />
            </g>
          ))}
        </svg>

        {/* Hand-written note */}
        <p
          data-s="note"
          className="hand pointer-events-none absolute right-[2%] top-[3%] rotate-[5deg] rounded-2xl bg-cream px-3.5 py-1.5 text-lg leading-tight text-espresso shadow-[var(--shadow-lift)] sm:text-xl md:top-[6%]"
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
