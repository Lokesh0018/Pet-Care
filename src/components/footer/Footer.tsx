import { useRef, type ReactNode } from 'react';
import { ArrowUp, ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { hasContact, site } from '@/config/site';
import { navItems, sectionHref } from '@/data/navigation';
import { services } from '@/data/services';
import { useGsap } from '@/hooks/useGsap';
import { gsap, ScrollTrigger } from '@/animations/gsapConfig';
import { replay } from '@/animations/scrollAnimations';
import { Logo } from '@/components/common/Logo';
import { PawMark } from '@/components/common/PawMark';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';
import { PeekingPets } from './PeekingPets';
import { FooterSky } from './FooterSky';
import { FooterScene } from './FooterScene';

const linkCls = 'group/link inline-flex items-center text-wheat/80 transition-colors duration-200 hover:text-cream max-sm:min-h-11 max-sm:w-full max-sm:items-start max-sm:py-2.5 max-sm:text-[0.9375rem] max-sm:leading-normal';
// The honey dot slides in on hover; on phones (no hover) it is always shown as a list marker
const dot = <span aria-hidden="true" className="mr-0 h-1.5 w-0 shrink-0 rounded-full bg-honey transition-[margin,width] duration-300 group-hover/link:mr-2 group-hover/link:w-1.5 max-sm:ml-1 max-sm:mr-3 max-sm:mt-2 max-sm:w-1.5 max-sm:bg-honey/70" />;
// Phone-only band: full width, hairline on top, even vertical rhythm. Reset from sm up.
const band = 'max-sm:border-t max-sm:border-white/10 max-sm:py-7 sm:py-0';

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 font-display text-base font-semibold text-cream">
      <PawMark className="h-3.5 w-3.5 -rotate-12 text-honey" />
      {children}
    </h2>
  );
}

/** A link column. On phones every block is a full-width band split by a hairline, links in two columns. */
function LinkGroup({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <nav aria-label={label} data-f-reveal className={band}>
      <Heading>{title}</Heading>
      {children}
    </nav>
  );
}

export function Footer() {
  const root = useRef<HTMLDivElement>(null);
  const { phone, email, address, city, hours } = site.contact;

  useGsap(root, (c, el) => {
    // Freeze every CSS loop (stars, fireflies, pets) while the footer is off screen
    const vis = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => el.classList.toggle('scene-paused', !s.isActive),
    });
    el.classList.toggle('scene-paused', !vis.isActive);
    if (c.reduced) return;
    gsap.from('[data-f-reveal]', { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: replay(el, 'top 80%') });
  });

  return (
    <div ref={root} className="relative mt-6 sm:mt-8">
      <PeekingPets />

      <footer className="cv relative isolate overflow-hidden rounded-t-[40px] bg-espresso text-wheat">
        <FooterSky />
        <div aria-hidden="true" className="footer-lip pointer-events-none absolute inset-x-0 top-0 z-[1] h-7 rounded-t-[40px]" />

        <div className="container-x relative z-10">
          <div className="grid grid-cols-1 pb-2 pt-10 sm:pb-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-9 sm:pt-11 md:gap-10 lg:grid-cols-[1.3fr_1.3fr_1fr_1.3fr] lg:pt-14">
            <div data-f-reveal className="pb-7 sm:col-span-2 sm:pb-0 md:col-span-1">
              <Logo tone="light" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-wheat/80 max-sm:max-w-sm max-sm:text-[0.9375rem]">{site.description}</p>
              <SocialIcons className="mt-5" />
            </div>

            <LinkGroup title="Quick Links" label="Quick links">
              <ul className="mt-3 grid grid-cols-2 gap-x-4 text-sm sm:mt-4 sm:gap-x-6 sm:gap-y-2">
                {[...navItems, { label: 'Pricing', id: 'pricing' }, { label: 'Book Appointment', id: 'book' }].map((n) => (
                  <li key={n.id}><a href={sectionHref(n.id)} className={linkCls}>{dot}{n.label}</a></li>
                ))}
              </ul>
            </LinkGroup>

            <LinkGroup title="Our Services" label="Our services">
              <ul className="mt-3 grid gap-x-4 text-sm max-sm:grid-cols-2 sm:mt-4 sm:gap-x-6 sm:gap-y-2">
                {services.map((s) => (
                  <li key={s.slug}><a href={sectionHref(`service-${s.slug}`)} className={linkCls}>{dot}{s.title}</a></li>
                ))}
              </ul>
            </LinkGroup>

            <div data-f-reveal className={`${band} max-sm:pb-5 sm:col-span-2 md:col-span-1`}>
              <Heading>Contact Us</Heading>
              {hasContact() ? (
                <address className="mt-3 space-y-3 text-sm not-italic max-sm:space-y-0 sm:mt-4">
                  {phone && (
                    <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-3 text-wheat/80 hover:text-cream max-sm:min-h-11">
                      <Phone className="h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {phone}
                    </a>
                  )}
                  {email && (
                    <a href={`mailto:${email}`} className="flex items-center gap-3 break-all text-wheat/80 hover:text-cream max-sm:min-h-11">
                      <Mail className="h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {email}
                    </a>
                  )}
                  {address && (
                    <p className="flex items-start gap-3 text-wheat/80 max-sm:py-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {address}{city ? `, ${city}` : ''}
                    </p>
                  )}
                  {hours.map((h) => (
                    <p key={h.days} className="flex items-start gap-3 text-wheat/80 max-sm:py-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {h.days}: {h.time}
                    </p>
                  ))}
                </address>
              ) : (
                <div className="mt-3 space-y-3 text-sm sm:mt-4">
                  <p className="text-wheat/80 max-sm:text-[0.9375rem] max-sm:leading-relaxed">Questions about grooming, spa or stays? We'd love to hear from you.</p>
                  <a href={sectionHref('contact')} className="inline-flex min-h-11 items-center font-semibold text-cream underline decoration-honey decoration-2 underline-offset-4 hover:text-honey">Send us a message</a>
                  <DevNote className="text-charcoal">Add phone, email and address in src/config/site.ts.</DevNote>
                </div>
              )}
            </div>
          </div>
        </div>

        <FooterScene />

        {/* Bottom bar = the ground the pets walk on */}
        <div className="relative bg-[#1d130b]">
          <div className="container-x grid grid-cols-[1fr_auto] items-center gap-x-4 py-3 text-xs text-wheat/70 sm:flex sm:flex-row sm:justify-between sm:gap-4 sm:py-4">
            <p className="col-start-1 pt-1 sm:pt-0">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
            <div className="col-start-1 flex flex-wrap items-center gap-x-3 gap-y-1 sm:justify-center">
              <p className="hidden items-center gap-1.5 lg:inline-flex">
                Made with care for pets <PawMark className="h-3.5 w-3.5 text-honey" />
              </p>
              <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-honey/50 lg:inline-block" />
              <p className="inline-flex items-center gap-1">
                <span>Developed by</span>
                <a
                  href="https://shmtechnologies.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/dev inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-md px-0.5 font-display font-medium text-wheat/90 underline decoration-wheat/25 underline-offset-4 transition-colors duration-200 hover:text-cream hover:decoration-honey"
                >
                  SHM Technologies
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-honey/75 transition-[translate,color] duration-200 group-hover/dev:-translate-y-0.5 group-hover/dev:translate-x-0.5 group-hover/dev:text-honey"
                    aria-hidden="true"
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </div>
            <a
              href="#top"
              aria-label="Back to top"
              className="group col-start-2 row-span-2 row-start-1 inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-semibold text-cream transition-colors duration-200 sm:border sm:border-white/10 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:hover:border-honey/60 sm:hover:bg-white/5"
            >
              <span aria-hidden="true" className="max-sm:hidden">Back to top</span>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-honey text-espresso shadow-[0_6px_18px_-6px_rgba(224,165,79,0.7)] transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-8 sm:w-8 sm:shadow-none">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
