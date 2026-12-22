import { useRef } from 'react';
import { ScrollTrigger } from '@/animations/gsapConfig';
import { getScrollY, getViewportHeight, subscribeScroll } from '@/animations/smoothScroll';
import { useGsap } from '@/hooks/useGsap';
import { waveY } from '@/lib/wave';

interface Pt { x: number; y: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Write an inline transition-delay only when it changes (most toggles reuse the same value) */
const setDelay = (el: HTMLElement, v: string) => {
  if (el.style.transitionDelay !== v) el.style.transitionDelay = v;
};

/** Small seeded random generator (mulberry32): the walk wanders, but the same way on every visit */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Where prints are stamped, as a fraction of the viewport height from the top */
const FRONT = 0.7;
/** How many of the newest prints stay a shade darker, so you can see which way the pet is heading */
const HEAD = 4;
/** Scrolling given to each pixel walked, so a sweep across the page is stamped step by step, not all at once */
const LAG = 0.3;
/** Opacity of a print that lies under a line of text: still there, but never in the way of reading */
const FAINT = 0.12;

interface Box { l: number; t: number; r: number; b: number }

/** Relative luminance (0–1) of a computed rgb() colour; transparent counts as the cream page */
function isDark(color: string) {
  const m = color.match(/[\d.]+/g);
  if (!m || (m.length > 3 && Number(m[3]) === 0)) return false;
  const [r, g, b] = m.map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.35;
}

/** A smooth line through `pts` (centripetal Catmull-Rom, so no loops or cusps), sampled about every 4px */
function spline(pts: Pt[]): Pt[] {
  const out: Pt[] = [pts[0]];
  const at = (i: number): Pt => {
    if (i < 0) return { x: 2 * pts[0].x - pts[1].x, y: 2 * pts[0].y - pts[1].y };
    const n = pts.length - 1;
    if (i > n) return { x: 2 * pts[n].x - pts[n - 1].x, y: 2 * pts[n].y - pts[n - 1].y };
    return pts[i];
  };
  const knot = (a: Pt, b: Pt) => Math.max(1e-3, Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)));
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const t1 = knot(p0, p1);
    const t2 = t1 + knot(p1, p2);
    const t3 = t2 + knot(p2, p3);
    const n = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 4));
    for (let j = 1; j <= n; j++) {
      const t = t1 + ((t2 - t1) * j) / n;
      const mix = (a: Pt, b: Pt, ta: number, tb: number) => {
        const u = (t - ta) / (tb - ta);
        return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
      };
      const a1 = mix(p0, p1, 0, t1);
      const a2 = mix(p1, p2, t1, t2);
      const a3 = mix(p2, p3, t2, t3);
      out.push(mix(mix(a1, a2, 0, t2), mix(a2, a3, t1, t3), t1, t2));
    }
  }
  return out;
}

/**
 * A pet's paw-print trail that walks down the whole page as you scroll, from just below the hero to the
 * peeking pets on the footer. It wanders from side to side in long sweeps and passes BEHIND the content:
 * every section gets its own slice of the trail, painted just above the section's background (and its
 * wave divider) but under its cards, photos and text, so the pet disappears beneath a card and walks out
 * the other side. Prints are stamped as they reach the lower third of the screen, the newest few a shade
 * darker, and lift off again when scrolling up. Decorative only: aria-hidden, no pointer events.
 */
export function ScrollPawTrail() {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, (c, el) => {
    const main = el.parentElement;
    if (!main) return;
    let keys: number[] = [];
    let prints: HTMLElement[] = [];
    let layers: HTMLElement[] = [];
    let restore: (() => void)[] = [];
    let shown = 0;
    let raf = 0;
    let built = '';

    const apply = (instant = false) => {
      raf = 0;
      // Shared, cached scroll position and viewport height: no layout read in the scroll path
      const front = getScrollY() + getViewportHeight() * FRONT;
      let lo = 0;
      let hi = keys.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (keys[mid] < front) lo = mid + 1;
        else hi = mid;
      }
      const n = c.reduced ? keys.length : lo;
      if (n === shown) return;
      // The old head settles back to the trail's usual tone
      for (let i = Math.max(0, shown - HEAD); i < Math.min(shown, n - HEAD); i++) prints[i].classList.remove('is-head');
      if (n > shown) {
        const batch = n - shown;
        const spread = instant ? 0 : Math.min(0.45, batch * 0.06);
        for (let i = shown; i < n; i++) {
          setDelay(prints[i], `${((i - shown) / batch) * spread}s`);
          prints[i].classList.add('on');
        }
      } else {
        for (let i = n; i < shown; i++) {
          setDelay(prints[i], '0s');
          prints[i].classList.remove('on', 'is-head');
        }
      }
      if (!c.reduced) {
        for (let i = Math.max(0, n - HEAD); i < n; i++) {
          if (n < shown) setDelay(prints[i], '0s');
          prints[i].classList.add('is-head');
        }
      }
      shown = n;
    };

    /** Take the trail out of the page again, and give the sections back their own styles */
    const clear = () => {
      layers.forEach((l) => l.remove());
      restore.forEach((r) => r());
      layers = [];
      restore = [];
      prints = [];
      keys = [];
      shown = 0;
    };

    const build = () => {
      const secs = Array.from(main.querySelectorAll<HTMLElement>(':scope > section'));
      const footer = document.querySelector('footer');
      if (secs.length < 2 || !footer) return;
      const sy = window.scrollY;
      const base = main.getBoundingClientRect().top + sy;
      const docTop = (e: Element) => e.getBoundingClientRect().top + sy - base;
      const W = main.clientWidth;
      const vh = window.innerHeight;
      const end = docTop(footer);
      const sig = [W, Math.round(end), vh].join('x');
      if (sig === built) return; // nothing moved
      built = sig;
      clear();

      const ranges = secs.map((s) => {
        const top = docTop(s);
        return { el: s, top, bottom: top + s.offsetHeight, dark: isDark(getComputedStyle(s).backgroundColor) };
      });
      // Wave dividers: a print below a bottom wave's curve (or above a top wave's) sits on the wave's colour
      const waves = Array.from(main.querySelectorAll<SVGElement>(':scope > section > [data-wave]')).map((w) => {
        const r = w.getBoundingClientRect();
        return { el: w, top: r.top + sy - base, h: r.height, left: r.left - main.getBoundingClientRect().left, w: r.width, bottom: w.dataset.wave === 'bottom', flip: w.dataset.flip != null, dark: isDark(getComputedStyle(w).color) };
      });
      /** The wave whose coloured fill (x, y) lands on, if any */
      const waveAt = (x: number, y: number) => {
        let hit = -1;
        waves.forEach((w, i) => {
          if (y < w.top || y > w.top + w.h || !w.w) return;
          const vx = ((x - w.left) / w.w) * 1440;
          const cy = w.top + (waveY(w.flip ? 1440 - vx : vx) / 120) * w.h;
          if (w.bottom ? y > cy : y < cy) hit = i;
        });
        return hit;
      };
      const sectionAt = (y: number) => ranges.find((r) => y >= r.top && y < r.bottom) ?? ranges[ranges.length - 1];
      const left0 = main.getBoundingClientRect().left;

      // Boxes in trail coordinates where an element is laid out, leaving out any transform still on it or
      // its parents (reveal animations park content off its place until it scrolls in)
      const moved = new Map<Element, { dx: number; dy: number }>();
      const shiftOf = (e: HTMLElement) => {
        let s = moved.get(e);
        if (!s) {
          let x = 0;
          let yy = 0;
          for (let n: HTMLElement | null = e; n; n = n.offsetParent as HTMLElement | null) {
            x += n.offsetLeft;
            yy += n.offsetTop;
          }
          const r = e.getBoundingClientRect();
          s = { dx: r.left + window.scrollX - x, dy: r.top + sy - yy };
          moved.set(e, s);
        }
        return s;
      };
      const boxOf = (r: DOMRect, host: HTMLElement): Box => {
        const s = shiftOf(host);
        return { l: r.left - left0 - s.dx, t: r.top + sy - base - s.dy, r: r.right - left0 - s.dx, b: r.bottom + sy - base - s.dy };
      };
      // Frosted-glass panels blur whatever is behind them into smudges, so they hide the trail like a solid card
      const glass = Array.from(main.querySelectorAll<HTMLElement>(':scope > section [class*="backdrop-blur"], :scope > section [class*="frost"]')).map((g) => boxOf(g.getBoundingClientRect(), g));
      // Every line of readable text, bucketed by height on the page
      const BUCKET = 120;
      const lines = new Map<number, Box[]>();
      const range = document.createRange();
      secs.slice(1).forEach((s) => {
        const walk = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const host = n.parentElement;
          if (!host || !n.nodeValue?.trim() || host.closest('[aria-hidden="true"], svg, .paw-trail')) continue;
          range.selectNodeContents(n);
          for (const r of Array.from(range.getClientRects())) {
            if (!r.width || !r.height) continue;
            const b = boxOf(r, host);
            for (let k = Math.floor(b.t / BUCKET); k <= Math.floor(b.b / BUCKET); k++) {
              if (!lines.has(k)) lines.set(k, []);
              lines.get(k)!.push(b);
            }
          }
        }
      });
      const hits = (list: Box[] | undefined, x: number, y: number, pad: number) =>
        !!list?.some((b) => x > b.l - pad && x < b.r + pad && y > b.t - pad && y < b.b + pad);

      const rnd = seeded(1207);
      const narrow = W < 640;
      const size = clamp(W * 0.0145, 14, 22);
      const stride = size * 2.1; // centre line distance between one print and the next
      const step = size * 0.5; // how far each foot sits off the centre line
      const off = size * 2; // where the pet comes in from, just past the left edge

      // Where it comes to rest: the widest free space beside the footer's peeking pets
      const stop = end - size * 0.9;
      const pets = Array.from(document.querySelectorAll<HTMLElement>('[data-pet]'))
        .map((p) => p.getBoundingClientRect())
        .filter((r) => r.width && r.bottom + sy - base > stop - size * 6)
        .map((r) => [r.left - main.getBoundingClientRect().left, r.right - main.getBoundingClientRect().left])
        .sort((a, b) => a[0] - b[0]);
      let xRest = W * 0.88;
      if (pets.length) {
        let best = 0;
        let edge = size; // keep a print's width from the screen edge
        for (const [l, r] of [...pets, [W - size, W - size]]) {
          if (l - edge > best) {
            best = l - edge;
            xRest = (edge + l) / 2;
          }
          edge = Math.max(edge, r);
        }
      }

      // The walk: in through the left edge just below the hero, then long sweeps from side to side all the
      // way down, turning near the edges and cutting across (and behind) everything in between
      const first = ranges[1];
      const y0 = first.top + Math.min(parseFloat(getComputedStyle(first.el).paddingTop) * 0.45, 64);
      const pts: Pt[] = [{ x: -off, y: y0 }, { x: W * 0.05, y: y0 + size * 0.5 }];
      const yLast = stop - vh * 0.3;
      let y = y0;
      let side = 1;
      for (;;) {
        const dy = vh * (narrow ? 0.42 + rnd() * 0.22 : 0.5 + rnd() * 0.32);
        if (y + dy > yLast) break;
        y += dy;
        const reach = narrow ? 0.12 + rnd() * 0.12 : 0.07 + rnd() * 0.26; // how close to the edge it turns
        pts.push({ x: side ? W * (1 - reach) : W * reach, y });
        side = 1 - side;
      }
      pts.push({ x: xRest, y: Math.max(y + vh * 0.2, stop - vh * 0.16) }, { x: xRest, y: stop });
      const path = spline(pts);

      // The scroll position that stamps each point of the line: as the screen's lower third reaches it, but
      // never sooner than LAG per pixel after the point before it
      const ks = [y0 - vh * 0.05];
      for (let j = 1; j < path.length; j++) {
        const seg = Math.hypot(path[j].x - path[j - 1].x, path[j].y - path[j - 1].y);
        ks.push(Math.max(ks[j - 1] + seg * LAG, path[j].y));
      }

      // Prints every stride or so along the line, left and right feet in turn, toes pointing the way it
      // walks, each a little different (a real gait is never exact)
      interface Print { x: number; y: number; s: number; rot: number; k: number }
      const steps: Print[] = [];
      let foot = 1;
      let next = stride * 0.5;
      let walked = 0;
      let last: { x: number; y: number; dx: number; dy: number; k: number } | null = null;
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1];
        const b = path[j];
        const seg = Math.hypot(b.x - a.x, b.y - a.y);
        if (!seg) continue;
        while (next <= walked + seg) {
          const t = (next - walked) / seg;
          const x = a.x + (b.x - a.x) * t;
          const yy = a.y + (b.y - a.y) * t;
          const nx = (b.x - a.x) / seg;
          const ny = (b.y - a.y) / seg;
          const lat = step * (0.88 + rnd() * 0.24) * foot;
          const s = size * (0.95 + rnd() * 0.1);
          const rot = (Math.atan2(ny, nx) * 180) / Math.PI + 90 + foot * (9 + (rnd() - 0.5) * 6);
          steps.push({ x: x - ny * lat, y: yy + nx * lat, s, rot, k: ks[j - 1] + (ks[j] - ks[j - 1]) * t });
          last = { x, y: yy, dx: nx, dy: ny, k: ks[j - 1] + (ks[j] - ks[j - 1]) * t };
          foot = -foot;
          next += stride * (0.93 + rnd() * 0.14);
        }
        walked += seg;
      }
      // At the end the pet stands still: the other foot comes down beside the last one
      if (last) {
        const rot = (Math.atan2(last.dy, last.dx) * 180) / Math.PI + 90 + foot * 9;
        steps.push({ x: last.x - last.dy * step * foot, y: last.y + last.dx * step * foot, s: size, rot, k: last.k + size });
      }

      // Each print goes into the section it lands in: behind that section's content, or, on a wave
      // divider's fill, just over the wave (which otherwise paints over everything at the bottom)
      const html = new Map<Element, { host: HTMLElement; after: Element | null; parts: string[]; idx: number[] }>();
      const order: [Element, number][] = [];
      const kept: number[] = [];
      steps.forEach((p) => {
        if (p.x - p.s * 0.75 < 0 || p.x + p.s * 0.75 > W || p.y < first.top) return; // (steps past the edge leave no print)
        if (hits(glass, p.x, p.y, p.s * 0.5)) return; // under frosted glass: hidden, as under any card
        const faint = hits(lines.get(Math.floor(p.y / BUCKET)), p.x, p.y, p.s * 0.45);
        const r = sectionAt(p.y);
        const wi = waveAt(p.x, p.y);
        const wave = wi >= 0 && waves[wi].el.parentElement === r.el ? waves[wi] : null;
        const key: Element = wave ? wave.el : r.el;
        if (!html.has(key)) html.set(key, { host: r.el, after: wave ? wave.el : null, parts: [], idx: [] });
        const slot = html.get(key)!;
        // Kept wholly inside its section, which clips what spills over
        const top = clamp(p.y - p.s / 2 - r.top, 0, r.bottom - r.top - p.s);
        let dark = r.dark;
        for (const w of waves) {
          if (p.y < w.top || p.y > w.top + w.h || !w.w) continue;
          const vx = ((p.x - w.left) / w.w) * 1440;
          const cy = w.top + (waveY(w.flip ? 1440 - vx : vx) / 120) * w.h;
          if (w.bottom ? p.y > cy : p.y < cy) dark = w.dark;
        }
        order.push([key, slot.parts.length]);
        slot.parts.push(`<span class="paw-print${dark ? ' is-dark' : ''}" style="${faint ? `--o:${FAINT};` : ''}left:${(p.x - p.s / 2).toFixed(1)}px;top:${top.toFixed(1)}px;width:${p.s.toFixed(1)}px;height:${p.s.toFixed(1)}px;rotate:${p.rot.toFixed(1)}deg"></span>`);
        kept.push(p.k);
      });

      const made = new Map<Element, HTMLElement[]>();
      html.forEach((slot, key) => {
        const layer = document.createElement('div');
        layer.className = 'paw-trail is-instant';
        layer.setAttribute('aria-hidden', 'true');
        // Behind the section's content (z-index -1 inside the section, which must then be its own
        // stacking context), or, after a wave, over that wave and under whatever follows it
        layer.style.cssText = `position:absolute;inset:0;pointer-events:none;overflow-x:clip;z-index:${slot.after ? 'auto' : '-1'}`;
        layer.innerHTML = slot.parts.join('');
        if (slot.after) slot.after.after(layer);
        else slot.host.appendChild(layer);
        layers.push(layer);
        made.set(key, Array.from(layer.children) as HTMLElement[]);
      });
      // Sections that now hold a slice: their own stacking context, so the slice stays above their background
      new Set(Array.from(html.values()).map((s) => s.host)).forEach((s) => {
        const cs = getComputedStyle(s);
        const was = { isolation: s.style.isolation, position: s.style.position };
        if (cs.isolation !== 'isolate') s.style.isolation = 'isolate';
        if (cs.position === 'static') s.style.position = 'relative';
        restore.push(() => {
          s.style.isolation = was.isolation;
          s.style.position = was.position;
        });
      });

      prints = order.map(([key, j]) => made.get(key)![j]);
      keys = kept;
      shown = 0;
      apply(true);
      void main.offsetHeight; // commit the start state before transitions come back
      layers.forEach((l) => l.classList.remove('is-instant'));
    };

    const onScroll = () => {
      if (started && !raf) raf = requestAnimationFrame(() => apply());
    };
    const rebuild = () => { if (started) build(); };
    let timer = 0;
    const ro = new ResizeObserver(() => {
      if (!started) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 250);
    });

    // The first build reads the whole page (text lines, section boxes): keep it out of the busy page load
    // and run it once the page has loaded and the browser is idle.
    let started = false;
    let idleId = 0;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const begin = () => {
      idleId = idle(() => {
        started = true;
        build();
      }, { timeout: 2000 });
    };
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
    ScrollTrigger.addEventListener('refresh', rebuild);
    ro.observe(main);
    const off = c.reduced ? () => {} : subscribeScroll(onScroll);
    return () => {
      window.removeEventListener('load', begin);
      cancelIdle(idleId);
      ScrollTrigger.removeEventListener('refresh', rebuild);
      ro.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      off();
      clear();
    };
  }, [], { when: 'eager' });

  // Only an anchor: the prints themselves live inside the sections they walk through
  return <div ref={root} aria-hidden="true" className="hidden" />;
}
