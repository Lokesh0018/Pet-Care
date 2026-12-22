import { cn } from '@/lib/cn';

/**
 * The site's section divider: the soft full-width wave first used under the welcome hero.
 * Colour it with a text-* class.
 * - edge="bottom" (default): sits at the bottom of a section, filled with the NEXT section's colour.
 *   Render it as the section's last child so it paints over background washes.
 * - edge="top": sits at the top of a section, filled with the PREVIOUS section's colour. Use it when the
 *   section below has a patterned background, so the pattern starts right at the curve.
 * flip mirrors the curve, so neighbouring dividers don't repeat exactly.
 * The parent section needs position: relative.
 */
export function SectionWave({ className, edge = 'bottom', flip = false }: { className?: string; edge?: 'top' | 'bottom'; flip?: boolean }) {
  const d =
    edge === 'bottom'
      ? 'M0,80 C240,130 420,20 720,60 C1020,100 1200,30 1440,70 L1440,120 L0,120 Z'
      : 'M0,0 L1440,0 L1440,70 C1200,30 1020,100 720,60 C420,20 240,130 0,80 Z';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={cn('pointer-events-none absolute inset-x-0 h-16 w-full md:h-24', edge === 'bottom' ? 'bottom-0' : 'top-0', flip && '-scale-x-100', className)}
    >
      <path fill="currentColor" d={d} />
    </svg>
  );
}
