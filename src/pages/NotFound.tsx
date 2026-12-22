import { useSeo } from '@/hooks/useSeo';
import { Button } from '@/components/common/Button';
import { PawMark } from '@/components/common/PawMark';

export default function NotFound() {
  useSeo({ title: 'Page not found' });
  return (
    <section className="grid min-h-[80vh] place-items-center px-5 pt-28 text-center">
      <div>
        <PawMark className="mx-auto h-16 w-16 text-sage-deep" />
        <h1 className="h-section mt-6">This trail went cold</h1>
        <p className="lead mx-auto mt-4 max-w-md">We couldn't sniff out that page. Let's get you back on track.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/">Back home</Button>
          <Button to="/book" variant="outline">Book an appointment</Button>
        </div>
      </div>
    </section>
  );
}
