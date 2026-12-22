import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { hasContact, site, whatsappLink } from '@/config/site';
import { useSeo } from '@/hooks/useSeo';
import { PageHero } from '@/components/common/PageHero';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';
import { Button } from '@/components/common/Button';

export default function Contact() {
  useSeo({ title: 'Contact', description: `Get in touch with ${site.name} about grooming, spa, daycare and boarding.` });
  const { phone, email, address, city, hours } = site.contact;
  const wa = whatsappLink();
  return (
    <>
      <PageHero eyebrow="Contact" title={["We'd Love to Hear", 'From You']} subtitle="Questions about a service, a product or your pet's needs? Send us a message." />
      <section className="section pt-12" aria-label="Contact details and form">
        <div className="container-x grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-[var(--radius-card)] bg-forest-deep p-8 text-sage sm:p-10">
            <h2 className="text-2xl font-bold text-cream">Get in touch</h2>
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
                <DevNote className="mt-4">Add phone, email, address and hours in src/config/site.ts to show them here.</DevNote>
              </>
            )}
            {wa && <Button href={wa} external variant="light" className="mt-8" leadingIcon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}>Chat on WhatsApp</Button>}
            <SocialIcons className="mt-8" />
          </div>
          <div className="card-surface p-6 sm:p-10">
            <h2 className="mb-6 text-2xl font-bold">Send a message</h2>
            <EnquiryForm defaultSubject="General enquiry" />
          </div>
        </div>
      </section>
    </>
  );
}
