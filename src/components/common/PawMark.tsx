import { cn } from '@/lib/cn';

/** Simple paw glyph (not an emoji) for decorations. The logo itself is BrandMark. */
export function PawMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} fill="currentColor">
      {title && <title>{title}</title>}
      <path d="M32 31c-8.6 0-15.5 7.7-15.5 14.3 0 5.4 4.6 7.7 9 7.7 2.7 0 4.3-1.2 6.5-1.2s3.8 1.2 6.5 1.2c4.4 0 9-2.3 9-7.7C47.5 38.7 40.6 31 32 31Z" />
      <ellipse cx="14.5" cy="27" rx="5.4" ry="6.8" transform="rotate(-20 14.5 27)" />
      <ellipse cx="24.5" cy="16.5" rx="5.4" ry="7" transform="rotate(-6 24.5 16.5)" />
      <ellipse cx="39.5" cy="16.5" rx="5.4" ry="7" transform="rotate(6 39.5 16.5)" />
      <ellipse cx="49.5" cy="27" rx="5.4" ry="6.8" transform="rotate(20 49.5 27)" />
    </svg>
  );
}

export function PawDecor({ className, rotate = 0 }: { className?: string; rotate?: number }) {
  return (
    <span aria-hidden="true" className={cn('pointer-events-none absolute select-none', className)} style={{ rotate: `${rotate}deg` }}>
      <PawMark className="h-full w-full" />
    </span>
  );
}
