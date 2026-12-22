import { useRef } from 'react';
import { CalendarHeart, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { hasContact, site } from '@/config/site';
import { navItems, sectionHref } from '@/data/navigation';
import { services } from '@/data/services';
import { useGsap } from '@/hooks/useGsap';
import { gsap } from '@/animations/gsapConfig';
import { Logo } from '@/components/common/Logo';
import { PawMark } from '@/components/common/PawMark';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';
import { Button } from '@/components/common/Button';
import { PawTrail, PeekingCat, PeekingDog } from './FooterPets';

const linkCls = 'group/link inline-flex items-center text-wheat/80 transition-colors duration-200 hover:text-cream';
const dot = <span aria-hidden="true" className="mr-0 h-1.5 w-0 rounded-full bg-honey transition-all duration-300 group-hover/link:mr-2 group-hover/link:w-1.5" />;

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const { phone, email, address, city, hours } = site.contact;

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    const st = (start = 'top 85%') => ({ trigger: r, start, once: true });
    gsap.from('[data-f-reveal]', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: st() });
    gsap.from('[data-pet]', { yPercent: 105, duration: 1.1, stagger: 0.35, ease: 'back.out(1.6)', scrollTrigger: { trigger: '[data-stage]', start: 'top 95%', once: true } });
    gsap.from('[data-bubble]', { scale: 0, autoAlpha: 0, transformOrigin: '0% 100%', duration: 0.6, delay: 1.2, ease: 'back.out(2)', scrollTrigger: { trigger: '[data-stage]', start: 'top 95%', once: true } });
    gsap.from('[data-wordmark]', { yPercent: 40, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '[data-stage]', start: 'top 100%', once: true } });
  });

  return (
    <footer ref={root} className="relative isolate mt-10 overflow-hidden rounded-t-[40px] bg-espresso text-wheat">
      {/* Background: glows + walking paw trails */}
      <div aria-hidden="true" className="absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-toffee/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-24 -z-10 h-80 w-80 rounded-full bg-honey/10 blur-3xl" />
      <PawTrail className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70%] text-white/[0.07]" top={18} amp={9} />
      <PawTrail className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-[70%] text-honey/[0.08] md:block" top={66} amp={7} steps={14} delay={4.5} reverse />

      <div className="container-x relative">
        {/* CTA strip */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-dashed border-white/15 py-12 md:flex-row md:items-center" data-f-reveal>
          <h2 className="font-display font-bold leading-tight text-cream" style={{ fontSize: 'clamp(1.75rem, 2vw + 1rem, 2.6rem)' }}>
            Ready for a <span className="hand text-[1.15em] text-honey">pamper day?</span>
          </h2>
          <Button href={sectionHref('book')} variant="honey" leadingIcon={<CalendarHeart className="h-5 w-5" aria-hidden="true" />}>Book an appointment</Button>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div data-f-reveal>
            <Logo tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-wheat/80">{site.description}</p>
            <SocialIcons className="mt-6" />
          </div>

          <nav aria-label="Quick links" data-f-reveal>
            <h2 className="font-display text-base font-semibold text-cream">Quick Links</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[...navItems, { label: 'Pricing', id: 'pricing' }, { label: 'Book Appointment', id: 'book' }].map((n) => (
                <li key={n.id}><a href={sectionHref(n.id)} className={linkCls}>{dot}{n.label}</a></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Our services" data-f-reveal>
            <h2 className="font-display text-base font-semibold text-cream">Our Services</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {services.map((s) => (
                <li key={s.slug}><a href={sectionHref(`service-${s.slug}`)} className={linkCls}>{dot}{s.title}</a></li>
              ))}
            </ul>
          </nav>

          <div data-f-reveal>
            <h2 className="font-display text-base font-semibold text-cream">Contact Us</h2>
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

      {/* Stage: big wordmark with pets peeking over the ledge */}
      <div data-stage aria-hidden="true" className="relative h-[150px] overflow-hidden sm:h-[190px] lg:h-[230px]">
        <p data-wordmark className="pointer-events-none absolute inset-x-0 -bottom-[0.18em] select-none whitespace-nowrap text-center font-display font-bold leading-none tracking-tight text-white/[0.045]" style={{ fontSize: 'clamp(5rem, 19vw, 17rem)' }}>
          {site.name}
        </p>
        <div className="container-x relative h-full">
          <div data-pet className="group absolute bottom-0 left-2 w-32 sm:left-6 sm:w-44 lg:left-[8%] lg:w-52">
            <PeekingDog className="w-full transition-transform duration-300 ease-out group-hover:-translate-y-2" />
          </div>
          <div data-bubble className="absolute hidden rounded-2xl rounded-bl-sm bg-cream px-3.5 py-1.5 shadow-lg sm:bottom-[108px] sm:left-[9.75rem] sm:block lg:bottom-[128px] lg:left-[calc(8%+9.5rem)]">
            <span className="hand text-lg text-walnut">See you soon!</span>
          </div>
          <div data-pet className="group absolute bottom-0 right-2 w-28 sm:right-6 sm:w-40 lg:right-[10%] lg:w-48">
            <PeekingCat className="w-full transition-transform duration-300 ease-out group-hover:-translate-y-2" delay={2.2} />
          </div>
        </div>
      </div>

      {/* Ledge / bottom bar */}
      <div className="relative bg-[#1d130b]">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-wheat/70 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p className="flex items-center gap-1.5">Made with care for pets <PawMark className="h-3.5 w-3.5 text-honey" /></p>
        </div>
      </div>
    </footer>
  );
}
