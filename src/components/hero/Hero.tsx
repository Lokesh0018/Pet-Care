import { useRef, useState } from 'react';
import { CalendarDays, Play, Scissors, Bath, PawPrint } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/animations/gsapConfig';
import { scrollToTarget } from '@/animations/smoothScroll';
import { useGsap } from '@/hooks/useGsap';
import { site } from '@/config/site';
import { images } from '@/data/images';
import { Button } from '@/components/common/Button';
import { sectionHref } from '@/data/navigation';
import { Img } from '@/components/common/Img';
import { Dialog } from '@/components/common/Dialog';
import { PawDecor } from '@/components/common/PawMark';
import { Canvas3D } from '@/components/three/Canvas3D';

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [videoOpen, setVideoOpen] = useState(false);

  useGsap(root, (c) => {
    // Scroll progress feeds the 3D scene even for reduced motion (it simply won't animate)
    ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (s) => { progress.current = s.progress; },
    });
    if (c.reduced) return;

    // Entrance plays when the section scrolls into view (it now sits below the cinematic video hero)
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
    tl.from('[data-hero="eyebrow"]', { y: 24, autoAlpha: 0, duration: 0.9 })
      .from('.line-mask > span', { yPercent: 115, rotate: 3, duration: 1.2, stagger: 0.12 }, '-=0.6')
      .from('[data-hero="copy"]', { y: 30, autoAlpha: 0, duration: 1 }, '-=0.8')
      .from('[data-hero="cta"] > *', { y: 30, scale: 0.92, autoAlpha: 0, stagger: 0.1, duration: 0.9 }, '-=0.75')
      .from('[data-hero="chips"] > *', { y: 16, autoAlpha: 0, stagger: 0.06, duration: 0.7 }, '-=0.6')
      .fromTo('[data-hero="mask"]',
        { clipPath: 'circle(0% at 62% 58%)' },
        { clipPath: 'circle(76% at 50% 50%)', duration: 1.7, ease: 'expo.inOut' }, 0.1)
      .from('[data-hero="mask"] img', { scale: 1.35, duration: 2.1 }, 0.3)
      .from('[data-hero="blob"]', { scale: 0.6, rotate: -25, autoAlpha: 0, duration: 1.6 }, 0.2)
      .from('[data-hero="cat"]', { scale: 0, rotate: -12, duration: 1.1, ease: 'back.out(1.6)' }, 1.1)
      .from('[data-hero="badge"]', { y: 30, rotateY: -35, autoAlpha: 0, duration: 1 }, 1.25)
      .from('[data-hero="note"]', { autoAlpha: 0, x: -14, duration: 0.8 }, 1.5);

    // Subtle ambient background drift
    gsap.to('[data-hero="bg1"]', { x: 40, y: -30, scale: 1.08, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('[data-hero="bg2"]', { x: -30, y: 24, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('[data-hero="paw"]', { y: -14, rotate: '+=8', duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.6 });

    // Parallax on scroll
    gsap.to('[data-hero="visual"]', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    gsap.to('[data-hero="text"]', { yPercent: -10, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: root.current, start: '30% top', end: 'bottom top', scrub: 0.6 } });

    // Pointer-driven 3D tilt of the photo stage (desktop pointers only)
    if (c.finePointer && stage.current) {
      const el = stage.current;
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.9, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3' });
      const onMove = (e: PointerEvent) => {
        rx(-((e.clientY / window.innerHeight) - 0.5) * 8);
        ry(((e.clientX / window.innerWidth) - 0.5) * 12);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    }
  });

  const onStory = () => (site.storyVideoUrl ? setVideoOpen(true) : scrollToTarget('#about'));

  return (
    <section ref={root} id="welcome" className="relative isolate overflow-hidden bg-cream pt-28 md:pt-32 lg:min-h-[min(100svh,920px)]" aria-labelledby="hero-title">
      {/* Soft natural green background shapes */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div data-hero="bg1" className="absolute -right-24 -top-32 h-[560px] w-[560px] rounded-full bg-sage/70 blur-3xl" />
        <div data-hero="bg2" className="absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-beige blur-3xl" />
      </div>
      <PawDecor className="left-[4%] top-[70%] hidden h-14 w-14 text-sage-deep md:block" rotate={-18} />
      <PawDecor className="left-[44%] top-[16%] hidden h-8 w-8 text-sage-deep lg:block" rotate={20} />

      <Canvas3D scene="hero" progress={progress} className="z-20" />

      <div className="container-x relative grid items-center gap-12 pb-24 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-32">
        <div data-hero="text" className="relative z-30 max-w-xl">
          <p data-hero="eyebrow" className="eyebrow">Premium Pet Care Services</p>
          <h2 id="hero-title" className="h-display mt-6 text-forest-deep">
            <span className="line-mask"><span>Happy Pets,</span></span>
            <span className="line-mask"><span>Healthier <span className="relative inline-block text-forest">Lives.</span></span></span>
          </h2>
          <p data-hero="copy" className="lead mt-6 max-w-md text-pretty">
            Grooming, spa, daycare and more — all under one roof for your beloved companions.
          </p>
          <div data-hero="cta" className="mt-9 flex flex-wrap items-center gap-4">
            <Button href={sectionHref('book')} size="lg" magnetic leadingIcon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}>
              Book Appointment
            </Button>
            <button type="button" onClick={onStory} className="group inline-flex h-14 cursor-pointer items-center gap-3 rounded-full pr-4 font-display font-semibold text-charcoal">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-[var(--shadow-soft)] transition-transform duration-500 group-hover:scale-110">
                <Play className="ml-0.5 h-5 w-5 fill-forest text-forest" aria-hidden="true" />
              </span>
              {site.storyVideoUrl ? 'Watch Our Story' : 'Our Story'}
            </button>
          </div>
          <ul data-hero="chips" className="mt-10 flex flex-wrap gap-2.5" aria-label="Highlights">
            {[
              { icon: Scissors, label: 'Grooming' },
              { icon: Bath, label: 'Spa & Bath' },
              { icon: PawPrint, label: 'Daycare' },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-sm font-medium text-charcoal shadow-[var(--shadow-soft)]">
                <Icon className="h-4 w-4 text-forest" aria-hidden="true" /> {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Layered 3D photo composition */}
        <div data-hero="visual" className="relative z-10 mx-auto w-full max-w-[560px] lg:mr-0" style={{ perspective: 1400 }}>
          <div ref={stage} className="preserve-3d relative aspect-[4/5] w-full">
            <div
              data-hero="blob"
              aria-hidden="true"
              className="absolute inset-[6%_-4%_-2%_4%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-sage"
              style={{ transform: 'translateZ(-60px)' }}
            />
            <div data-hero="mask" className="absolute inset-0" style={{ transform: 'translateZ(0px)' }}>
              <div className="h-full w-full overflow-hidden" style={{ clipPath: 'url(#blob-hero)' }}>
                <Img asset={images.heroDog} width={900} height={1125} sizes="(min-width: 1024px) 560px, 92vw" priority />
              </div>
            </div>
            <div
              data-hero="cat"
              className="absolute -bottom-4 -left-2 h-32 w-32 overflow-hidden rounded-full border-[6px] border-cream shadow-[var(--shadow-lift)] sm:h-40 sm:w-40 lg:-left-10"
              style={{ transform: 'translateZ(80px)' }}
            >
              <Img asset={images.heroCat} width={320} height={320} sizes="160px" priority />
            </div>
            <div
              data-hero="badge"
              className="absolute -right-2 top-[10%] flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 shadow-[var(--shadow-lift)] backdrop-blur sm:right-[-4%]"
              style={{ transform: 'translateZ(110px)' }}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-cream">
                <PawPrint className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-sm font-semibold text-charcoal">All-in-one care</span>
                <span className="block text-xs text-muted">Grooming · Spa · Stays</span>
              </span>
            </div>
            <p
              data-hero="note"
              className="hand absolute -bottom-12 left-32 hidden text-3xl text-forest sm:block lg:left-28"
              style={{ transform: 'translateZ(60px) rotate(-4deg)' }}
            >
              {site.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Soft wave into the next section */}
      <svg aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 w-full text-beige md:h-24" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path fill="currentColor" d="M0,80 C240,130 420,20 720,60 C1020,100 1200,30 1440,70 L1440,120 L0,120 Z" />
      </svg>

      {site.storyVideoUrl && (
        <Dialog open={videoOpen} onClose={() => setVideoOpen(false)} title="Our story" className="sm:max-w-3xl">
          <div className="aspect-video overflow-hidden rounded-2xl bg-charcoal">
            {/\.(mp4|webm)$/i.test(site.storyVideoUrl) ? (
              <video src={site.storyVideoUrl} controls autoPlay className="h-full w-full" />
            ) : (
              <iframe src={site.storyVideoUrl} title={`${site.name} story`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full" />
            )}
          </div>
        </Dialog>
      )}
    </section>
  );
}
