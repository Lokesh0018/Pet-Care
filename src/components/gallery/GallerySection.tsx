import { useRef, useState } from 'react';
import { SectionWave } from '@/components/common/SectionWave';
import { gallery } from '@/data/gallery';
import { site } from '@/config/site';
import type { GalleryItem } from '@/types';
import { gsap } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';
import { revealLines, revealUp, replay } from '@/animations/scrollAnimations';
import { Button } from '@/components/common/Button';
import { PawDecor } from '@/components/common/PawMark';
import { cn } from '@/lib/cn';
import { GalleryGrid } from './GalleryGrid';

type Filter = 'All' | GalleryItem['category'];
const FILTERS: Filter[] = ['All', 'Grooming', 'Play', 'Cats', 'Family'];
const countFor = (f: Filter) => (f === 'All' ? gallery.length : gallery.filter((g) => g.category === f).length);

export function GallerySection() {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Filter>('All');
  const items = filter === 'All' ? gallery : gallery.filter((g) => g.category === filter);
  const filters = FILTERS.filter((f) => countFor(f) > 0);

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-squiggle]', { strokeDashoffset: 200, duration: 1.3, ease: 'power2.inOut', scrollTrigger: replay(r, 'top 70%') });
  });

  return (
    <section
      ref={root}
      id="gallery"
      className="section relative overflow-hidden bg-beige bg-[radial-gradient(rgb(106_69_39/0.09)_1.2px,transparent_1.6px)] [background-size:22px_22px]"
      aria-labelledby="gallery-title"
    >
      <SectionWave edge="top" className="text-cream" />
      <PawDecor className="right-[6%] top-16 h-10 w-10 text-wheat-deep" rotate={20} />

      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow" data-reveal>Our Gallery</p>
            <h2 id="gallery-title" className="h-section mt-5">
              <span className="line-mask">
                <span>
                  Moments of{' '}
                  <span className="hand relative inline-block text-[1.25em] font-semibold text-walnut">
                    Joy.
                    <svg aria-hidden="true" viewBox="0 0 120 20" className="absolute -bottom-1.5 left-0 h-3.5 w-full text-honey" fill="none">
                      <path data-squiggle d="M3 12 Q 18 3, 33 11 T 63 11 T 93 11 T 117 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="200" />
                    </svg>
                  </span>
                </span>
              </span>
            </h2>
            <p className="lead mt-5 text-pretty" data-reveal>
              Happy pets, happy stories! Tap any photo to see it up close.
            </p>
          </div>

          {filters.length > 2 && (
            <div data-reveal>
              {/* Phones: separate chips that wrap, so every filter is in view; from sm: one pill */}
              <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-2 sm:w-max sm:flex-nowrap sm:gap-1.5 sm:rounded-full sm:border sm:border-wheat-deep/60 sm:bg-white/80 sm:p-1.5 sm:shadow-[var(--shadow-soft)] sm:backdrop-blur">
                {filters.map((f) => {
                  const on = filter === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFilter(f)}
                      className={cn(
                        'inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full pl-4 pr-3 font-display text-sm font-semibold transition-colors duration-200',
                        'max-sm:border max-sm:shadow-[var(--shadow-soft)]',
                        on ? 'bg-walnut text-cream max-sm:border-walnut' : 'text-charcoal hover:bg-wheat hover:text-walnut max-sm:border-wheat-deep/60 max-sm:bg-white/80',
                      )}
                    >
                      {f}
                      <span
                        className={cn('grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs', on ? 'bg-cream/20 text-cream' : 'bg-beige text-muted')}
                        aria-label={`${countFor(f)} photos`}
                      >
                        {countFor(f)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 sm:mt-16">
          <GalleryGrid key={filter} items={items} />
        </div>

        {site.social.instagram && (
          <div className="mt-16 flex justify-center" data-reveal>
            <Button href={site.social.instagram} external variant="outline" leadingIcon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            }>
              More moments on Instagram
            </Button>
          </div>
        )}
      </div>
      <SectionWave flip className="text-espresso" />
    </section>
  );
}
