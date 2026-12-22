import { useRef } from 'react';
import { useGsap } from '@/hooks/useGsap';
import { revealLines, revealUp } from '@/animations/scrollAnimations';
import { gsap } from '@/animations/gsapConfig';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PawDecor } from '@/components/common/PawMark';
import { BookingForm } from './BookingForm';

export function BookingSection() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    const r = root.current!;
    revealLines(r, r);
    revealUp('[data-heading] [data-reveal]', r, { delay: 0.2 });
    gsap.from('[data-form-wrap]', { y: 70, rotateX: 8, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '[data-form-wrap]', start: 'top 85%', once: true } });
  });
  return (
    <section ref={root} id="book" className="section relative scroll-mt-4 bg-beige" aria-labelledby="book-title">
      <PawDecor className="left-[5%] top-24 h-10 w-10 text-wheat-deep" rotate={-18} />
      <PawDecor className="right-[7%] top-40 h-8 w-8 text-wheat-deep" rotate={22} />
      <div className="container-x">
        <SectionHeading
          id="book-title"
          eyebrow="Booking"
          title="Request an Appointment"
          subtitle="Tell us about you and your pet, pick a time that suits you, and we'll take it from there."
        />
        <div data-form-wrap className="mt-12" style={{ perspective: 1600 }}>
          <BookingForm />
        </div>
      </div>
    </section>
  );
}
