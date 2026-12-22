/**
 * Business configuration — the single source of truth for brand and contact details.
 * Leave a field empty ('') to hide it everywhere. Never put invented details here.
 */
export const site = {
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
    hours: [] as { days: string; time: string }[],
  },

  social: {
    instagram: '',
    facebook: '',
    youtube: '',
    x: '',
  },

  /** Optional brand story video (YouTube/Vimeo/MP4 URL). Empty → "Our Story" scrolls to About. */
  storyVideoUrl: '',
} as const;

export const hasContact = () =>
  Boolean(site.contact.phone || site.contact.email || site.contact.address);

export const whatsappLink = (text = `Hi ${site.name}, I'd like to know more.`) =>
  /^\d{10,15}$/.test(site.contact.whatsapp)
    ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(text)}`
    : null;
