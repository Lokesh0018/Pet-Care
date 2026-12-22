import { site } from '@/config/site';
import { services } from '@/data/services';
import { images } from '@/data/images';
import { imgUrl } from '@/lib/img';

/** LocalBusiness JSON-LD built only from configured data — nothing invented */
export function StructuredData() {
  const { phone, email, address, city } = site.contact;
  const sameAs = Object.values(site.social).filter(Boolean);
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.name,
    slogan: site.tagline,
    description: site.description,
    image: ((u) => (u.startsWith('/') && site.url ? site.url.replace(/\/$/, '') + u : u))(imgUrl(images.heroDog, 1200, 630)),
    ...(site.url && { url: site.url }),
    ...(phone && { telephone: phone }),
    ...(email && { email }),
    ...(address && { address: { '@type': 'PostalAddress', streetAddress: address, ...(city && { addressLocality: city }) } }),
    ...(sameAs.length && { sameAs }),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Pet care services',
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.description } })),
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
