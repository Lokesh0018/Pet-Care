import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ScrollTrigger, prefersReducedMotion } from '@/animations/gsapConfig';
import { playPageEnter } from '@/animations/pageTransitions';
import { scrollToTarget, startSmoothScroll } from '@/animations/smoothScroll';
import { startContentVisibility } from '@/animations/contentVisibility';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/footer/Footer';
import { OrganicClips } from '@/components/common/OrganicClips';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { BrandMark } from '@/components/common/BrandMark';

function PageFallback() {
  return (
    <div className="grid min-h-[70vh] place-items-center" role="status">
      <BrandMark className="h-12 w-12 animate-pulse text-wheat-deep" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function RootLayout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const path = useRef(pathname);
  path.current = pathname;
  const curtain = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    return startSmoothScroll();
  }, []);

  useEffect(() => startContentVisibility(), []);

  // ScrollTrigger already refreshes itself on load and resize; one extra pass once web fonts have swapped in
  // (text reflow moves every trigger below it). No other forced refreshes at start-up: each one re-measures
  // the whole page.
  useEffect(() => {
    let live = true;
    document.fonts?.ready.then(() => { if (live && document.readyState === 'complete') ScrollTrigger.refresh(); });
    return () => { live = false; };
  }, []);

  // Section links ("/#id"): smooth-scroll on the home page, or go home first from any other route
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (!(a instanceof HTMLAnchorElement) || a.target) return;
      const m = /^\/?#([\w-]+)$/.exec(a.getAttribute('href') ?? '');
      if (!m || m[1] === 'main') return;
      e.preventDefault();
      const id = m[1];
      if (path.current !== '/') return void navigate({ pathname: '/', hash: id });
      // Defer one tick so any overlay that closed on this click has released the scroll lock
      window.setTimeout(() => scrollToTarget(id === 'top' ? 0 : `#${id}`), 0);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  // Route change: reset scroll (or jump to the requested section), play curtain transition, refresh triggers
  useLayoutEffect(() => {
    if (!hash || hash === '#top') scrollToTarget(0, true);
    let tl: gsap.core.Timeline | undefined;
    if (!first.current && !prefersReducedMotion() && curtain.current && main.current) {
      tl = playPageEnter(curtain.current, main.current);
    }
    const isFirst = first.current;
    first.current = false;
    const id = window.setTimeout(() => {
      if (!isFirst) ScrollTrigger.refresh();
      if (hash && hash !== '#top') {
        // Jump (hidden by the curtain on route changes), then correct once fonts/images have settled the layout
        // (the browser's own anchor jump on first load can also land late, under the fixed header)
        scrollToTarget(hash, true);
        let touched = false;
        const mark = () => { touched = true; };
        const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
        evs.forEach((ev) => window.addEventListener(ev, mark, { once: true, passive: true }));
        Promise.race([document.fonts?.ready, new Promise((r) => window.setTimeout(r, 1500))]).then(() =>
          window.setTimeout(() => {
            evs.forEach((ev) => window.removeEventListener(ev, mark));
            if (!touched) scrollToTarget(hash, true);
          }, 300),
        );
      }
    }, 120);
    return () => {
      window.clearTimeout(id);
      tl?.progress(1).kill();
    };
    // Only on route changes; same-page section links are handled above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-full bg-walnut px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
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
        className="pointer-events-none invisible fixed inset-0 z-[90] grid place-items-center bg-walnut"
      >
        <BrandMark className="h-16 w-16 text-cream" />
      </div>
    </>
  );
}
