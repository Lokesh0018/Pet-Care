import { site } from '@/config/site';

const fmt = new Intl.NumberFormat(site.locale, {
  style: 'currency',
  currency: site.currency,
  maximumFractionDigits: 0,
});

export const formatPrice = (v: number | null) => (v === null ? 'Price on request' : fmt.format(v));
