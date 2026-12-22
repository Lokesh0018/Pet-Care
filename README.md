# PawCare — Premium Pet Care Website

An animated, 3D-enhanced single-page website for a pet grooming & care business, built with React 19, Vite, TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis and three.js (React Three Fiber).

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

Copy `.env.example` to `.env` and set:

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Public URL — used for canonical links, Open Graph and `sitemap.xml` |
| `VITE_API_URL` | Booking/enquiry API. Empty = clearly labelled **demo mode** (nothing is sent) |

## Structure

One page that scrolls top to bottom, plus a 404 page:

Cinematic video hero → Hero → Services → About → Gallery → Pricing → Testimonials → Shop → Booking CTA → Booking form → Contact → Footer

- Navigation links are in-page anchors (`/#services`, `/#book`, …) with smooth scrolling and a scroll-spy highlight. From the 404 page they return to the home page and scroll to the section.
- "Book this service" on a service card and the booking buttons on pricing plans pre-select that service or plan in the booking form (`src/lib/bookingIntent.ts`).
- Any unknown URL renders the animated 404 page (marked `noindex`).

The cinematic video hero (forward/reverse looping golden retriever clip) is documented in [docs/hero-video.md](docs/hero-video.md).

## Make it yours — business content

Everything business-specific lives in plain data files, separate from the UI:

| File | What to edit |
| --- | --- |
| `src/config/site.ts` | Name, tagline, phone, email, address, hours, WhatsApp number, socials, story video |
| `src/data/services.ts` | Services; set `offered: false` to hide one site-wide (vet care is off by default) |
| `src/data/pricing.ts` | Plans — prices are **samples** (`isPlaceholder: true` shows a "Sample price" tag) |
| `src/data/stats.ts` | Trust figures — hidden until you enter real values |
| `src/data/testimonials.ts` | Reviews — samples are labelled; star ratings only show when `verified: true` |
| `src/data/products.ts` | Shop products (enquiry flow, no checkout) |
| `src/data/gallery.ts`, `src/data/images.ts` | Photography (Unsplash placeholders — swap for your own) |

Empty contact fields are hidden; the WhatsApp button only appears with a valid number. In development, dashed "Dev note" boxes point to missing data — they never render in production.

## Booking API contract

See `src/api/client.ts`:

- `GET  /availability?date=YYYY-MM-DD` → `{ slots: { time, available }[] }`
- `POST /bookings` (+ `Idempotency-Key` header) → `{ reference, status: 'received' | 'confirmed' }`
- `POST /enquiries` → `{ reference }`

The UI only says "confirmed" when the backend returns `status: 'confirmed'`.

## Motion & performance notes

- GSAP animations are scoped with `gsap.matchMedia` (`src/hooks/useGsap.ts`) and fully reverted on unmount / route change.
- `prefers-reduced-motion` disables smooth scrolling, parallax and entrance animations; 3D scenes render a single still frame.
- three.js is code-split and only loads when a 3D scene nears the viewport; rendering pauses off-screen and uses fewer objects / lower DPR on small or low-core devices.
- Images are served as AVIF/WebP via the CDN with `srcset`, explicit dimensions and lazy loading below the fold.

## Deploying (Hostinger / Apache)

Run `npm run build` and upload the contents of `dist/`. The included `.htaccess` handles SPA routing and asset caching.
