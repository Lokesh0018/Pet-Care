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

const linkCls = 'group/link inline-flex items-center text-wheat/80 transition-colors duration-200 hover:text-cream';
const dot = <span aria-hidden="true" className="mr-0 h-1.5 w-0 rounded-full bg-honey transition-all duration-300 group-hover/link:mr-2 group-hover/link:w-1.5" />;

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 font-display text-base font-semibold text-cream">
      <PawMark className="h-3.5 w-3.5 -rotate-12 text-honey" />
      {children}
    </h2>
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

      <footer className="relative isolate overflow-hidden rounded-t-[40px] bg-espresso text-wheat">
        <FooterSky />
        <div aria-hidden="true" className="footer-lip pointer-events-none absolute inset-x-0 top-0 z-[1] h-7 rounded-t-[40px]" />

        <div className="container-x relative z-10">
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 pb-4 pt-11 md:gap-10 lg:grid-cols-[1.3fr_1.3fr_1fr_1.3fr] lg:pt-14">
            <div data-f-reveal className="col-span-2 md:col-span-1">
              <Logo tone="light" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-wheat/80">{site.description}</p>
              <SocialIcons className="mt-5" />
            </div>

            <nav aria-label="Quick links" data-f-reveal>
              <Heading>Quick Links</Heading>
              <ul className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {[...navItems, { label: 'Pricing', id: 'pricing' }, { label: 'Book Appointment', id: 'book' }].map((n) => (
                  <li key={n.id}><a href={sectionHref(n.id)} className={linkCls}>{dot}{n.label}</a></li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Our services" data-f-reveal>
              <Heading>Our Services</Heading>
              <ul className="mt-4 space-y-2 text-sm">
                {services.map((s) => (
                  <li key={s.slug}><a href={sectionHref(`service-${s.slug}`)} className={linkCls}>{dot}{s.title}</a></li>
                ))}
              </ul>
            </nav>

            <div data-f-reveal className="col-span-2 md:col-span-1">
              <Heading>Contact Us</Heading>
              {hasContact() ? (
                <address className="mt-4 space-y-3 text-sm not-italic">
                  {phone && (
                    <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-3 text-wheat/80 hover:text-cream">
                      <Phone className="h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {phone}
                    </a>
                  )}
                  {email && (
                    <a href={`mailto:${email}`} className="flex items-center gap-3 break-all text-wheat/80 hover:text-cream">
                      <Mail className="h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {email}
                    </a>
                  )}
                  {address && (
                    <p className="flex items-start gap-3 text-wheat/80">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {address}{city ? `, ${city}` : ''}
                    </p>
                  )}
                  {hours.map((h) => (
                    <p key={h.days} className="flex items-start gap-3 text-wheat/80">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-honey" aria-hidden="true" /> {h.days}: {h.time}
                    </p>
                  ))}
                </address>
              ) : (
                <div className="mt-4 space-y-3 text-sm">
                  <p className="text-wheat/80">Questions about grooming, spa or stays? We'd love to hear from you.</p>
                  <a href={sectionHref('contact')} className="inline-flex font-semibold text-cream underline decoration-honey decoration-2 underline-offset-4 hover:text-honey">Send us a message</a>
                  <DevNote className="text-charcoal">Add phone, email and address in src/config/site.ts.</DevNote>
                </div>
              )}
            </div>
          </div>
        </div>

        <FooterScene />

        {/* Bottom bar = the ground the pets walk on */}
        <div className="relative bg-[#1d130b]">
          <div className="container-x flex flex-col items-center justify-between gap-2 py-4 text-xs text-wheat/70 sm:flex-row sm:gap-4">
            <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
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
                    className="h-3.5 w-3.5 shrink-0 text-honey/75 transition-all duration-200 group-hover/dev:-translate-y-0.5 group-hover/dev:translate-x-0.5 group-hover/dev:text-honey"
                    aria-hidden="true"
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </div>
            <a
              href="#top"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 py-1.5 pl-4 pr-1.5 text-sm font-semibold text-cream transition-colors duration-200 hover:border-honey/60 hover:bg-white/5"
            >
              Back to top
              <span className="grid h-8 w-8 place-items-center rounded-full bg-honey text-espresso transition-transform duration-300 group-hover:-translate-y-0.5">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
