import { useRef, useState } from 'react';
import { CalendarDays, Play, Scissors, Bath, PawPrint, Sparkles } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/animations/gsapConfig';
import { scrollToTarget } from '@/animations/smoothScroll';
import { useGsap } from '@/hooks/useGsap';
import { site } from '@/config/site';
import { images } from '@/data/images';
import { Button } from '@/components/common/Button';
import { sectionHref } from '@/data/navigation';
import { Img } from '@/components/common/Img';
import { Dialog } from '@/components/common/Dialog';
import { BrandMark } from '@/components/common/BrandMark';
import { Canvas3D } from '@/components/three/Canvas3D';

const features = [
  { icon: Scissors, label: 'Grooming' },
  { icon: Bath, label: 'Spa & Bath' },
  { icon: PawPrint, label: 'Daycare' },
];

/** Tagline set on a circle, e.g. "CARE · LOVE · ALWAYS ·" twice round */
function TaglineStamp() {
  const words = site.tagline.replace(/\./g, '').toUpperCase().split(/\s+/).join(' · ');
  return (
    <div data-hero="stamp" aria-hidden="true" className="relative grid h-28 w-28 place-items-center rounded-full bg-walnut text-cream shadow-[var(--shadow-lift)] sm:h-32 sm:w-32">
      <svg data-hero="ring" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <path id="stamp-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text fill="currentColor" fontSize="8.6" fontWeight="600" letterSpacing="1.2" className="font-display">
          <textPath href="#stamp-circle" textLength="230" lengthAdjust="spacing">{`${words} · ${words} ·`}</textPath>
        </text>
      </svg>
      <BrandMark className="h-10 w-10 text-honey sm:h-11 sm:w-11" />
    </div>
  );
}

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

    // Entrance plays when the section scrolls into view (it sits below the cinematic video hero)
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
    tl.from('[data-hero="eyebrow"]', { y: 24, autoAlpha: 0, duration: 0.9 })
      .from('.line-mask > span', { yPercent: 115, rotate: 3, duration: 1.2, stagger: 0.12 }, '-=0.6')
      .from('[data-hero="copy"]', { y: 30, autoAlpha: 0, duration: 1 }, '-=0.8')
      .from('[data-hero="cta"] > *', { y: 30, scale: 0.94, autoAlpha: 0, stagger: 0.1, duration: 0.9 }, '-=0.75')
      .from('[data-hero="features"] > *', { y: 18, autoAlpha: 0, stagger: 0.08, duration: 0.7 }, '-=0.6')
      // Backdrop arches, then the photo arches wipe up from the bottom
      .from('[data-hero="arch-bg"]', { scale: 0.85, autoAlpha: 0, duration: 1.4, stagger: 0.12, transformOrigin: '50% 100%' }, 0.1)
      .fromTo('[data-hero="frame"]', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 28px 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)', duration: 1.5, ease: 'expo.inOut', stagger: 0.25 }, 0.2)
      .from('[data-hero="frame"] img', { scale: 1.3, duration: 2, stagger: 0.25 }, 0.3)
      .from('[data-hero="badge"]', { y: 24, autoAlpha: 0, duration: 0.9 }, 1.2)
      .from('[data-hero="stamp"]', { scale: 0, rotate: -120, duration: 1.2, ease: 'back.out(1.5)' }, 1.3)
      .from('[data-hero="spark"]', { scale: 0, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: 'back.out(2)' }, 1.5);

    // Ambient motion
    gsap.to('[data-hero="ring"]', { rotate: 360, duration: 22, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    gsap.to('[data-hero="bg1"]', { x: 40, y: -30, scale: 1.08, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('[data-hero="bg2"]', { x: -30, y: 24, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('[data-hero="spark"]', { y: -8, rotate: '+=20', duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.5 });

    // Layered parallax: each depth drifts at its own speed (scrubbed, no pinning)
    const st = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
    gsap.fromTo('[data-hero="depth-back"]', { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: st });
    gsap.fromTo('[data-hero="depth-main"]', { yPercent: 3 }, { yPercent: -3, ease: 'none', scrollTrigger: st });
    gsap.fromTo('[data-hero="depth-front"]', { yPercent: 12 }, { yPercent: -10, ease: 'none', scrollTrigger: st });
    gsap.to('[data-hero="text"]', { yPercent: -10, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: root.current, start: '35% top', end: 'bottom top', scrub: 0.6 } });

    // Pointer-driven 3D tilt of the photo stage (desktop pointers only)
    if (c.finePointer && stage.current) {
      const el = stage.current;
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.9, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3' });
      const onMove = (e: PointerEvent) => {
        rx(-((e.clientY / window.innerHeight) - 0.5) * 6);
        ry(((e.clientX / window.innerWidth) - 0.5) * 10);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    }
  });

  const onStory = () => (site.storyVideoUrl ? setVideoOpen(true) : scrollToTarget('#about'));

  return (
    <section ref={root} id="welcome" className="relative isolate overflow-hidden bg-cream pt-28 md:pt-32 lg:min-h-[min(100svh,940px)]" aria-labelledby="hero-title">
      {/* Soft warm light in the background */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div data-hero="bg1" className="absolute -right-24 -top-32 h-[560px] w-[560px] rounded-full bg-wheat/60 blur-3xl" />
        <div data-hero="bg2" className="absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-beige blur-3xl" />
      </div>

      {/* 3D paws float behind the photo arches (desktop only: on stacked layouts they crowd the copy) */}
      <Canvas3D scene="hero" progress={progress} className="z-0 hidden lg:block" />

      <div className="container-x relative grid items-center gap-14 pb-28 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pb-36">
        {/* Copy */}
        <div data-hero="text" className="relative z-30 max-w-xl">
          <p data-hero="eyebrow" className="eyebrow">
            <BrandMark className="h-3.5 w-3.5" /> Premium Pet Care Services
          </p>
          <h2 id="hero-title" className="h-display mt-6 text-espresso">
            <span className="line-mask"><span>Happy Pets,</span></span>
            <span className="line-mask">
              <span>
                Healthier{' '}
                <span className="hand relative inline-block text-[1.15em] font-semibold text-walnut">
                  Lives.
                  <svg aria-hidden="true" viewBox="0 0 220 24" className="absolute -bottom-1.5 left-0 h-3 w-full text-honey" fill="none">
                    <path d="M4 16 C 60 4, 140 4, 216 14" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                </span>
              </span>
            </span>
          </h2>
          <p data-hero="copy" className="lead mt-6 max-w-md text-pretty">
            Grooming, spa, daycare and more — all under one roof for your beloved companions.
          </p>

          <div data-hero="cta" className="mt-9 flex flex-wrap items-center gap-4">
            <Button href={sectionHref('book')} size="lg" magnetic leadingIcon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}>
              Book Appointment
            </Button>
            <button type="button" onClick={onStory} className="group inline-flex h-14 cursor-pointer items-center gap-3 rounded-full pr-4 font-display font-semibold text-charcoal transition-colors hover:text-walnut">
              <span className="relative grid h-14 w-14 place-items-center rounded-full bg-white shadow-[var(--shadow-soft)] ring-1 ring-wheat-deep/50 transition-transform duration-500 group-hover:scale-110">
                <span aria-hidden="true" className="absolute inset-0 rounded-full ring-2 ring-honey/40 transition-transform duration-700 group-hover:scale-125 group-hover:opacity-0" />
                <Play className="ml-0.5 h-5 w-5 fill-walnut text-walnut" aria-hidden="true" />
              </span>
              {site.storyVideoUrl ? 'Watch Our Story' : 'Our Story'}
            </button>
          </div>

          {/* What we do, at a glance */}
          <ul data-hero="features" aria-label="Highlights" className="mt-11 grid w-full max-w-[440px] grid-cols-3 rounded-2xl border border-wheat-deep/50 bg-white/75 p-1.5 shadow-[var(--shadow-soft)] backdrop-blur">
            {features.map(({ icon: Icon, label }, i) => (
              <li key={label} className={`flex flex-col items-center justify-center gap-1.5 px-1.5 py-2.5 sm:flex-row sm:gap-2.5 sm:px-2 ${i > 0 ? 'border-l border-wheat-deep/50' : ''}`}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-wheat text-walnut">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="whitespace-nowrap font-display text-[0.8rem] font-semibold text-charcoal sm:text-sm">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Arched photo composition */}
        <div className="relative z-10 mx-auto w-full max-w-[580px] lg:mr-0" style={{ perspective: 1400 }}>
          <div ref={stage} className="preserve-3d relative aspect-[1/1.06] w-full">
            {/* Backdrop arches */}
            <div data-hero="depth-back" aria-hidden="true" className="absolute inset-0">
              <div data-hero="arch-bg" className="absolute left-[29%] top-[1%] h-[78%] w-[64%] rounded-t-full rounded-b-[2.5rem] bg-wheat/80" />
              <div data-hero="arch-bg" className="absolute left-[22%] top-[7%] h-[88%] w-[64%] rounded-t-full rounded-b-[2.5rem] border-2 border-walnut/15" />
            </div>

            {/* Main arch: Pomeranian */}
            <div data-hero="depth-main" className="absolute right-0 top-[5%] h-[80%] w-[58%]" style={{ transform: 'translateZ(20px)' }}>
              <div data-hero="frame" className="h-full w-full overflow-hidden rounded-t-full rounded-b-[28px] border-[6px] border-white bg-beige shadow-[var(--shadow-lift)]">
                <Img asset={images.heroDog} width={736} height={1104} sizes="(min-width: 1024px) 340px, 56vw" priority className="object-[50%_30%]" />
              </div>
            </div>

            {/* Secondary arch: puppy */}
            <div data-hero="depth-front" className="absolute bottom-[2%] left-[3%] h-[54%] w-[40%]" style={{ transform: 'translateZ(70px)' }}>
              <div data-hero="frame" className="h-full w-full overflow-hidden rounded-t-full rounded-b-[24px] border-[6px] border-cream bg-beige shadow-[var(--shadow-lift)]">
                <Img asset={images.heroPuppy} width={736} height={1307} sizes="(min-width: 1024px) 240px, 40vw" priority className="object-[50%_88%]" />
              </div>
            </div>

            {/* Badge */}
            <div
              data-hero="badge"
              className="absolute left-0 top-[12%] flex items-center gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-[var(--shadow-lift)] backdrop-blur sm:left-[2%]"
              style={{ transform: 'translateZ(110px)' }}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-walnut text-cream">
                <PawPrint className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-sm font-semibold text-charcoal">All-in-one care</span>
                <span className="block text-xs text-muted">Grooming · Spa · Stays</span>
              </span>
            </div>

            {/* Rotating tagline stamp where the two arches meet */}
            <div className="absolute bottom-[4%] left-[36%] sm:left-[37%]" style={{ transform: 'translateZ(120px)' }}>
              <TaglineStamp />
            </div>

            {/* Small sparkles */}
            <Sparkles data-hero="spark" aria-hidden="true" className="absolute right-[4%] top-[1%] h-6 w-6 text-honey" />
            <Sparkles data-hero="spark" aria-hidden="true" className="absolute left-[30%] top-[36%] h-4 w-4 text-wheat-deep" />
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
