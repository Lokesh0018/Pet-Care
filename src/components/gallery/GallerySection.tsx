import { useRef, useState } from 'react';
import { gallery } from '@/data/gallery';
import type { GalleryItem } from '@/types';
import { useGsap } from '@/hooks/useGsap';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PawDecor } from '@/components/common/PawMark';
import { cn } from '@/lib/cn';
import { GalleryGrid } from './GalleryGrid';

const FILTERS: ('All' | GalleryItem['category'])[] = ['All', 'Grooming', 'Play', 'Cats', 'Family'];

export function GallerySection() {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const items = filter === 'All' ? gallery : gallery.filter((g) => g.category === filter);
  const filters = FILTERS.filter((f) => f === 'All' || gallery.some((g) => g.category === f));

  useGsap(root, (c) => {
    if (c.reduced) return;
    revealLines(root.current!, root.current!);
    revealUp('[data-reveal]', root.current!, { delay: 0.2 });
  });
  return (
    <section ref={root} id="gallery" className="section relative bg-white/60" aria-labelledby="gallery-title">
      <PawDecor className="left-[6%] top-20 h-10 w-10 text-wheat-deep" rotate={-15} />
      <PawDecor className="right-[10%] top-32 h-7 w-7 text-wheat-deep" rotate={25} />
      <div className="container-x">
        <SectionHeading id="gallery-title" eyebrow="Our Gallery" title="Moments of Joy" subtitle="Happy pets, happy stories!" />
        {filters.length > 2 && (
          <div className="mt-10 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter photos" data-reveal>
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  'h-11 cursor-pointer rounded-full px-5 font-display text-sm font-semibold transition-colors duration-200',
                  filter === f ? 'bg-walnut text-cream' : 'bg-white text-charcoal shadow-[var(--shadow-soft)] hover:bg-wheat',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        )}
        <div className="mt-10">
          <GalleryGrid key={filter} items={items} />
        </div>
      </div>
    </section>
  );
}
