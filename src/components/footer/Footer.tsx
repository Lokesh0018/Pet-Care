import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { hasContact, site } from '@/config/site';
import { navItems } from '@/data/navigation';
import { services } from '@/data/services';
import { Logo } from '@/components/common/Logo';
import { PawMark } from '@/components/common/PawMark';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';

export function Footer() {
  const { phone, email, address, city, hours } = site.contact;
  return (
    <footer className="relative mt-10 overflow-hidden rounded-t-[40px] bg-forest-deep text-sage">
      <PawMark className="pointer-events-none absolute -right-16 -top-10 h-80 w-80 rotate-[-18deg] text-white/[0.04]" />
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:py-20">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-sage/80">{site.description}</p>
          <SocialIcons className="mt-6" />
        </div>

        <nav aria-label="Quick links">
          <h2 className="font-display text-base font-semibold text-cream">Quick Links</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navItems.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-sage/80 transition-colors hover:text-cream">{n.label}</Link>
              </li>
            ))}
            <li><Link to="/book" className="text-sage/80 transition-colors hover:text-cream">Book Appointment</Link></li>
          </ul>
        </nav>

        <nav aria-label="Our services">
          <h2 className="font-display text-base font-semibold text-cream">Our Services</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`} className="text-sage/80 transition-colors hover:text-cream">{s.title}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-base font-semibold text-cream">Contact Us</h2>
          {hasContact() ? (
            <address className="mt-4 space-y-3 text-sm not-italic">
              {phone && (
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-3 text-sage/80 hover:text-cream">
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" /> {phone}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="flex items-center gap-3 text-sage/80 hover:text-cream">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> {email}
                </a>
              )}
              {address && (
                <p className="flex items-start gap-3 text-sage/80">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {address}{city ? `, ${city}` : ''}
                </p>
              )}
              {hours.map((h) => (
                <p key={h.days} className="flex items-start gap-3 text-sage/80">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {h.days}: {h.time}
                </p>
              ))}
            </address>
          ) : (
            <div className="mt-4 space-y-3 text-sm">
              <p className="text-sage/80">Questions about grooming, spa or stays? We'd love to hear from you.</p>
              <Link to="/contact" className="inline-flex font-semibold text-cream underline decoration-honey decoration-2 underline-offset-4">Send us a message</Link>
              <DevNote className="text-charcoal">Add phone, email and address in src/config/site.ts.</DevNote>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-sage/70 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p className="flex items-center gap-1.5">Made with care for pets <PawMark className="h-3.5 w-3.5 text-honey" /></p>
        </div>
      </div>
    </footer>
  );
}
