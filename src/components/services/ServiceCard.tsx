import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Service } from '@/types';
import { sectionHref } from '@/data/navigation';
import { requestBooking } from '@/lib/bookingIntent';
import { useTilt } from '@/hooks/useTilt';
import { Img } from '@/components/common/Img';
import { cn } from '@/lib/cn';

export function ServiceCard({ service, featured, className }: { service: Service; featured?: boolean; className?: string }) {
  const card = useRef<HTMLElement>(null);
  const glare = useRef<HTMLSpanElement>(null);
  useTilt(card, glare, featured ? 5 : 8);
  const Icon = service.icon;
  const isStore = service.slug === 'store';

  return (
    <article
      ref={card}
      data-card
      id={`service-${service.slug}`}
      className={cn(
        'scroll-mt-28',
        'group relative isolate flex overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)] transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]',
        featured ? 'flex-col' : 'flex-col sm:flex-row',
        className,
      )}
    >
      <span ref={glare} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 opacity-0 blur-2xl" />
      <div className={cn('relative z-10 flex flex-1 flex-col p-6 sm:p-7', featured && 'order-2')}>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-wheat text-walnut transition-colors duration-300 group-hover:bg-walnut group-hover:text-cream" style={{ transform: 'translateZ(30px)' }}>
          <Icon className="icon-wiggle h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-xl font-semibold">
          <a
            href={sectionHref(isStore ? 'shop' : 'book')}
            onClick={isStore ? undefined : () => requestBooking({ service: service.slug })}
            aria-label={isStore ? `${service.title}: browse products` : `Book ${service.title}`}
            className="after:absolute after:inset-0 after:z-30 after:content-[''] focus-visible:outline-none"
          >
            {service.title}
          </a>
        </h3>
        <p className="mt-2 text-[0.95rem] text-muted">{service.short}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {service.features.slice(0, featured ? 4 : 3).map((f) => (
            <li key={f} className="rounded-full bg-cream px-2.5 py-1 text-xs font-medium text-charcoal">{f}</li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-display text-sm font-semibold text-walnut">
          {isStore ? 'Browse products' : 'Book this service'}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
      <div
        className={cn(
          'relative overflow-hidden',
          featured ? 'order-1 aspect-[4/3] lg:aspect-auto lg:min-h-[300px] lg:flex-1' : 'aspect-[16/10] sm:aspect-auto sm:w-[44%]',
        )}
      >
        <Img
          asset={service.image}
          width={featured ? 720 : 480}
          height={featured ? 560 : 480}
          sizes={featured ? '(min-width: 1024px) 400px, 100vw' : '(min-width: 1024px) 240px, 50vw'}
          className="transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-110"
        />
        <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/5" />
      </div>
    </article>
  );
}
