import { useRef } from 'react';
import { ArrowUpRight, CalendarHeart, Clock, Mail, MapPin, MessageCircle, Phone, ShoppingBag, Sparkles, type LucideIcon } from 'lucide-react';
import { site, whatsappLink } from '@/config/site';
import { sectionHref } from '@/data/navigation';
import { useGsap } from '@/hooks/useGsap';
import { gsap } from '@/animations/gsapConfig';
import { revealLines, revealUp, replay, scrollFrom, scrollFromTo, whileVisible } from '@/animations/scrollAnimations';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { SocialIcons } from '@/components/common/SocialIcons';
import { DevNote } from '@/components/common/DevNote';
import { PawMark } from '@/components/common/PawMark';

const topics = ['General question', 'Services', 'Shop products', 'Feedback'];

const shortcuts = [
  { icon: CalendarHeart, label: 'Book an appointment', href: sectionHref('book') },
  { icon: ShoppingBag, label: 'Ask about a product', href: sectionHref('shop') },
  { icon: Sparkles, label: 'Explore our services', href: sectionHref('services') },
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
    const st = () => replay(r, 'top 75%');
    gsap.fromTo('[data-card]', { clipPath: 'inset(6% 4% 6% 4% round 48px)', y: 50 }, { clipPath: 'inset(0% 0% 0% 0% round 40px)', y: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: st() });
    revealLines(r, r, 0.2);
    revealUp('[data-reveal]', r, { delay: 0.35, stagger: 0.08 });
    scrollFrom('[data-form-side]', { x: 40, autoAlpha: 0, duration: 1.1, delay: 0.3, ease: 'expo.out' }, st());
    scrollFromTo('[data-draw]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, delay: 0.9, stagger: 0.3, ease: 'power2.inOut' }, st());
    whileVisible(r, gsap.to('[data-watermark]', { rotate: 8, y: -10, duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  });

  return (
    <section ref={root} id="contact" className="section relative" aria-labelledby="contact-title">
      <div className="container-x">
        <div data-card className="grid overflow-hidden rounded-[2.5rem] bg-white shadow-[var(--shadow-lift)] lg:grid-cols-[0.92fr_1.08fr]">
          {/* Info panel */}
          <div className="relative isolate overflow-hidden bg-walnut px-6 py-12 text-cream sm:px-12 sm:py-14">
            <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(#fcf7ef_1.2px,transparent_1.2px)] [background-size:20px_20px]" />
            <div aria-hidden="true" className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full glow text-toffee/60" />
            <div data-watermark aria-hidden="true" className="pointer-events-none absolute -bottom-12 -right-10 -z-10 -rotate-12"><PawMark className="h-64 w-64 text-cream/[0.06]" /></div>

            <p className="inline-flex items-center gap-2 rounded-full bg-cream/10 px-3.5 py-1.5 font-display text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-wheat" data-reveal>Contact</p>
            <h2 id="contact-title" className="mt-5 font-display font-bold leading-[1.05] text-cream" style={{ fontSize: 'clamp(2.2rem, 3vw + 1rem, 3.6rem)' }}>
              <span className="line-mask"><span>We'd Love to</span></span>
              <span className="line-mask">
                <span>
                  Hear From{' '}
                  <span className="relative inline-block">
                    <span className="hand text-[1.2em] font-semibold text-honey">You.</span>
                    <svg aria-hidden="true" viewBox="0 0 120 14" className="absolute -bottom-1 left-0 h-3 w-full text-honey/70" preserveAspectRatio="none">
                      <path data-draw d="M2 9 Q 15 2 30 8 T 60 8 T 90 8 T 118 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
                    </svg>
                  </span>
                </span>
              </span>
            </h2>
            <p className="mt-5 max-w-md text-lg text-wheat/90" data-reveal>
              Questions about a service, a product or your pet's needs? Send us a message.
            </p>

            {methods.length > 0 || hours.length > 0 ? (
              <div className="mt-10 space-y-3" data-reveal>
                {methods.map(({ icon: Icon, label, value, href, external }) => {
                  const inner = (
                    <>
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream/10 text-honey"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-wheat/70">{label}</span>
                        <span className="block break-words font-medium text-cream">{value}</span>
                      </span>
                    </>
                  );
                  return href ? (
                    <a key={label} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex items-center gap-4 rounded-2xl p-2 transition-colors duration-200 hover:bg-cream/[0.07]">{inner}</a>
                  ) : (
                    <address key={label} className="flex items-center gap-4 p-2 not-italic">{inner}</address>
                  );
                })}
                {hours.length > 0 && (
                  <div className="flex gap-4 p-2">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream/10 text-honey"><Clock className="h-5 w-5" aria-hidden="true" /></span>
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-wheat/70">Opening hours</span>
                      <dl className="mt-0.5 grid grid-cols-[auto_1fr] gap-x-4 text-sm">
                        {hours.map((h) => (
                          <div key={h.days} className="contents">
                            <dt className="font-medium text-cream">{h.days}</dt>
                            <dd className="text-wheat/90">{h.time}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <DevNote className="mt-10 text-charcoal">Add phone, email, WhatsApp, address and hours in src/config/site.ts to show them here.</DevNote>
            )}

            <nav aria-label="Other ways we can help" className="mt-10" data-reveal>
              <p className="text-xs font-semibold uppercase tracking-wider text-wheat/70">Or jump straight to</p>
              <ul className="mt-3 space-y-2">
                {shortcuts.map(({ icon: Icon, label, href }) => (
                  <li key={label}>
                    <a href={href} className="group flex items-center gap-3 rounded-2xl border border-cream/15 px-4 py-3 font-medium text-cream transition-colors duration-200 hover:border-honey/60 hover:bg-cream/[0.06]">
                      <Icon className="h-5 w-5 text-honey" aria-hidden="true" />
                      {label}
                      <ArrowUpRight className="ml-auto h-4 w-4 text-wheat/70 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-honey" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <SocialIcons className="mt-8" />

            {/* Handwritten pointer to the form (desktop) */}
            <div aria-hidden="true" className="pointer-events-none absolute right-6 top-14 hidden text-honey xl:block">
              <span className="hand block rotate-6 text-2xl">say hello!</span>
              <svg viewBox="0 0 80 60" className="ml-10 mt-1 h-12 w-16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path data-draw pathLength={1} strokeDasharray="1" d="M6 6 C 30 10, 50 22, 66 46" />
                <path data-draw pathLength={1} strokeDasharray="1" d="M56 44 L 67 48 L 68 36" />
              </svg>
            </div>
          </div>

          {/* Form */}
          <div data-form-side className="px-6 py-10 sm:px-12 sm:py-14">
            <div className="mb-7">
              <h3 className="text-2xl font-bold sm:text-3xl">Send a message</h3>
              <p className="mt-1.5 text-muted">We'll reply to the email or phone number you give us.</p>
            </div>
            <EnquiryForm topics={topics} />
          </div>
        </div>
      </div>
    </section>
  );
}
