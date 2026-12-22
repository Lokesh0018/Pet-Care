import type { PricingPlan } from '@/types';

/** Placeholder prices — replace with real pricing and set isPlaceholder: false. */
export const plans: PricingPlan[] = [
  {
    id: 'basic',
    name: 'Basic Care',
    summary: 'Grooming + Bath',
    price: 999,
    unit: 'session',
    isPlaceholder: true,
    features: ['Bath & Dry', 'Basic Grooming', 'Nail Trimming'],
  },
  {
    id: 'complete',
    name: 'Complete Care',
    summary: 'Grooming + Spa',
    price: 1499,
    unit: 'session',
    isPlaceholder: true,
    recommended: true,
    features: ['Bath & Dry', 'Premium Grooming', 'Nail Trimming', 'Ear Cleaning'],
  },
  {
    id: 'premium',
    name: 'Premium Care',
    summary: 'Grooming + Spa + More',
    price: 1999,
    unit: 'session',
    isPlaceholder: true,
    features: ['Bath & Dry', 'Premium Grooming', 'Nail Trimming', 'Ear Cleaning', 'Additional selected services'],
  },
];

/** Union of features, in order, for the comparison list */
export const allPlanFeatures = Array.from(
  new Set(['Bath & Dry', 'Basic Grooming', 'Premium Grooming', 'Nail Trimming', 'Ear Cleaning', 'Additional selected services']),
);
