import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Heart } from 'lucide-react';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { cn } from '@/lib/cn';
import { PeekingCat, PeekingDog } from './FooterPets';

interface BuddyProps {
  label: string;
  art: ReactNode;
  side: 'left' | 'right';
  idle?: string;
  hint: string;
  petted: string;
  announce: string;
  className?: string;
}

/** A peeking pet you can pet: it hops, closes its eyes happily, blushes, wags and sends up hearts. */
function PetBuddy({ label, art, side, idle, hint, petted, announce, className }: BuddyProps) {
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
    gsap.killTweensOf(art);
    gsap
      .timeline()
      .to(art, { scaleX: 1.07, scaleY: 0.9, transformOrigin: '50% 100%', duration: 0.12, ease: 'power2.in' })
      .to(art, { scaleX: 0.96, scaleY: 1.06, y: -12, duration: 0.2, ease: 'power2.out' })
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
    <div ref={wrap} className={cn('relative', className)}>
      {said && (
        <div
          key={pop}
          data-bubble
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-3 z-10 whitespace-nowrap rounded-2xl bg-walnut px-3 py-1 shadow-md',
            side === 'left' ? 'left-[82%] origin-bottom-left rounded-bl-sm' : 'right-[82%] origin-bottom-right rounded-br-sm',
            pop > 0 && 'bubble-pop',
          )}
        >
          <span className="hand text-sm text-cream sm:text-base">{said}</span>
        </div>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[42%] z-10">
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
        className="group relative block w-full cursor-pointer rounded-[2rem] outline-none focus-visible:ring-4 focus-visible:ring-honey/70"
      >
        <span className="block overflow-hidden pt-5">
          <span data-rise className="block">
            <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-1">
              <span data-art className="block">{art}</span>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

/** The two pets sitting on the footer's top edge. Their eyes follow the pointer (or glance around on touch). */
export function PeekingPets() {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, (c, el) => {
    const st = () => ({ trigger: el, start: 'top 95%', once: true });
    if (!c.reduced) {
      gsap.from('[data-rise]', { yPercent: 100, duration: 1, stagger: 0.3, ease: 'back.out(1.5)', scrollTrigger: st() });
      gsap.from('[data-bubble]', { scale: 0, autoAlpha: 0, duration: 0.5, delay: 1.1, ease: 'back.out(2)', scrollTrigger: st() });
    }
    if (c.reduced) return;

    const pupils = gsap.utils.toArray<SVGGElement>('[data-pupil]', el);
    const movers = pupils.map((p) => ({
      x: gsap.quickTo(p, 'x', { duration: 0.35, ease: 'power3' }),
      y: gsap.quickTo(p, 'y', { duration: 0.35, ease: 'power3' }),
    }));
    const look = (dx: number, dy: number) => movers.forEach((m) => { m.x(dx); m.y(dy); });

    if (!c.finePointer) {
      // Touch: an occasional curious glance
      gsap.timeline({ repeat: -1, repeatDelay: 1.4 })
        .add(() => look(-2.6, 0.8))
        .add(() => look(2.6, -0.6), '+=1.6')
        .add(() => look(0, 1.6), '+=1.4')
        .add(() => look(0, 0), '+=1.2');
      return;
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
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  });

  return (
    <div ref={root} className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-11px)] z-10">
      <div className="mx-auto flex max-w-[1680px] items-end justify-between px-8 sm:px-[6%] xl:px-[7%]">
        <PetBuddy
          className="pointer-events-auto w-24 sm:w-32 lg:w-40"
          side="left"
          label="Pet the dog"
          idle="See you soon!"
          hint="Pet me!"
          petted="Woof! Thank you!"
          announce="The dog wags its tail happily."
          art={<PeekingDog className="w-full" />}
        />
        <PetBuddy
          className="pointer-events-auto w-[5.5rem] sm:w-28 lg:w-36"
          side="right"
          label="Pet the cat"
          hint="Pet me?"
          petted="Purrr…"
          announce="The cat purrs."
          art={<PeekingCat className="w-full" delay={2.2} />}
        />
      </div>
    </div>
  );
}
