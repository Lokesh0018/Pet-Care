import { useRef } from 'react';
import { gallery } from '@/data/gallery';
import { useGsap } from '@/hooks/useGsap';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { PawDecor } from '@/components/common/PawMark';
import { GalleryGrid } from './GalleryGrid';

export function GallerySection() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    revealLines(root.current!, root.current!);
    revealUp('[data-reveal]', root.current!, { delay: 0.2 });
  });
  return (
    <section ref={root} id="gallery" className="section relative bg-white/60" aria-labelledby="gallery-title">
      <PawDecor className="left-[6%] top-20 h-10 w-10 text-sage-deep" rotate={-15} />
      <PawDecor className="right-[10%] top-32 h-7 w-7 text-sage-deep" rotate={25} />
      <div className="container-x">
        <SectionHeading id="gallery-title" eyebrow="Our Gallery" title="Moments of Joy" subtitle="Happy pets, happy stories!" />
        <div className="mt-12">
          <GalleryGrid items={gallery.slice(0, 6)} />
        </div>
        <div className="mt-10 flex justify-center" data-reveal>
          <Button to="/gallery" variant="outline">View full gallery</Button>
        </div>
      </div>
    </section>
  );
}
