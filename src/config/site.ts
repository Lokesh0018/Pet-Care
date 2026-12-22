/**
 * Business configuration — the single source of truth for brand and contact details.
 * Leave a field empty ('') to hide it everywhere. Never put invented details here.
 */
export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  currency: string;
  contact: { phone: string; email: string; address: string; city: string; whatsapp: string; hours: { days: string; time: string }[] };
  social: { instagram: string; facebook: string; youtube: string; x: string };
  storyVideoUrl: string;
}

export const site: SiteConfig = {
  name: 'PawCare',
  tagline: 'Care. Love. Always.',
  description:
    'Grooming, spa, daycare and more — all under one roof for your beloved companions.',
  /** Public URL, e.g. https://www.pawcare.in — set VITE_SITE_URL in .env */
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') ?? '',
  locale: 'en-IN',
  currency: 'INR',

  contact: {
    phone: '', // e.g. '+91 98765 43210'
    email: '', // e.g. 'hello@pawcare.in'
    address: '', // full street address
    city: '',
    /** Digits only with country code, e.g. '919876543210'. Empty hides the WhatsApp button. */
    whatsapp: '',
    hours: [], // e.g. [{ days: 'Mon–Sat', time: '9:00 am – 7:00 pm' }]
  },

  social: {
    instagram: '',
    facebook: '',
    youtube: '',
    x: '',
  },

  /** Optional brand story video (YouTube/Vimeo/MP4 URL). Empty → "Our Story" scrolls to About. */
  storyVideoUrl: '',
};

export const hasContact = () =>
  Boolean(site.contact.phone || site.contact.email || site.contact.address);

export const whatsappLink = (text = `Hi ${site.name}, I'd like to know more.`) =>
  /^\d{10,15}$/.test(site.contact.whatsapp)
    ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(text)}`
    : null;
