import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarDays, ChevronDown, Menu } from 'lucide-react';
import { gsap, prefersReducedMotion } from '@/animations/gsapConfig';
import { navItems, sectionHref } from '@/data/navigation';
import { useActiveSection } from '@/hooks/useActiveSection';
import { subscribeScroll } from '@/animations/smoothScroll';
import { services } from '@/data/services';
import { Button } from '@/components/common/Button';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/lib/cn';
import { MobileDrawer } from './MobileDrawer';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const dd = useRef<HTMLDivElement>(null);
  const ddWrap = useRef<HTMLLIElement>(null);
  const { pathname } = useLocation();
  const active = useActiveSection(navItems.map((n) => n.id), pathname === '/');
  // Floating over the cinematic video at the top of the home page: switch to light text
  const overVideo = pathname === '/' && !scrolled;

  useEffect(() => {
    // Shared scroll position: no layout read per scroll event
    setScrolled(window.scrollY > 24);
    return subscribeScroll((y) => setScrolled(y > 24));
  }, []);

  // Entrance
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(header.current, { yPercent: -120, duration: 1.1, ease: 'expo.out', delay: 0.15 });
      gsap.from('[data-nav-item]', { y: -16, autoAlpha: 0, stagger: 0.05, duration: 0.8, delay: 0.45 });
    }, header);
    return () => ctx.revert();
  }, []);

  // Sliding active indicator
  const moveTo = (el: HTMLElement | null, instant = false) => {
    const p = pill.current;
    if (!p) return;
    if (!el) return void gsap.to(p, { autoAlpha: 0, duration: 0.25 });
    gsap.to(p, {
      // Measure against the list: offsetLeft would be relative to each (transformed) <li>
      x: el.getBoundingClientRect().left - (list.current?.getBoundingClientRect().left ?? 0), width: el.offsetWidth, autoAlpha: 1,
      duration: instant || prefersReducedMotion() ? 0 : 0.45, ease: 'power3.out',
    });
  };
  const activeLink = () => list.current?.querySelector<HTMLElement>('a[aria-current]') ?? null;
  useLayoutEffect(() => {
    setDdOpen(false);
    setMenuOpen(false);
    const id = requestAnimationFrame(() => moveTo(activeLink(), true));
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  // Follow the scroll-spy (unless the pointer is exploring the menu)
  const hovering = useRef(false);
  useEffect(() => {
    if (!hovering.current) moveTo(activeLink());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  useEffect(() => {
    const on = () => moveTo(activeLink(), true);
    document.fonts?.ready.then(on);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  // Dropdown animation + outside click / Esc
  useLayoutEffect(() => {
    if (!ddOpen || !dd.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(dd.current, { y: -10, rotateX: -18, autoAlpha: 0, transformOrigin: '50% 0%', duration: 0.45, ease: 'expo.out' });
      gsap.from('[data-dd-item]', { y: 10, autoAlpha: 0, stagger: 0.04, duration: 0.4, delay: 0.05 });
    }, dd);
    return () => ctx.revert();
  }, [ddOpen]);
  useEffect(() => {
    if (!ddOpen) return;
    const onDown = (e: PointerEvent) => { if (!ddWrap.current?.contains(e.target as Node)) setDdOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDdOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [ddOpen]);

  const linkCls = 'relative z-10 inline-flex h-10 items-center whitespace-nowrap rounded-full px-3 text-[0.95rem] font-medium transition-colors duration-200 xl:px-4';

  return (
    <>
      <header
        ref={header}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-500',
          scrolled ? 'bg-cream/85 py-2.5 shadow-[0_8px_30px_-18px_rgb(43_29_18/0.35)] backdrop-blur-md' : 'bg-transparent py-4 md:py-5',
        )}
      >
        <nav className="container-x flex items-center justify-between gap-4" aria-label="Main">
          <div data-nav-item><Logo tone={overVideo ? 'light' : 'dark'} /></div>

          <ul
            ref={list}
            className="relative hidden items-center lg:flex"
            onMouseEnter={() => { hovering.current = true; }}
            onMouseLeave={() => { hovering.current = false; moveTo(activeLink()); }}
          >
            <span ref={pill} aria-hidden="true" className="absolute left-0 top-0 h-10 rounded-full bg-wheat opacity-0" />
            {navItems.map((item) =>
              item.id === 'services' ? (
                <li
                  key={item.id}
                  ref={ddWrap}
                  data-nav-item
                  className="relative flex items-center"
                  onMouseEnter={() => setDdOpen(true)}
                  onMouseLeave={() => setDdOpen(false)}
                >
                  <a
                    href={sectionHref(item.id)}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={cn(linkCls, 'pr-2', active === item.id ? 'text-walnut' : overVideo ? 'text-cream [text-shadow:0_1px_2px_rgb(43_29_18/0.55),0_2px_18px_rgb(43_29_18/0.5)] hover:text-walnut hover:[text-shadow:none] focus-visible:text-walnut' : 'text-charcoal hover:text-walnut')}
                    onMouseEnter={(e) => moveTo(e.currentTarget)}
                    onFocus={(e) => moveTo(e.currentTarget)}
                    onClick={() => setDdOpen(false)}
                  >
                    {item.label}
                  </a>
                  <button
                    type="button"
                    className={cn('relative z-10 -ml-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors', overVideo ? 'text-cream drop-shadow-[0_1px_3px_rgb(43_29_18/0.6)] hover:text-wheat' : 'text-charcoal hover:text-walnut')}
                    aria-expanded={ddOpen}
                    aria-controls="services-menu"
                    aria-label="Show services"
                    onClick={() => setDdOpen((o) => !o)}
                  >
                    <ChevronDown className={cn('h-4 w-4 transition-transform duration-300', ddOpen && 'rotate-180')} aria-hidden="true" />
                  </button>
                  {ddOpen && (
                    <div className="absolute left-1/2 top-full -translate-x-1/2 pt-3" style={{ perspective: 900 }}>
                      <div ref={dd} id="services-menu" className="w-[380px] rounded-3xl bg-white p-3 shadow-[var(--shadow-lift)]">
                        <ul>
                          {services.map((s) => (
                            <li key={s.slug} data-dd-item>
                              <a
                                href={sectionHref(`service-${s.slug}`)}
                                onClick={() => setDdOpen(false)}
                                className="group flex items-center gap-3.5 rounded-2xl p-3 transition-colors hover:bg-cream focus-visible:bg-cream"
                              >
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-wheat text-walnut transition-colors group-hover:bg-walnut group-hover:text-cream">
                                  <s.icon className="icon-wiggle h-5 w-5" aria-hidden="true" />
                                </span>
                                <span>
                                  <span className="block font-display font-semibold text-charcoal">{s.title}</span>
                                  <span className="block text-sm text-muted">{s.short}</span>
                                </span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              ) : (
                <li key={item.id} data-nav-item>
                  <a
                    href={sectionHref(item.id)}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={cn(linkCls, active === item.id ? 'text-walnut' : overVideo ? 'text-cream [text-shadow:0_1px_2px_rgb(43_29_18/0.55),0_2px_18px_rgb(43_29_18/0.5)] hover:text-walnut hover:[text-shadow:none] focus-visible:text-walnut' : 'text-charcoal hover:text-walnut')}
                    onMouseEnter={(e) => moveTo(e.currentTarget)}
                    onFocus={(e) => moveTo(e.currentTarget)}
                  >
                    {item.label}
                  </a>
                </li>
              ),
            )}
          </ul>

          <div className="flex items-center gap-2" data-nav-item>
            <div className="hidden whitespace-nowrap sm:block">
              <Button href={sectionHref('book')} magnetic size="md" leadingIcon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}>
                Book Appointment
              </Button>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-walnut text-cream lg:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-drawer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>
      <MobileDrawer open={menuOpen} active={active} onClose={() => setMenuOpen(false)} />
    </>
  );
}
