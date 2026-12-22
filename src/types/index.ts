import type { LucideIcon } from 'lucide-react';

export interface ImageAsset {
  /** Unsplash photo id (the part after "photo-") or an absolute URL for your own photos */
  src: string;
  alt: string;
  /** Focal point hint for cropping */
  focus?: 'center' | 'faces' | 'entropy' | 'bottom' | 'top';
  /** Extra CDN params, e.g. a focal-point crop: 'crop=focalpoint&fp-y=0.6&fp-z=1.2' */
  params?: string;
}

export interface Service {
  slug: string;
  title: string;
  short: string;
  description: string;
  features: string[];
  icon: LucideIcon;
  image: ImageAsset;
  /** Before / after pair for the comparison slider */
  compare?: {
    before: ImageAsset;
    after: ImageAsset;
    beforeLabel: string;
    afterLabel: string;
    /** Stock placeholders — shown with a visible "Sample photos" note until replaced with real results */
    isSample: boolean;
  };
  /** Only services with offered: true are shown anywhere on the site */
  offered: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  summary: string;
  /** null → "Price on request" */
  price: number | null;
  unit: string;
  /** true while the figure is a placeholder — shows a visible "Sample price" tag */
  isPlaceholder: boolean;
  recommended?: boolean;
  features: string[];
}

export interface Testimonial {
  id: string;
  customer: string;
  pet: string;
  quote: string;
  photo?: ImageAsset;
  /** Only shown when the review is verified */
  rating?: number;
  verified: boolean;
  /** Placeholder copy — rendered with a visible "Sample" label */
  isSample: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: 'Food' | 'Treats' | 'Toys' | 'Grooming' | 'Accessories';
  description: string;
  /** null → "Price on request" */
  price: number | null;
  image: ImageAsset;
  isSample: boolean;
}

export interface GalleryItem {
  id: string;
  image: ImageAsset;
  caption: string;
  category: 'Grooming' | 'Play' | 'Cats' | 'Family';
  /** Layout hint for the asymmetric grid */
  shape?: 'tall' | 'wide' | 'square';
}

export interface Stat {
  id: string;
  label: string;
  /** null hides the stat in production. Never invent these. */
  value: number | null;
  decimals?: number;
  suffix?: string;
}

export interface BookingRequest {
  customerName: string;
  phone: string;
  email: string;
  petName: string;
  petType: string;
  breed: string;
  service: string;
  plan?: string;
  date: string;
  time: string;
  notes: string;
}

export interface EnquiryRequest {
  name: string;
  contact: string;
  subject: string;
  message: string;
  productId?: string;
  quantity?: number;
}

export interface TimeSlot { time: string; available: boolean; }

export type SubmissionResult =
  | { ok: true; status: 'received' | 'confirmed'; reference: string; demo: boolean }
  | { ok: false; error: string };
