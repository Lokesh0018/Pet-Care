import { useRef } from 'react';
import { Clock, Mail, MapPin, MessageCircle, MessagesSquare, PenLine, Phone, Reply, type LucideIcon } from 'lucide-react';
import { hasContact, site, whatsappLink } from '@/config/site';
import { useGsap } from '@/hooks/useGsap';
import { gsap } from '@/animations/gsapConfig';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';
import { PawDecor } from '@/components/common/PawMark';

const topics = ['General question', 'Services', 'Shop products', 'Feedback'];

const steps = [
  { icon: PenLine, title: 'Tell us what you need', text: 'A question about a service, a product or your pet.' },
  { icon: Reply, title: 'We reply to you', text: 'By the email or phone number you give us.' },
  { icon: MessagesSquare, title: 'Plan it together', text: 'A visit, an order or simply the answer you need.' },
];

interface Method { icon: LucideIcon; label: string; value: string; href?: string; external?: boolean }

export function ContactSection() {
  const root = useRef<HTMLElement>(null);
  const { phone, email, address, city, hours } = site.contact;
  const wa = whatsappLink();
  const methods = [
    phone && { icon: Phone, label: 'Call us', value: phone, href: `tel:${phone.replace(/\s/g, '')}` },
    email && { icon: Mail, label: 'Email us', value: email, href: `mailto:${email}` },
    wa && { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: wa, external: true },
    address && { icon: MapPin, label: 'Visit us', value: city ? `${address}, ${city}` : address },
  ].filter(Boolean) as Method[];

  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-step]', { x: -30, autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '[data-steps]', start: 'top 85%', once: true } });
    gsap.from('[data-form-card]', { y: 70, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
    gsap.fromTo('[data-squiggle]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, delay: 0.6, ease: 'power2.inOut', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
  });

  return (
    <section ref={root} id="contact" className="section relative overflow-hidden" aria-labelledby="contact-title">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-wheat/50 blur-3xl" />
      <PawDecor className="pointer-events-none absolute right-8 top-20 hidden h-20 w-20 text-wheat-deep/50 xl:block" rotate={16} />

      <div className="container-x relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* Intro, how it works, contact details */}
        <div>
          <p className="eyebrow" data-reveal>Contact</p>
          <h2 id="contact-title" className="h-section mt-5">
            <span className="line-mask"><span>We'd Love to</span></span>
            <span className="line-mask">
              <span>
                Hear From{' '}
                <span className="relative inline-block">
                  <span className="hand text-[1.25em] font-semibold text-walnut">You.</span>
                  <svg aria-hidden="true" viewBox="0 0 120 14" className="absolute -bottom-1 left-0 h-3 w-full text-honey" preserveAspectRatio="none">
                    <path data-squiggle d="M2 9 Q 15 2 30 8 T 60 8 T 90 8 T 118 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
                  </svg>
                </span>
              </span>
            </span>
          </h2>
          <p className="lead mt-5 max-w-md text-pretty" data-reveal>
            Questions about a service, a product or your pet's needs? Send us a message.
          </p>

          <ol data-steps className="relative mt-10 space-y-6 before:absolute before:bottom-6 before:left-6 before:top-6 before:w-px before:border-l-2 before:border-dashed before:border-wheat-deep">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} data-step className="relative flex gap-4">
                <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-walnut shadow-[var(--shadow-soft)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-honey text-[0.65rem] font-bold text-espresso">{i + 1}</span>
                </span>
                <span className="pt-1">
                  <span className="block font-display font-semibold text-charcoal">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>

          {hasContact() || wa ? (
            <div className="mt-10" data-reveal>
              <ul className="grid gap-3 sm:grid-cols-2">
                {methods.map(({ icon: Icon, label, value, href, external }) => {
                  const inner = (
                    <>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-wheat text-walnut"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
                        <span className="block break-words font-medium text-charcoal">{value}</span>
                      </span>
                    </>
                  );
                  const cls = 'flex items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-[var(--shadow-soft)]';
                  return (
                    <li key={label}>
                      {href ? (
                        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={cls + ' transition-colors duration-200 hover:bg-cream'}>{inner}</a>
                      ) : (
                        <address className={cls + ' not-italic'}>{inner}</address>
                      )}
                    </li>
                  );
                })}
              </ul>
              {hours.length > 0 && (
                <div className="mt-3 flex gap-3 rounded-2xl bg-white p-3 pr-4 shadow-[var(--shadow-soft)]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-wheat text-walnut"><Clock className="h-5 w-5" aria-hidden="true" /></span>
                  <dl className="grid flex-1 grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-sm">
                    {hours.map((h) => (
                      <div key={h.days} className="contents">
                        <dt className="font-medium text-charcoal">{h.days}</dt>
                        <dd className="text-muted">{h.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          ) : (
            <DevNote className="mt-10">Add phone, email, WhatsApp, address and hours in src/config/site.ts to show them here.</DevNote>
          )}
          <SocialIcons tone="light" className="mt-6" />
        </div>

        {/* Form */}
        <div data-form-card className="relative self-start">
          <div aria-hidden="true" className="absolute inset-x-6 -bottom-3 top-6 rotate-[1.5deg] rounded-[2rem] bg-wheat" />
          <div className="relative rounded-[2rem] bg-white p-6 shadow-[var(--shadow-lift)] sm:p-10">
          <div className="mb-6 flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-walnut text-cream">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-2xl font-bold">Send a message</h3>
              <p className="text-sm text-muted">All fields are required.</p>
            </div>
          </div>
          <EnquiryForm topics={topics} />
          </div>
        </div>
      </div>
    </section>
  );
}
