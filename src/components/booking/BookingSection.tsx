import { useRef } from 'react';
import { SectionWave } from '@/components/common/SectionWave';
import { Phone, Wallet } from 'lucide-react';
import { useGsap } from '@/hooks/useGsap';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { gsap } from '@/animations/gsapConfig';
import { PawDecor } from '@/components/common/PawMark';
import { BookingForm } from './BookingForm';

const promises = [
  { icon: Wallet, label: 'No payment needed' },
  { icon: Phone, label: 'We contact you to confirm' },
];

export function BookingSection() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-form-wrap]', { y: 70, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '[data-form-wrap]', start: 'top 85%', once: true } });
    gsap.fromTo('[data-squiggle]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, delay: 0.6, ease: 'power2.inOut', scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
  });

  return (
    <section ref={root} id="book" className="section relative scroll-mt-4 overflow-x-clip bg-beige" aria-labelledby="book-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(#dfc08c_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_40%)]" />
      <SectionWave edge="top" flip className="text-cream" />
      <PawDecor className="pointer-events-none absolute right-[6%] top-24 hidden h-16 w-16 text-wheat-deep/70 lg:block" rotate={22} />

      <div className="container-x relative">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="eyebrow" data-reveal>Booking</p>
            <h2 id="book-title" className="h-section mt-5">
              <span className="line-mask"><span>Request an</span></span>
              <span className="line-mask">
                <span className="relative inline-block">
                  <span className="hand text-[1.2em] font-semibold text-walnut">Appointment.</span>
                  <svg aria-hidden="true" viewBox="0 0 120 14" className="absolute -bottom-1 left-0 h-3 w-full text-honey" preserveAspectRatio="none">
                    <path data-squiggle d="M2 9 Q 15 2 30 8 T 60 8 T 90 8 T 118 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
                  </svg>
                </span>
              </span>
            </h2>
            <p className="lead mt-5 text-pretty" data-reveal>
              Tell us about you and your pet, pick a time that suits you, and we'll take it from there.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:items-end" data-reveal>
            {promises.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-charcoal shadow-[var(--shadow-soft)]">
                <Icon className="h-4 w-4 text-walnut" aria-hidden="true" /> {label}
              </li>
            ))}
          </ul>
        </div>
        <div data-form-wrap className="mt-12">
          <BookingForm />
        </div>
      </div>
      <SectionWave className="text-cream" />
    </section>
  );
}
