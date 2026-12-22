import { useRef, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import type { GalleryItem } from '@/types';
import { useGsap } from '@/hooks/useGsap';
import { depthReveal } from '@/animations/scrollAnimations';
import { Img } from '@/components/common/Img';
import { cn } from '@/lib/cn';
import { Lightbox } from './Lightbox';

const shapeCls = {
  tall: 'row-span-2',
  wide: 'col-span-2',
  square: '',
} as const;

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useGsap(root, (c) => {
    if (c.reduced) return;
    depthReveal('[data-tile]', root.current!, 0.08);
  }, [items.map((i) => i.id).join()]);

  return (
    <>
      <div ref={root} className="perspective grid auto-rows-[150px] grid-cols-2 gap-3 [grid-auto-flow:dense] sm:auto-rows-[200px] sm:gap-4 lg:grid-cols-4 lg:auto-rows-[220px]">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            data-tile
            onClick={() => setOpen(i)}
            aria-label={`Open photo: ${item.caption}`}
            className={cn('group relative cursor-zoom-in overflow-hidden rounded-[var(--radius-media)] bg-beige text-left', shapeCls[item.shape ?? 'square'])}
          >
            <Img
              asset={item.image}
              width={item.shape === 'wide' ? 720 : 420}
              height={item.shape === 'tall' ? 720 : 420}
              sizes={item.shape === 'wide' ? '(min-width: 1024px) 560px, 100vw' : '(min-width: 1024px) 280px, 50vw'}
              className="transition-transform duration-[1.1s] ease-[var(--ease-out-soft)] group-hover:scale-110"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
            <span className="absolute inset-x-0 bottom-0 flex translate-y-4 items-end justify-between gap-3 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              <span className="font-display text-sm font-semibold text-cream sm:text-base">{item.caption}</span>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-forest">
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </span>
            </span>
          </button>
        ))}
      </div>
      <Lightbox items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </>
  );
}
