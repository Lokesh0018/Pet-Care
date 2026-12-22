import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Heart } from 'lucide-react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { cn } from '@/lib/cn';
import { CAT_W, CatBack, CatPaws, DOG_W, DogBack, DogPaws, LY } from './PeekingArt';

interface BuddyProps {
  pet: 'dog' | 'cat';
  style?: CSSProperties;
  label: string;
  back: ReactNode;
  front: ReactNode;
  side: 'left' | 'right';
  idle?: string;
  hint: string;
  petted: string;
  announce: string;
  className?: string;
}

/**
 * A pet peeking over the footer's top edge. The wrapper is exactly the part above the edge.
 * The body/head layer has no z-index, so the footer (later in the DOM) covers everything below the edge;
 * the paws layer sits above the footer (z-10) and drapes over the edge. Nothing here may create a stacking context.
 * Click to pet it: it hops, closes its eyes happily, blushes, wags and sends up hearts.
 */
function PetBuddy({ pet: kind, label, back, front, side, idle, hint, petted, announce, className, style }: BuddyProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const happy = useRef(false);
  const timer = useRef(0);
  const [said, setSaid] = useState<string | undefined>(idle);
  const [pop, setPop] = useState(0);
  const [live, setLive] = useState('');

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const say = (text?: string) => {
    setSaid(text);
    setPop((n) => n + 1);
  };
  const preview = (on: boolean) => {
    if (!happy.current) say(on ? hint : idle);
  };

  const pet = () => {
    const el = wrap.current;
    if (!el) return;
    const art = el.querySelector('[data-art]');
    const hearts = el.querySelectorAll('[data-heart]');
    const feet = el.querySelectorAll('[data-paw-tap]');
    const nuzzle = el.querySelector('[data-nuzzle]');
    const ears = el.querySelectorAll('.pet-ear-l, .pet-ear-r');
    happy.current = true;
    el.classList.add('pet-happy');
    say(petted);
    setLive(announce);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      happy.current = false;
      el.classList.remove('pet-happy');
      say(idle);
      setLive('');
    }, 2400);

    if (prefersReducedMotion()) {
      gsap.fromTo(hearts, { autoAlpha: 1, x: 0, y: -24, scale: 0.9 }, { autoAlpha: 0, duration: 1.2, delay: 0.6 });
      return;
    }
    gsap.killTweensOf([art, nuzzle, ...feet, ...ears]);
    // happy feet drumming on the ledge, a nuzzle and flapping ears alongside the hop
    gsap.fromTo(feet, { y: 0 }, { y: -6, duration: 0.1, ease: 'power1.out', yoyo: true, repeat: 7, stagger: 0.1 });
    gsap
      .timeline()
      .set(nuzzle, { transformOrigin: '50% 90%' })
      .to(nuzzle, { rotation: 9, duration: 0.18, ease: 'power2.out' })
      .to(nuzzle, { rotation: -6, duration: 0.22, ease: 'power2.inOut' })
      .to(nuzzle, { rotation: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    gsap.fromTo(
      ears,
      { rotation: 0 },
      { rotation: (i) => (i ? 14 : -14), transformOrigin: (i) => (i ? '30% 10%' : '70% 10%'), duration: 0.14, ease: 'sine.inOut', yoyo: true, repeat: 3 },
    );
    gsap
      .timeline()
      .to(art, { scaleX: 1.05, scaleY: 0.93, transformOrigin: '50% 100%', duration: 0.12, ease: 'power2.in' })
      .to(art, { scaleX: 0.97, scaleY: 1.05, y: -14, duration: 0.2, ease: 'power2.out' })
      .to(art, { scaleX: 1, scaleY: 1, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    hearts.forEach((h, i) =>
      gsap.fromTo(
        h,
        { x: 0, y: 0, scale: 0, rotation: 0, autoAlpha: 1 },
        {
          x: gsap.utils.random(-70, 70),
          y: gsap.utils.random(-130, -70),
          scale: gsap.utils.random(0.6, 1.2),
          rotation: gsap.utils.random(-40, 40),
          autoAlpha: 0,
          duration: gsap.utils.random(1.1, 1.7),
          ease: 'power2.out',
          delay: i * 0.05,
        },
      ),
    );
  };

  return (
    <div ref={wrap} data-pet={kind} className={cn('group relative', className)} style={style}>
      {/* body + head: behind the footer */}
      <div data-rise className="pointer-events-none absolute inset-0">
        <div className="h-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-has-[:focus-visible]:-translate-y-1.5">
          <div data-art className="relative h-full">{back}</div>
        </div>
      </div>
      {/* paws: in front of the footer, over its edge */}
      <div className="pointer-events-none absolute inset-0 z-10">{front}</div>

      <div
        aria-hidden="true"
        className={cn(
          'peek-bubble pointer-events-none absolute -top-2 z-20',
          side === 'left' ? 'left-[80%] origin-bottom-left' : 'right-[80%] origin-bottom-right',
        )}
      >
        {said && (
          <div
            key={pop}
            className={cn(
              'whitespace-nowrap rounded-2xl bg-walnut px-3 py-1 shadow-md',
              side === 'left' ? 'origin-bottom-left rounded-bl-sm' : 'origin-bottom-right rounded-br-sm',
              pop > 0 && 'bubble-pop',
            )}
          >
            <span className="hand text-sm text-cream sm:text-base">{said}</span>
          </div>
        )}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[40%] z-20">
        {Array.from({ length: 7 }, (_, i) => (
          <Heart key={i} data-heart className={cn('absolute -ml-2.5 -mt-2.5 h-5 w-5 opacity-0', i % 2 ? 'text-honey' : 'text-coral')} fill="currentColor" />
        ))}
      </div>
      <span className="sr-only" aria-live="polite">{live}</span>
      <button
        type="button"
        aria-label={label}
        onClick={pet}
        onPointerEnter={() => preview(true)}
        onPointerLeave={() => preview(false)}
        onFocus={() => preview(true)}
        onBlur={() => preview(false)}
        className="absolute inset-x-[8%] -bottom-3 top-[12%] z-10 cursor-pointer rounded-[2rem] outline-none focus-visible:ring-4 focus-visible:ring-honey/70"
      />
    </div>
  );
}

/**
 * The two pets peeking over the footer's top edge. Scrolling down to the footer drapes their paws over the edge and
 * raises their heads (scrubbed, so scrolling back up lowers them again). Their eyes and heads follow the pointer
 * (or glance around on touch).
 */
export function PeekingPets() {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, (c, el) => {
    if (c.reduced) {
      el.classList.add('pets-up');
      return () => el.classList.remove('pets-up');
    }
    gsap.set(el.querySelectorAll('[data-head], [data-tilt], [data-nuzzle]'), { transformOrigin: '50% 90%' });

    // Rise on scroll: paws flop over the edge first, then the body comes up and the head cranes up last
    const pets = gsap.utils.toArray<HTMLElement>('[data-pet]', el);
    const nuzzles = el.querySelectorAll('[data-nuzzle]');
    const hello = () =>
      gsap.fromTo(nuzzles, { rotation: -12 }, { rotation: 0, duration: 1.3, stagger: 0.3, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    const footer = el.nextElementSibling as HTMLElement | null;
    const travel = () => gsap.utils.clamp(150, 300, (footer?.offsetHeight ?? 400) * 0.55);
    let up = false;
    const rise = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: 'bottom bottom',
        end: () => `bottom ${window.innerHeight - travel()}px`,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (s) => {
          const now = s.progress > 0.92;
          if (now === up) return;
          up = now;
          el.classList.toggle('pets-up', up);
          if (up && s.direction > 0) gsap.delayedCall(0.35, hello);
        },
      },
    });
    pets.forEach((p, i) => {
      const o = i * 0.1;
      rise
        .fromTo(
          p.querySelectorAll('[data-flop]'),
          { scaleY: 0.15, y: -8, autoAlpha: 0 },
          { scaleY: 1, y: 0, autoAlpha: 1, transformOrigin: '50% 0%', duration: 0.2, stagger: 0.06, ease: 'back.out(2)' },
          o,
        )
        .fromTo(p.querySelector('[data-rise]'), { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: 'power2.out' }, o + 0.1)
        .fromTo(p.querySelector('[data-crane]'), { y: 18 }, { y: 0, duration: 0.45, ease: 'power1.out' }, o + 0.4);
    });

    // Idle personalities: the dog tilts its head and sniffs; the cat kneads the ledge, slow-blinks and tilts
    const dog = el.querySelector('[data-pet="dog"]')!;
    const cat = el.querySelector('[data-pet="cat"]')!;
    const dogTilt = dog.querySelector('[data-tilt]');
    const catTilt = cat.querySelector('[data-tilt]');
    const catEyes = cat.querySelector('.eyes-open');
    const idles = [
      gsap
        .timeline({ repeat: -1, repeatDelay: 5.5, delay: 2.5, paused: true })
        .to(dogTilt, { rotation: -10, duration: 0.45, ease: 'back.out(2)' })
        .to(dog.querySelector('[data-nose]'), { scaleX: 1.12, scaleY: 0.86, transformOrigin: '50% 50%', duration: 0.08, ease: 'sine.inOut', yoyo: true, repeat: 5 }, '+=0.15')
        .to(dogTilt, { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, '+=0.5'),
      gsap
        .timeline({ repeat: -1, repeatDelay: 6.5, delay: 4.5, paused: true })
        .to(cat.querySelectorAll('[data-paw]'), { y: -4, duration: 0.2, ease: 'sine.inOut', yoyo: true, repeat: 5, stagger: 0.2 })
        .to(catEyes, { scaleY: 0.12, transformOrigin: '50% 60%', duration: 0.45, ease: 'sine.inOut' }, '+=0.2')
        .to(catEyes, { scaleY: 1, duration: 0.45, ease: 'sine.inOut' }, '+=0.5')
        .to(catTilt, { rotation: 7, duration: 0.5, ease: 'back.out(2)' }, '-=0.1')
        .to(catTilt, { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, '+=1'),
    ];
    const vis = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => idles.forEach((t) => (s.isActive ? t.play() : t.pause())),
    });
    if (vis.isActive) idles.forEach((t) => t.play());

    // Eyes and heads follow the pointer
    const pupils = gsap.utils.toArray<SVGGElement>('[data-pupil]', el);
    const movers = pupils.map((p) => ({
      x: gsap.quickTo(p, 'x', { duration: 0.35, ease: 'power3' }),
      y: gsap.quickTo(p, 'y', { duration: 0.35, ease: 'power3' }),
    }));
    const heads = gsap.utils.toArray<SVGGElement>('[data-head]', el);
    const turners = heads.map((h) => ({
      r: gsap.quickTo(h, 'rotation', { duration: 0.8, ease: 'power3' }),
      x: gsap.quickTo(h, 'x', { duration: 0.8, ease: 'power3' }),
    }));
    const look = (dx: number, dy: number) => {
      movers.forEach((m) => { m.x(dx); m.y(dy); });
      turners.forEach((t) => { t.r(dx * 2.2); t.x(dx * 1.2); });
    };

    if (!c.finePointer) {
      // Touch: an occasional curious glance
      gsap.timeline({ repeat: -1, repeatDelay: 1.4 })
        .add(() => look(-2.6, 0.8))
        .add(() => look(2.6, -0.6), '+=1.6')
        .add(() => look(0, 1.6), '+=1.4')
        .add(() => look(0, 0), '+=1.2');
      return () => vis.kill();
    }

    let visible = false;
    let raf = 0;
    let px = 0;
    let py = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) look(0, 0); });
    io.observe(el);
    const update = () => {
      raf = 0;
      pupils.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(d / 140, 1) * 2.8;
        movers[i].x((dx / d) * k);
        movers[i].y((dy / d) * k);
      });
      heads.forEach((h, i) => {
        const r = h.getBoundingClientRect();
        const k = gsap.utils.clamp(-1, 1, (px - (r.left + r.width / 2)) / 500);
        turners[i].r(k * 8);
        turners[i].x(k * 4);
      });
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (visible && !raf) raf = requestAnimationFrame(update);
    };
    const onLeave = () => look(0, 0);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      vis.kill();
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  });

  const svgCls = 'absolute left-0 top-0 h-auto w-full overflow-visible';
  return (
    // No z-index / transform here: the body layers must stay under the footer and the paw layers above it
    <div ref={root} className="peek-pets pointer-events-none absolute inset-x-0 bottom-full">
      <div className="mx-auto flex max-w-[1680px] items-end justify-between px-8 sm:px-[6%] xl:px-[7%]">
        <PetBuddy
          pet="dog"
          className="pointer-events-auto w-28 sm:w-36 lg:w-44" style={{ aspectRatio: `${DOG_W} / ${LY}` }}
          side="left"
          label="Pet the dog"
          idle="See you soon!"
          hint="Pet me!"
          petted="Woof! Thank you!"
          announce="The dog wags its tail happily."
          back={<DogBack className={svgCls} />}
          front={<DogPaws className={svgCls} />}
        />
        <PetBuddy
          pet="cat"
          className="pointer-events-auto w-[6.5rem] sm:w-[8.5rem] lg:w-[10.5rem]" style={{ aspectRatio: `${CAT_W} / ${LY}` }}
          side="right"
          label="Pet the cat"
          hint="Pet me?"
          petted="Purrr…"
          announce="The cat purrs."
          back={<CatBack className={svgCls} delay={2.2} />}
          front={<CatPaws className={svgCls} />}
        />
      </div>
    </div>
  );
}
