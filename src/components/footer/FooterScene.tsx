import { useRef, type CSSProperties } from 'react';
import { gsap, ScrollTrigger } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { PawMark } from '@/components/common/PawMark';
import { Ball, Butterfly, C, Kennel, Tree, Tuft, WalkingCat, WalkingDog } from './FooterPets';
import { rnd } from './FooterSky';

const PRINTS = 40;
const DUST = 8;
const fireflies = Array.from({ length: 8 }, (_, i) => ({
  left: 4 + rnd(i + 300) * 92,
  bottom: 30 + rnd(i + 350) * 62,
  t: 6 + rnd(i + 400) * 6,
  d: -rnd(i + 450) * 8,
}));
const tufts = [3, 14, 27, 36, 49, 61, 70, 79, 91, 97];
const flowers: Record<number, string> = { 14: C.coral, 49: C.honey, 79: C.coral };

/**
 * Moonlit hills along the bottom of the footer: a dog chases a bouncing ball across, then a cat strolls
 * the other way (stopping for a moment). Both leave paw prints that fade. Paused while off screen.
 */
export function FooterScene() {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, (c, el) => {
    const track = el.querySelector<HTMLElement>('[data-track]')!;
    const dog = el.querySelector<HTMLElement>('[data-dog]')!;
    const cat = el.querySelector<HTMLElement>('[data-cat]')!;
    const ball = el.querySelector<HTMLElement>('[data-ball]')!;
    const W = () => track.clientWidth;

    if (c.reduced) {
      gsap.set(dog, { x: W() * 0.18, autoAlpha: 1 });
      gsap.set(ball, { x: W() * 0.18 + 150, autoAlpha: 1 });
      gsap.set(cat, { x: W() * 0.66, autoAlpha: 1 });
      cat.classList.add('is-still');
      dog.classList.add('is-still');
      return;
    }

    // Moonrise + hills settle as the footer scrolls into view
    const scrub = () => ({ trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 });
    gsap.fromTo('[data-back]', { yPercent: 26 }, { yPercent: 0, ease: 'none', scrollTrigger: scrub() });
    gsap.fromTo('[data-moon]', { yPercent: 140 }, { yPercent: 0, ease: 'none', scrollTrigger: scrub() });

    // Fading paw prints, reused from a small pool
    const prints = gsap.utils.toArray<HTMLElement>('[data-print]', el);
    let next = 0;
    const stamp = (x: number, dir: 1 | -1, odd: boolean) => {
      const p = prints[next++ % prints.length];
      gsap.killTweensOf(p);
      gsap.set(p, { x, y: odd ? -3 : 2, rotation: dir * 90, autoAlpha: 0.5 });
      gsap.to(p, { autoAlpha: 0, duration: 2.8, delay: 0.5, ease: 'power1.in' });
    };
    // Little dust puffs kicked up behind the running dog
    const dust = gsap.utils.toArray<HTMLElement>('[data-dust]', el);
    let nd = 0;
    const puff = (x: number) => {
      const d = dust[nd++ % dust.length];
      gsap.killTweensOf(d);
      gsap.fromTo(d, { x, y: 0, scale: 0.5, autoAlpha: 0.45 }, { x: x - 16, y: -9, scale: 1.9, autoAlpha: 0, duration: 0.75, ease: 'power2.out' });
    };
    const printer = (walker: HTMLElement, dir: 1 | -1, offset: number, gap: number, onStep?: (x: number, odd: boolean) => void) => {
      let last = Number.NaN;
      let odd = false;
      return () => {
        const x = gsap.getProperty(walker, 'x') as number;
        if (Number.isNaN(last) || Math.abs(x - last) > gap * 4) last = x; // fresh pass: no prints from the jump
        if (Math.abs(x - last) >= gap) {
          last = x;
          odd = !odd;
          stamp(x + offset, dir, odd);
          onStep?.(x + offset, odd);
        }
      };
    };

    gsap.set([dog, cat], { x: -320, autoAlpha: 1 });
    gsap.set(ball, { x: -120, autoAlpha: 1 });
    const bounce = gsap.to('[data-ball-bounce]', { y: -32, duration: 0.36, ease: 'power2.out', yoyo: true, repeat: -1, paused: true });
    const ballShadow = gsap.to('[data-ball-shadow]', { scale: 0.45, autoAlpha: 0.12, duration: 0.36, ease: 'power2.out', yoyo: true, repeat: -1, paused: true });
    const spin = gsap.to('[data-ball-spin]', { rotation: 360, duration: 0.55, ease: 'none', repeat: -1, paused: true });
    const catArt = cat.firstElementChild as HTMLElement;
    const big = () => window.innerWidth >= 640;

    const tl = gsap.timeline({ repeat: -1, repeatRefresh: true, paused: true });
    tl.fromTo(ball, { x: -120 }, { x: () => W() + 320, duration: 6.2, ease: 'none' }, 0)
      .fromTo(dog, { x: -320 }, { x: () => W() + 60, duration: 6.2, ease: 'none', onUpdate: printer(dog, 1, big() ? 40 : 31, 34, (x, odd) => odd && puff(x - 6)) }, 0.25)
      .fromTo(cat, { x: () => W() + 40 }, { x: () => W() * 0.5, duration: 6.5, ease: 'none', onUpdate: printer(cat, -1, big() ? 50 : 38, 24) }, '+=0.8')
      .add(() => catArt.classList.add('is-still'))
      .to({}, { duration: 2.2 })
      .add(() => catArt.classList.remove('is-still'))
      .to(cat, { x: -200, duration: 6.5, ease: 'none', onUpdate: printer(cat, -1, big() ? 50 : 38, 24) })
      .to({}, { duration: 1.6 });

    const loops = [tl, bounce, ballShadow, spin];
    const vis = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => loops.forEach((t) => (s.isActive ? t.play() : t.pause())),
    });
    if (vis.isActive) loops.forEach((t) => t.play());
  });

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none relative h-[104px] sm:h-[128px]">
      {/* Back layer: moon, tree, kennel and the far hill */}
      <div data-back className="absolute inset-0">
        <div data-moon className="absolute bottom-[54%] left-[56%] h-7 w-7 rounded-full bg-wheat/90 shadow-[0_0_40px_12px_rgb(242_223_186/0.14)] sm:h-9 sm:w-9">
          <span className="absolute left-[22%] top-[30%] h-[22%] w-[22%] rounded-full bg-wheat-deep/60" />
          <span className="absolute left-[56%] top-[56%] h-[16%] w-[16%] rounded-full bg-wheat-deep/60" />
        </div>
        <Tree className="absolute bottom-[30%] left-[3%] w-[56px] sm:w-[74px]" />
        <div className="absolute bottom-[38%] right-[6%] w-[62px] sm:w-[84px]">
          <Kennel className="w-full" />
          {[0, 1.2, 2.4].map((d, i) => (
            <span key={i} className="zzz hand absolute left-[62%] top-[36%] text-sm text-wheat" style={{ '--d': `${d}s` } as CSSProperties}>z</span>
          ))}
        </div>
        <svg viewBox="0 0 1440 128" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d="M0 128 L0 74 C 120 44 260 40 380 60 C 520 84 640 86 780 66 C 920 46 1060 38 1200 54 C 1320 68 1400 72 1440 66 L1440 128 Z" fill={C.hill} />
        </svg>
      </div>

      <div className="flit absolute bottom-[64%] left-[10%]">
        <Butterfly className="w-4 sm:w-5" />
      </div>
      {fireflies.map((f, i) => (
        <span
          key={i}
          className="firefly absolute h-1 w-1 rounded-full bg-honey shadow-[0_0_8px_3px_rgb(224_165_79/0.55)]"
          style={{ left: `${f.left}%`, bottom: `${f.bottom}%`, '--t': `${f.t}s`, '--d': `${f.d}s` } as CSSProperties}
        />
      ))}

      {/* Front ground (same colour as the bottom bar, so they read as one) */}
      <svg viewBox="0 0 1440 128" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 128 L0 98 C 240 92 480 102 720 97 C 960 92 1200 101 1440 96 L1440 128 Z" fill={C.ground} />
      </svg>
      {tufts.map((l) => (
        <div key={l} className="absolute bottom-[21%]" style={{ left: `${l}%` }}>
          <Tuft flower={flowers[l]} className="w-4 sm:w-5" />
        </div>
      ))}

      {/* Walkers */}
      <div data-track className="absolute inset-0 overflow-hidden">
        {Array.from({ length: PRINTS }, (_, i) => (
          <span key={i} data-print className="invisible absolute bottom-[9%] left-0 text-wheat/35">
            <PawMark className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
          </span>
        ))}
        {Array.from({ length: DUST }, (_, i) => (
          <span key={i} data-dust className="invisible absolute bottom-[13%] left-0 h-2.5 w-2.5 rounded-full bg-wheat/30 blur-[1px]" />
        ))}
        <div data-ball className="invisible absolute bottom-[16%] left-0">
          <span data-ball-shadow className="absolute -bottom-0.5 left-0 h-1 w-full rounded-full bg-black/40" />
          <div data-ball-bounce>
            <div data-ball-spin>
              <Ball className="w-3.5 sm:w-4" />
            </div>
          </div>
        </div>
        <div data-dog className="invisible absolute bottom-[15%] left-0" style={{ '--step': '0.34s' } as CSSProperties}>
          <WalkingDog className="w-[86px] sm:w-[112px]" />
        </div>
        <div data-cat className="invisible absolute bottom-[15%] left-0" style={{ '--step': '0.62s' } as CSSProperties}>
          <div>
            <WalkingCat className="w-[80px] -scale-x-100 sm:w-[104px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
