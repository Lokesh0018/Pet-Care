import { Bath, BedDouble, PawPrint, Scissors, ShoppingBag, Stethoscope } from 'lucide-react';
import type { Service } from '@/types';
import { images } from './images';

/** Set offered: false for anything the business does not provide — it disappears site-wide. */
export const allServices: Service[] = [
  {
    slug: 'grooming',
    title: 'Pet Grooming',
    short: 'Haircuts, bathing, brushing and styling.',
    description:
      'Breed-appropriate haircuts and coat care, finished by hand so your pet looks and feels their best.',
    features: ['Haircuts', 'Bathing', 'Brushing', 'Styling'],
    icon: Scissors,
    image: images.svcGrooming,
    compare: { before: images.baGroomingBefore, after: images.baGroomingAfter, beforeLabel: 'Overgrown coat', afterLabel: 'Trimmed & styled', isSample: true },
    offered: true,
  },
  {
    slug: 'spa',
    title: 'Pet Spa',
    short: 'Relaxing baths and coat conditioning.',
    description:
      'Calm, unhurried spa baths with coat conditioning and hygiene care — a reset for skin and coat.',
    features: ['Relaxing spa baths', 'Coat conditioning', 'Hygiene care'],
    icon: Bath,
    image: images.svcSpa,
    compare: { before: images.baSpaBefore, after: images.baSpaAfter, beforeLabel: 'Muddy coat', afterLabel: 'Clean & fluffy', isSample: true },
    offered: true,
  },
  {
    slug: 'daycare',
    title: 'Pet Daycare',
    short: 'Play, socialise and stay happy.',
    description:
      'Supervised days filled with play and socialisation, so your pet comes home tired and content.',
    features: ['Supervised activities', 'Socialisation', 'Daily playtime'],
    icon: PawPrint,
    image: images.svcDaycare,
    compare: { before: images.baDaycareBefore, after: images.svcDaycare, beforeLabel: 'Waiting at home', afterLabel: 'Playing with friends', isSample: true },
    offered: true,
  },
  {
    slug: 'boarding',
    title: 'Pet Boarding',
    short: 'Safe, comfortable stays.',
    description:
      'A comfortable home-from-home while you are away, with supervised stays and daily care routines.',
    features: ['Comfortable accommodation', 'Supervised stays', 'Daily care'],
    icon: BedDouble,
    image: images.svcBoarding,
    compare: { before: images.baBoardingBefore, after: images.svcBoarding, beforeLabel: 'Ready for check-in', afterLabel: 'Comfy & cared for', isSample: true },
    offered: true,
  },
  {
    slug: 'store',
    title: 'Pet Store',
    short: 'Food, toys and accessories.',
    description: 'A curated selection of food, treats, toys and accessories, chosen with care.',
    features: ['Food', 'Toys', 'Accessories'],
    icon: ShoppingBag,
    image: images.svcStore,
    compare: { before: images.baStoreBefore, after: images.baStoreAfter, beforeLabel: 'Worn tennis ball', afterLabel: 'New favourite', isSample: true },
    offered: true,
  },
  {
    slug: 'veterinary',
    title: 'Veterinary Care',
    short: 'Consultations and health services.',
    description: 'Consultations and basic health services. Enable only if a licensed vet is on staff.',
    features: ['Consultations', 'Basic health services'],
    icon: Stethoscope,
    image: images.svcVet,
    offered: false, // ← set to true only if veterinary services are actually offered
  },
];

export const services = allServices.filter((s) => s.offered);
export const getService = (slug: string) => services.find((s) => s.slug === slug);
