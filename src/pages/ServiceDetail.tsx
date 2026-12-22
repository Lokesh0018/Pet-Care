import { useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { getService, services } from '@/data/services';
import { useSeo } from '@/hooks/useSeo';
import { useGsap } from '@/hooks/useGsap';
import { gsap } from '@/animations/gsapConfig';
import { maskReveal } from '@/animations/scrollAnimations';
import { Img } from '@/components/common/Img';
import { Button } from '@/components/common/Button';
import { ServiceCard } from '@/components/services/ServiceCard';
import { BookingCta } from '@/components/booking/BookingCta';
import { imgUrl } from '@/lib/img';
import NotFound from './NotFound';

export default function ServiceDetail() {
  const { slug = '' } = useParams();
  const s = getService(slug);
  const root = useRef<HTMLElement>(null);
  useSeo({ title: s?.title ?? 'Service not found', description: s?.description, image: s ? imgUrl(s.image, 1200, 630) : undefined });
  useGsap(root, (c) => {
    if (c.reduced || !s) return;
    const tl = gsap.timeline({ delay: 0.2 });
    tl.from('[data-i]', { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.9 });
    maskReveal(root.current!.querySelector('[data-mask]')!, undefined, { delay: 0.3 });
  }, [slug]);

  if (!s) return <NotFound />;
  const others = services.filter((x) => x.slug !== s.slug).slice(0, 3);
  return (
    <>
      <section ref={root} className="bg-beige pb-20 pt-32 md:pt-40" aria-labelledby="svc-title">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span data-i className="grid h-14 w-14 place-items-center rounded-2xl bg-sage text-forest"><s.icon className="h-7 w-7" aria-hidden="true" /></span>
            <h1 id="svc-title" data-i className="h-section mt-6">{s.title}</h1>
            <p data-i className="lead mt-5 max-w-lg">{s.description}</p>
            <ul data-i className="mt-7 space-y-3">
              {s.features.map((f) => <li key={f} className="flex items-center gap-3"><Check className="h-5 w-5 text-forest" aria-hidden="true" /> {f}</li>)}
            </ul>
            <div data-i className="mt-9 flex flex-wrap gap-3">
              {s.slug === 'store' ? <Button to="/shop">Visit the shop</Button> : <Button to={`/book?service=${s.slug}`} magnetic>Book {s.title}</Button>}
              <Button to="/contact" variant="outline">Ask a question</Button>
            </div>
          </div>
          <div data-mask className="aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] lg:aspect-square">
            <Img asset={s.image} width={900} height={900} sizes="(min-width: 1024px) 50vw, 100vw" priority />
          </div>
        </div>
      </section>
      {others.length > 0 && (
        <section className="section" aria-labelledby="more-title">
          <div className="container-x">
            <h2 id="more-title" className="text-3xl font-bold">More ways we care</h2>
            <div className="perspective mt-8 grid gap-5 md:grid-cols-3">
              {others.map((o) => <ServiceCard key={o.slug} service={o} featured />)}
            </div>
          </div>
        </section>
      )}
      <BookingCta />
    </>
  );
}
