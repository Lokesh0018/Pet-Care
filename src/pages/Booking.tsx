import { useSeo } from '@/hooks/useSeo';
import { PageHero } from '@/components/common/PageHero';
import { BookingForm } from '@/components/booking/BookingForm';

export default function Booking() {
  useSeo({ title: 'Book an Appointment', description: 'Request a grooming, spa, daycare or boarding appointment online.' });
  return (
    <>
      <PageHero eyebrow="Booking" title={['Book an Appointment']} subtitle="Tell us about you and your pet, pick a time that suits you, and we'll take it from there." />
      <section className="section pt-12" aria-label="Appointment request form">
        <div className="container-x">
          <BookingForm />
        </div>
      </section>
    </>
  );
}
