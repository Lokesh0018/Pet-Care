import { useRef } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { hasContact, site, whatsappLink } from '@/config/site';
import { useGsap } from '@/hooks/useGsap';
import { depthReveal, revealLines, revealUp } from '@/animations/scrollAnimations';
import { SectionHeading } from '@/components/common/SectionHeading';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';
import { Button } from '@/components/common/Button';
import { PawMark } from '@/components/common/PawMark';

export function ContactSection() {
  const root = useRef<HTMLElement>(null);
  const { phone, email, address, city, hours } = site.contact;
  const wa = whatsappLink();
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-heading] [data-reveal]', r, { delay: 0.2 });
    depthReveal('[data-card]', r.querySelector('[data-grid]')!, 0.15);
  });
  return (
    <section ref={root} id="contact" className="section relative" aria-labelledby="contact-title">
      <div className="container-x">
        <SectionHeading
          id="contact-title"
          eyebrow="Contact"
          title="We'd Love to Hear From You"
          subtitle="Questions about a service, a product or your pet's needs? Send us a message."
        />
        <div data-grid className="perspective mt-12 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8">
          <div data-card className="relative isolate overflow-hidden rounded-[var(--radius-card)] bg-forest-deep p-8 text-sage sm:p-10">
            <PawMark className="pointer-events-none absolute -bottom-10 -right-10 -z-10 h-56 w-56 rotate-[-18deg] text-white/[0.05]" />
            <h3 className="text-2xl font-bold text-cream">Get in touch</h3>
            {hasContact() ? (
              <address className="mt-6 space-y-4 not-italic">
                {phone && <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-3 hover:text-cream"><Phone className="h-5 w-5" aria-hidden="true" /> {phone}</a>}
                {email && <a href={`mailto:${email}`} className="flex items-center gap-3 hover:text-cream"><Mail className="h-5 w-5" aria-hidden="true" /> {email}</a>}
                {address && <p className="flex items-start gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /> {address}{city ? `, ${city}` : ''}</p>}
                {hours.map((h) => <p key={h.days} className="flex items-start gap-3"><Clock className="mt-0.5 h-5 w-5" aria-hidden="true" /> {h.days}: {h.time}</p>)}
              </address>
            ) : (
              <>
                <p className="mt-4">Use the form and we'll get back to you.</p>
                <DevNote className="mt-4 text-charcoal">Add phone, email, address and hours in src/config/site.ts to show them here.</DevNote>
              </>
            )}
            {wa && <Button href={wa} external variant="light" className="mt-8" leadingIcon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}>Chat on WhatsApp</Button>}
            <SocialIcons className="mt-8" />
          </div>
          <div data-card className="card-surface p-6 sm:p-10">
            <h3 className="mb-6 text-2xl font-bold">Send a message</h3>
            <EnquiryForm defaultSubject="General enquiry" />
          </div>
        </div>
      </div>
    </section>
  );
}
