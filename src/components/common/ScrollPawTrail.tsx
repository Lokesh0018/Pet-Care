import { useRef } from 'react';
import { ScrollTrigger } from '@/animations/gsapConfig';
import { useGsap } from '@/hooks/useGsap';

interface Sample { x: number; y: number; k: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Relative luminance (0–1) of a computed rgb() colour; transparent counts as the cream page */
function isDark(color: string) {
  const m = color.match(/[\d.]+/g);
  if (!m || (m.length > 3 && Number(m[3]) === 0)) return false;
  const [r, g, b] = m.map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.35;
}

/**
 * A pet's paw-print trail that walks down the page as you scroll: it sets off from the left just
 * below the hero, crosses to the other side at every section boundary (in the empty padding
 * between sections) and walks down the side gutters in between, ending beside the peeking pets on
 * the footer. Prints are stamped in as the reading position reaches them and lift off again when
 * scrolling back up. Decorative only: aria-hidden, no pointer events, never over the content column.
 */
export function ScrollPawTrail() {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, (c, el) => {
    const main = el.parentElement;
    if (!main) return;
    let keys: number[] = [];
    let prints: HTMLElement[] = [];
    let shown = 0;
    let raf = 0;
    let built = '';

    const apply = (instant = false) => {
      raf = 0;
      const front = window.scrollY + window.innerHeight * 0.85;
      let lo = 0;
      let hi = keys.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (keys[mid] < front) lo = mid + 1;
        else hi = mid;
      }
      const n = c.reduced ? keys.length : lo;
      if (n > shown) {
        const batch = n - shown;
        const spread = instant ? 0 : Math.min(0.45, batch * 0.06);
        for (let i = shown; i < n; i++) {
          prints[i].style.transitionDelay = `${((i - shown) / batch) * spread}s`;
          prints[i].classList.add('on');
        }
      } else {
        for (let i = n; i < shown; i++) {
          prints[i].style.transitionDelay = '0s';
          prints[i].classList.remove('on');
        }
      }
      shown = n;
    };

    const build = () => {
      const secs = Array.from(main.querySelectorAll<HTMLElement>(':scope > section'));
      const footer = document.querySelector('footer');
      if (secs.length < 2 || !footer) return;
      const sy = window.scrollY;
      const docTop = (e: Element) => e.getBoundingClientRect().top + sy;
      const base = docTop(el);
      const W = el.clientWidth;
      const end = docTop(footer) - base;
      const sig = [W, Math.round(end), window.innerHeight].join('x');
      if (sig === built) return; // nothing moved
      built = sig;

      // Gutter = the space beside the 1240px content column
      const probe = main.querySelector('.container-x');
      const gut = probe ? probe.getBoundingClientRect().left + parseFloat(getComputedStyle(probe).paddingLeft) : 20;
      const size = clamp(gut * 0.55, 10, 24);
      const stride = Math.max(size * 2.4, 26);
      const step = size * 0.45; // how far each foot sits off the centre line
      const amp = Math.min(gut * 0.12, 10);
      const gx = (side: number, y: number) => (side ? W - gut / 2 : gut / 2) + Math.sin(y / 170) * amp;
      const E = window.innerHeight * 0.45; // scroll distance each crossing is spread over

      // Section boundaries: the padding below one section's content and above the next one's
      const ranges = secs.map((s) => ({ top: docTop(s) - base, bottom: docTop(s) - base + s.offsetHeight, dark: isDark(getComputedStyle(s).backgroundColor) }));
      const bands: { y0: number; y1: number }[] = [];
      for (let i = 0; i < secs.length - 1; i++) {
        const a = getComputedStyle(secs[i]);
        const b = getComputedStyle(secs[i + 1]);
        const top = ranges[i].bottom - parseFloat(a.paddingBottom);
        const bottom = ranges[i + 1].top + parseFloat(b.paddingTop);
        const h = bottom - top;
        if (h >= 70) bands.push({ y0: top + h * 0.2, y1: bottom - h * 0.2 });
      }
      if (!bands.length) return;

      // Dense centre line with a reveal key per sample (keys only ever grow)
      const pts: Sample[] = [];
      let kLast = -Infinity;
      const push = (x: number, y: number, k: number) => {
        kLast = Math.max(kLast, k);
        pts.push({ x, y, k: kLast });
      };
      let side = 0;
      let yAt = bands[0].y0;
      let kAt = bands[0].y0 - E / 2;
      const run = (y1: number, k1: number) => {
        const n = Math.max(1, Math.ceil((y1 - yAt) / 6));
        for (let j = 1; j <= n; j++) {
          const y = yAt + ((y1 - yAt) * j) / n;
          push(gx(side, y), y, kAt + ((Math.max(k1, kAt) - kAt) * j) / n);
        }
      };
      bands.forEach((band, i) => {
        if (i > 0) run(band.y0, band.y0 - E / 2);
        // S-shaped crossing: leaves and arrives heading downwards, like the runs either side
        const h = band.y1 - band.y0;
        const x0 = gx(side, band.y0);
        const x3 = gx(1 - side, band.y1);
        const ys = [band.y0, band.y0 + h * 0.75, band.y0 + h * 0.25, band.y1];
        const xs = [x0, x0, x3, x3];
        const curve: { x: number; y: number }[] = [];
        for (let j = 0; j <= 160; j++) {
          const t = j / 160;
          const u = 1 - t;
          const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
          curve.push({ x: w[0] * xs[0] + w[1] * xs[1] + w[2] * xs[2] + w[3] * xs[3], y: w[0] * ys[0] + w[1] * ys[1] + w[2] * ys[2] + w[3] * ys[3] });
        }
        const lens = [0];
        for (let j = 1; j < curve.length; j++) lens.push(lens[j - 1] + Math.hypot(curve[j].x - curve[j - 1].x, curve[j].y - curve[j - 1].y));
        const total = lens[lens.length - 1] || 1;
        const k0 = Math.max(band.y0 - E / 2, kLast);
        const k1 = band.y1 + E / 2;
        curve.forEach((p, j) => push(p.x, p.y, k0 + ((k1 - k0) * lens[j]) / total));
        side = 1 - side;
        yAt = band.y1;
        kAt = k1;
      });
      run(end - size * 0.9, end - size * 0.9); // last stretch down to the footer, beside the pets

      // Prints every `stride` along the line, alternating feet, toes pointing the way it walks
      let html = '';
      const ks: number[] = [];
      let acc = stride * 0.5;
      let foot = 1;
      let r = 0;
      for (let j = 1; j < pts.length; j++) {
        const a = pts[j - 1];
        const b = pts[j];
        const seg = Math.hypot(b.x - a.x, b.y - a.y);
        if (!seg) continue;
        let d = stride - acc;
        while (d <= seg) {
          const t = d / seg;
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          const nx = -(b.y - a.y) / seg;
          const ny = (b.x - a.x) / seg;
          const px = x + nx * step * foot;
          const py = y + ny * step * foot;
          const rot = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90 + foot * 7;
          while (r < ranges.length - 1 && py > ranges[r].bottom) r++;
          const dark = ranges[r]?.dark;
          html += `<span class="paw-print${dark ? ' is-dark' : ''}" style="left:${(px - size / 2).toFixed(1)}px;top:${(py - size / 2).toFixed(1)}px;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;rotate:${rot.toFixed(1)}deg"></span>`;
          ks.push(a.k + (b.k - a.k) * t);
          foot = -foot;
          d += stride;
        }
        acc = seg - (d - stride);
      }

      el.style.height = `${Math.max(0, end)}px`;
      el.classList.add('is-instant');
      el.innerHTML = html;
      prints = Array.from(el.children) as HTMLElement[];
      keys = ks;
      shown = 0;
      apply(true);
      void el.offsetHeight; // commit the start state before transitions come back
      el.classList.remove('is-instant');
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => apply());
    };
    const rebuild = () => build();
    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 250);
    });

    build();
    ScrollTrigger.addEventListener('refresh', rebuild);
    ro.observe(main);
    if (!c.reduced) window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ScrollTrigger.removeEventListener('refresh', rebuild);
      ro.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      el.innerHTML = '';
    };
  });

  return <div ref={root} aria-hidden="true" className="paw-trail pointer-events-none absolute inset-x-0 top-0 z-[5] overflow-hidden" />;
}
