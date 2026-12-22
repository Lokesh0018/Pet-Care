import { useRef, useState } from 'react';
import { Expand } from 'lucide-react';
import type { GalleryItem } from '@/types';
import { gsap } from '@/animations/gsapConfig';
import { replay } from '@/animations/scrollAnimations';
import { useGsap } from '@/hooks/useGsap';
import { Img } from '@/components/common/Img';
import { cn } from '@/lib/cn';
import { Lightbox } from './Lightbox';

/** Each print sits at a slight angle; the pattern repeats every four tiles */
const tilt = ['-rotate-2', 'rotate-[1.5deg]', '-rotate-1', 'rotate-2'];
const tapeTilt = ['-rotate-3', 'rotate-2', 'rotate-3', '-rotate-2'];

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const root = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);

  // Phones: the prints sit in a swipeable row; track which one is nearest the middle for the dots
  const onScroll = () => {
    const r = root.current;
    if (!r || r.scrollWidth <= r.clientWidth) return;
    const mid = r.scrollLeft + r.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(r.children).forEach((li, i) => {
      const el = li as HTMLElement;
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
      if (d < dist) { dist = d; best = i; }
    });
    setCurrent(best);
  };

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    // Prints drop onto the board
    gsap.from(r.querySelectorAll('[data-tile]'), {
      y: 90,
      rotate: (i) => (i % 2 ? 9 : -9),
      scale: 0.92,
      autoAlpha: 0,
      duration: 1,
      stagger: 0.07,
      ease: 'back.out(1.3)',
      scrollTrigger: replay(r, 'top 82%'),
    });
    // Alternate columns drift at different speeds
    if (c.desktop) {
      const lis = gsap.utils.toArray<HTMLElement>(r.children);
      const scrub = { trigger: r, start: 'top bottom', end: 'bottom top', scrub: true };
      gsap.to(lis.filter((_, i) => i % 2 === 1), { y: -50, ease: 'none', scrollTrigger: scrub });
      gsap.to(lis.filter((_, i) => i % 2 === 0), { y: 20, ease: 'none', scrollTrigger: { ...scrub } });
    }
  }, [items.map((i) => i.id).join()]);

  return (
    <>
      <ul
        ref={root}
        onScroll={onScroll}
        aria-label="Photos"
        className={cn(
          // Phones: a swipeable row of prints, the next one peeking in, each snapping to the middle
          '-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden px-5 pb-8 pt-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          // From sm: the pinboard grid, alternate prints set lower
          'sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 sm:overflow-visible sm:p-0 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-4 sm:[&>li:nth-child(even)]:mt-10 lg:[&>li:nth-child(even)]:mt-14',
        )}
      >
        {items.map((item, i) => (
          <li key={item.id} className="w-[72%] max-w-[20rem] shrink-0 snap-center sm:w-auto sm:max-w-none">
            <div data-tile>
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open photo: ${item.caption}`}
                className={cn(
                  'group relative block w-full cursor-zoom-in rounded-[1.25rem] bg-white p-2 pb-3 text-left shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)] sm:p-3 sm:pb-4',
                  'hover:-translate-y-1.5 hover:rotate-0 hover:shadow-[var(--shadow-lift)] focus-visible:rotate-0',
                  tilt[i % tilt.length],
                )}
              >
                {/* Tape */}
                <span
                  aria-hidden="true"
                  className={cn('absolute -top-3 left-1/2 z-10 h-6 w-16 -translate-x-1/2 bg-wheat-deep/55 shadow-[0_1px_2px_rgb(43_29_18/0.12)] backdrop-blur-[1px] sm:w-20', tapeTilt[i % tapeTilt.length])}
                />
                <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-beige">
                  <Img
                    asset={item.image}
                    width={480}
                    height={600}
                    sizes="(min-width: 1024px) 280px, (min-width: 640px) 46vw, 72vw"
                    className="transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-cream/90 px-2.5 py-1 font-display text-[0.7rem] font-semibold uppercase tracking-wider text-walnut backdrop-blur sm:left-3 sm:top-3">
                    {item.category}
                  </span>
                  <span className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-cream text-walnut opacity-0 shadow-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:bottom-3 sm:right-3">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>
                </span>
                <span className="hand mt-2.5 block px-1 text-center text-base leading-snug text-walnut sm:mt-3 sm:text-xl">{item.caption}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <div aria-hidden="true" className="-mt-2 flex justify-center gap-1.5 sm:hidden">
          {items.map((item, i) => (
            <span key={item.id} className={cn('h-1.5 rounded-full transition-all duration-300', i === current ? 'w-6 bg-walnut' : 'w-1.5 bg-wheat-deep')} />
          ))}
        </div>
      )}
      <Lightbox items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </>
  );
}
