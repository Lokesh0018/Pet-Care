import { useRef } from 'react';
import { services } from '@/data/services';
import { useGsap } from '@/hooks/useGsap';
import { depthReveal, revealLines, revealUp } from '@/animations/scrollAnimations';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PawDecor } from '@/components/common/PawMark';
import { cn } from '@/lib/cn';
import { ServiceCard } from './ServiceCard';

/** Bento layout: first service featured, the rest fill around it regardless of count */
function spanFor(i: number, n: number) {
  if (i === 0) return 'md:col-span-2 lg:col-span-1 lg:row-span-2';
  const rest = n - 1;
  const isLast = i === n - 1;
  const cls: string[] = [];
  if (isLast && rest % 2 === 1) cls.push('md:col-span-2');
  if (rest < 4 && isLast && rest % 2 === 1) cls.push('lg:col-span-2');
  if (rest > 4 && i > 4) cls.push(rest - 4 === 1 ? 'lg:col-span-3' : i === 5 ? 'lg:col-span-2' : '');
  return cls.join(' ');
}

export function ServicesSection() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    revealLines(root.current!, root.current!);
    revealUp('[data-heading] [data-reveal]', root.current!, { delay: 0.2 });
    depthReveal('[data-card]', '[data-grid]', 0.1);
  });

  return (
    <section ref={root} id="services" className="section relative bg-beige" aria-labelledby="services-title">
      <PawDecor className="right-[8%] top-16 h-10 w-10 text-wheat-deep" rotate={15} />
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow="Our Services"
          title="Complete Pet Care"
          subtitle="From grooming to boarding, we've got your pet covered."
        />
        <div data-grid className="perspective mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {services.map((s, i) => (
            <ServiceCard key={s.slug} service={s} featured={i === 0} className={cn(spanFor(i, services.length))} />
          ))}
        </div>
      </div>
    </section>
  );
}
