import { useRef } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { hasContact, site } from '@/config/site';
import { navItems, sectionHref } from '@/data/navigation';
import { services } from '@/data/services';
import { useGsap } from '@/hooks/useGsap';
import { gsap } from '@/animations/gsapConfig';
import { Logo } from '@/components/common/Logo';
import { PawMark } from '@/components/common/PawMark';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';
import { PawTrail, PeekingCat, PeekingDog, WalkingCat, WalkingDog } from './FooterPets';

const linkCls = 'group/link inline-flex items-center text-wheat/80 transition-colors duration-200 hover:text-cream';
const dot = <span aria-hidden="true" className="mr-0 h-1.5 w-0 rounded-full bg-honey transition-all duration-300 group-hover/link:mr-2 group-hover/link:w-1.5" />;

export function Footer() {
  const root = useRef<HTMLDivElement>(null);
  const { phone, email, address, city, hours } = site.contact;

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    const st = () => ({ trigger: r, start: 'top 92%', once: true });
    gsap.from('[data-pet]', { yPercent: 100, duration: 1, stagger: 0.3, ease: 'back.out(1.5)', scrollTrigger: st() });
    gsap.from('[data-bubble]', { scale: 0, autoAlpha: 0, transformOrigin: '0% 100%', duration: 0.55, delay: 1.1, ease: 'back.out(2)', scrollTrigger: st() });
    gsap.from('[data-f-reveal]', { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 80%', once: true } });
  });

  return (
    <div ref={root} className="relative mt-6 sm:mt-8">
      {/* Pets peeking over the top edge of the footer (paws rest on the edge) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-11px)] z-10 overflow-hidden">
        <div className="container-x flex items-end justify-between px-10 sm:px-14 lg:px-20">
          <div className="relative">
            <div data-pet className="group pointer-events-auto w-24 sm:w-32 lg:w-40">
              <PeekingDog className="w-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5" />
            </div>
            <div data-bubble className="absolute left-[88%] top-1 hidden whitespace-nowrap rounded-2xl rounded-bl-sm bg-walnut px-3 py-1 shadow-md sm:block">
              <span className="hand text-base text-cream">See you soon!</span>
            </div>
          </div>
          <div data-pet className="group pointer-events-auto w-[5.5rem] sm:w-28 lg:w-36">
            <PeekingCat className="w-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5" delay={2.2} />
          </div>
        </div>
      </div>

    <footer className="relative isolate overflow-hidden rounded-t-[40px] bg-espresso text-wheat">
      {/* Background: glows + walking paw trails */}
      <div aria-hidden="true" className="absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-toffee/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-24 -z-10 h-80 w-80 rounded-full bg-honey/10 blur-3xl" />
      <PawTrail className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70%] text-white/[0.07]" top={14} amp={8} />
      <PawTrail className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-[70%] text-honey/[0.08] md:block" top={72} amp={6} steps={14} delay={4.5} reverse />

      <div className="container-x relative">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 pb-6 pt-11 md:gap-10 lg:grid-cols-[1.3fr_1.3fr_1fr_1.3fr] lg:pt-14">
          <div data-f-reveal className="col-span-2 md:col-span-1">
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-wheat/80">{site.description}</p>
            <SocialIcons className="mt-5" />
          </div>

          <nav aria-label="Quick links" data-f-reveal>
            <h2 className="font-display text-base font-semibold text-cream">Quick Links</h2>
            <ul className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {[...navItems, { label: 'Pricing', id: 'pricing' }, { label: 'Book Appointment', id: 'book' }].map((n) => (
                <li key={n.id}><a href={sectionHref(n.id)} className={linkCls}>{dot}{n.label}</a></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Our services" data-f-reveal>
            <h2 className="font-display text-base font-semibold text-cream">Our Services</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {services.map((s) => (
                <li key={s.slug}><a href={sectionHref(`service-${s.slug}`)} className={linkCls}>{dot}{s.title}</a></li>
              ))}
            </ul>
          </nav>

          <div data-f-reveal className="col-span-2 md:col-span-1">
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

      {/* Walking pets: they stroll along the top of the bottom bar */}
      <div aria-hidden="true" className="relative h-16 motion-reduce:hidden sm:h-[76px]">
        <div className="walker absolute inset-x-0 bottom-0" style={{ '--walk': '26s' } as React.CSSProperties}>
          <WalkingDog className="w-[86px] sm:w-[108px]" />
        </div>
        <div className="walker walker-rev absolute inset-x-0 bottom-0" style={{ '--walk': '34s', '--walk-delay': '-12s' } as React.CSSProperties}>
          <WalkingCat className="w-[82px] -scale-x-100 sm:w-[100px]" />
        </div>
      </div>

      {/* Bottom bar (the ground) */}
      <div className="relative bg-[#1d130b]">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-wheat/70 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p className="flex items-center gap-1.5">Made with care for pets <PawMark className="h-3.5 w-3.5 text-honey" /></p>
        </div>
      </div>
    </footer>
    </div>
  );
}
