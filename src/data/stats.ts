import type { Stat } from '@/types';

/**
 * Trust indicators. Fill in REAL figures only (e.g. from your booking records or Google reviews).
 * value: null hides the stat on the live site; in development a dashed placeholder reminds you.
 */
export const stats: Stat[] = [
  { id: 'pets', label: 'Happy Pets', value: null, suffix: '+' },
  { id: 'rating', label: 'Customer Rating', value: null, decimals: 1, suffix: '/5' },
  { id: 'years', label: 'Years of Care', value: null, suffix: '+' },
];
