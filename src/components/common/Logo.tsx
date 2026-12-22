import { site } from '@/config/site';
import { cn } from '@/lib/cn';
import { PawMark } from './PawMark';

export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const light = tone === 'light';
  return (
    <a href="/#top" className={cn('group inline-flex items-center gap-2.5', className)} aria-label={`${site.name} — home`}>
      <span
        className={cn(
          'grid h-11 w-11 place-items-center rounded-2xl transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-rotate-12 group-hover:scale-105',
          light ? 'bg-cream text-walnut' : 'bg-walnut text-cream',
        )}
      >
        <PawMark className="h-6 w-6 transition-transform duration-500 group-hover:scale-110" />
      </span>
      <span className={cn('flex flex-col whitespace-nowrap leading-none', light && '[text-shadow:0_1px_2px_rgb(43_29_18/0.55),0_2px_18px_rgb(43_29_18/0.5)]')}>
        <span className={cn('font-display text-xl font-bold tracking-tight', light ? 'text-cream' : 'text-walnut')}>{site.name}</span>
        <span className={cn('mt-1 text-[0.7rem] font-medium tracking-wide', light ? 'text-cream' : 'text-muted')}>{site.tagline}</span>
      </span>
    </a>
  );
}
