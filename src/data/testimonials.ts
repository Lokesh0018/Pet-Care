import type { Testimonial } from '@/types';

/**
 * SAMPLE CONTENT — replace with real, permission-granted customer reviews.
 * Samples render with a visible "Sample review" label. Ratings show only when verified: true.
 */
export const testimonials: Testimonial[] = [
  {
    id: 't1',
    customer: 'Customer name',
    pet: 'Golden Retriever',
    quote:
      'Replace this with a real review — for example how their pet looked and felt after a grooming visit.',
    verified: false,
    isSample: true,
  },
  {
    id: 't2',
    customer: 'Customer name',
    pet: 'Persian Cat',
    quote:
      'Replace this with a real review about a spa or hygiene-care visit, in the customer’s own words.',
    verified: false,
    isSample: true,
  },
  {
    id: 't3',
    customer: 'Customer name',
    pet: 'Beagle',
    quote:
      'Replace this with a real review about daycare or boarding — what gave the owner peace of mind.',
    verified: false,
    isSample: true,
  },
];
