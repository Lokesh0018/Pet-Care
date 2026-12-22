import { useRef } from 'react';
import { approach } from '@/data/about';
import { useSeo } from '@/hooks/useSeo';
import { useGsap } from '@/hooks/useGsap';
import { depthReveal } from '@/animations/scrollAnimations';
import { PageHero } from '@/components/common/PageHero';
import { AboutSection } from '@/components/about/AboutSection';
import { Testimonials } from '@/components/testimonials/Testimonials';
import { BookingCta } from '@/components/booking/BookingCta';

export default function About() {
  useSeo({ title: 'About Us', description: 'Because they are family — learn how PawCare looks after your pets.' });
  const root = useRef<HTMLElement>(null);
  useGsap(root, (c) => {
    if (c.reduced) return;
    depthReveal('[data-card]', root.current!, 0.12);
  });
  return (
    <>
      <PageHero eyebrow="About PawCare" title={['Care. Love. Always.']} subtitle="We're passionate about pets and dedicated to their well-being." />
      <AboutSection showCta={false} />
      <section ref={root} className="section bg-beige" aria-labelledby="approach-title">
        <div className="container-x">
          <h2 id="approach-title" className="h-section text-center">How we care</h2>
          <ul className="perspective mt-12 grid gap-5 md:grid-cols-3">
            {approach.map((a) => (
              <li key={a.title} data-card className="card-surface p-8">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sage text-forest"><a.icon className="h-7 w-7" aria-hidden="true" /></span>
                <h3 className="mt-5 text-xl font-semibold">{a.title}</h3>
                <p className="mt-2 text-muted">{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Testimonials />
      <BookingCta />
    </>
  );
}
