import { useState } from 'react';
import { gallery } from '@/data/gallery';
import type { GalleryItem } from '@/types';
import { useSeo } from '@/hooks/useSeo';
import { PageHero } from '@/components/common/PageHero';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { BookingCta } from '@/components/booking/BookingCta';
import { cn } from '@/lib/cn';

const FILTERS: ('All' | GalleryItem['category'])[] = ['All', 'Grooming', 'Play', 'Cats', 'Family'];

export default function Gallery() {
  useSeo({ title: 'Gallery', description: 'Moments of joy — happy pets, happy stories from PawCare.' });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const items = filter === 'All' ? gallery : gallery.filter((g) => g.category === filter);
  return (
    <>
      <PageHero eyebrow="Our Gallery" title={['Moments of Joy']} subtitle="Happy pets, happy stories!" />
      <section className="section pt-12" aria-label="Photo gallery">
        <div className="container-x">
          <div className="mb-10 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter photos">
            {FILTERS.filter((f) => f === 'All' || gallery.some((g) => g.category === f)).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn('h-11 cursor-pointer rounded-full px-5 font-display text-sm font-semibold transition-colors', filter === f ? 'bg-forest text-cream' : 'bg-white text-charcoal shadow-[var(--shadow-soft)] hover:bg-sage')}
              >
                {f}
              </button>
            ))}
          </div>
          <GalleryGrid key={filter} items={items} />
        </div>
      </section>
      <BookingCta />
    </>
  );
}
