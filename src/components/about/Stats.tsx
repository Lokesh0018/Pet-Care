import { useRef } from 'react';
import { Heart, PawPrint, Star } from 'lucide-react';
import { stats } from '@/data/stats';
import { useGsap } from '@/hooks/useGsap';
import { countUp } from '@/animations/scrollAnimations';
import { DevNote } from '@/components/common/DevNote';
import { cn } from '@/lib/cn';

const icons = { pets: PawPrint, rating: Star, years: Heart } as Record<string, typeof Star>;

export function Stats({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const root = useRef<HTMLDListElement>(null);
  const real = stats.filter((s) => s.value !== null);

  useGsap(root, (c) => {
    if (c.reduced) return;
    root.current?.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      countUp(el, Number(el.dataset.count), Number(el.dataset.decimals ?? 0), root.current!);
    });
  }, [real.length]);

  if (!real.length) {
    return <DevNote className={cn('mt-10', className)}>Trust indicators (happy pets, rating, years) are hidden until you add real figures in src/data/stats.ts.</DevNote>;
  }

  return (
    <dl ref={root} className={cn('grid grid-cols-1 gap-6 sm:grid-cols-3', className)}>
      {real.map((s) => {
        const Icon = icons[s.id] ?? PawPrint;
        return (
          <div key={s.id} className="flex items-center gap-3">
            <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', tone === 'light' ? 'bg-wheat text-walnut' : 'bg-white/10 text-wheat')}>
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col-reverse">
              <dt className={cn('text-sm', tone === 'light' ? 'text-muted' : 'text-wheat/80')}>{s.label}</dt>
              <dd className={cn('font-display text-2xl font-bold', tone === 'light' ? 'text-charcoal' : 'text-cream')}>
                <span data-count={s.value ?? 0} data-decimals={s.decimals ?? 0}>
                  {(s.value ?? 0).toFixed(s.decimals ?? 0)}
                </span>
                {s.suffix}
              </dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
}
