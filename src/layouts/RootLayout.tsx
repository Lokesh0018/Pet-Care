import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { ScrollTrigger, prefersReducedMotion } from '@/animations/gsapConfig';
import { playPageEnter } from '@/animations/pageTransitions';
import { scrollToTarget, startSmoothScroll } from '@/animations/smoothScroll';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/footer/Footer';
import { OrganicClips } from '@/components/common/OrganicClips';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { PawMark } from '@/components/common/PawMark';

function PageFallback() {
  return (
    <div className="grid min-h-[70vh] place-items-center" role="status">
      <PawMark className="h-10 w-10 animate-pulse text-sage-deep" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function RootLayout() {
  const { pathname, hash } = useLocation();
  const curtain = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    return startSmoothScroll();
  }, []);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  // Route change: reset scroll, play curtain transition, refresh triggers
  useLayoutEffect(() => {
    if (!hash) scrollToTarget(0, true);
    let tl: gsap.core.Timeline | undefined;
    if (!first.current && !prefersReducedMotion() && curtain.current && main.current) {
      tl = playPageEnter(curtain.current, main.current);
    }
    first.current = false;
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (hash) scrollToTarget(hash);
    }, 120);
    return () => {
      window.clearTimeout(id);
      tl?.progress(1).kill();
    };
  }, [pathname, hash]);

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-full bg-forest px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <OrganicClips />
      <Navbar />
      <main id="main" ref={main} tabIndex={-1} className="outline-none">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
      <div
        ref={curtain}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-[90] grid place-items-center bg-forest"
      >
        <PawMark className="h-14 w-14 text-sage" />
      </div>
      <ScrollRestoration />
    </>
  );
}
