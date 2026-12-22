import { gsap, ScrollTrigger } from './gsapConfig';

type Targets = gsap.TweenTarget;
type Trigger = gsap.DOMTarget | null | undefined;

/**
 * Scroll trigger for entrance animations that replay on every pass. The animation arrives whenever its
 * trigger scrolls into view (from below or above) and is removed, a little faster than it came in,
 * whenever it scrolls back out. The end line sits under the fixed navbar, so removal at the top happens
 * out of sight; removal at the bottom (scrolling back up) is the visible one.
 */
export function replay(trigger: Trigger, start = 'top 82%'): ScrollTrigger.Vars {
  const show = (s: ScrollTrigger) => void s.animation?.timeScale(1).play();
  const hide = (s: ScrollTrigger) => void s.animation?.timeScale(1.6).reverse();
  return {
    trigger: trigger ?? undefined,
    start,
    end: 'bottom 6%',
    toggleActions: 'none none none none',
    onEnter: show,
    onEnterBack: show,
    onLeave: hide,
    onLeaveBack: hide,
  };
}

/** Replayable from-tween: its delay becomes a timeline offset, so every replay keeps it */
export function scrollFrom(targets: Targets, vars: gsap.TweenVars, st: ScrollTrigger.Vars) {
  const { delay = 0, ...rest } = vars;
  return gsap.timeline({ scrollTrigger: st }).from(targets, rest, Number(delay));
}

/** Replayable fromTo-tween: its delay becomes a timeline offset, so every replay keeps it */
export function scrollFromTo(targets: Targets, from: gsap.TweenVars, to: gsap.TweenVars, st: ScrollTrigger.Vars) {
  const { delay = 0, ...rest } = to;
  return gsap.timeline({ scrollTrigger: st }).fromTo(targets, from, rest, Number(delay));
}

/**
 * Fade + rise, one element at a time as each reaches the viewport (top to bottom). Elements leave again
 * when they scroll out: upwards off the top, downwards off the bottom, and arrive from that side next time.
 */
export function revealUp(targets: Targets, scope: Element | string, opts: { y?: number; stagger?: number; delay?: number } = {}) {
  const els = gsap.utils.toArray<HTMLElement>(targets, typeof scope === 'string' ? undefined : scope);
  if (!els.length) return;
  const y = opts.y ?? 40;
  const stagger = opts.stagger ?? 0.08;
  const delay = opts.delay ?? 0;
  gsap.set(els, { y, autoAlpha: 0 });
  // Elements that arrive in the same moment queue up behind each other (the stagger)
  let last = 0;
  let queued = 0;
  const show = (el: HTMLElement) => {
    const now = performance.now();
    queued = now - last < 120 ? queued + 1 : 0;
    last = now;
    gsap.to(el, { y: 0, autoAlpha: 1, duration: 1, delay: delay + queued * stagger, ease: 'power3.out', overwrite: true });
  };
  const hide = (el: HTMLElement, dir: number) =>
    gsap.to(el, { y: dir * y, autoAlpha: 0, duration: 0.45, ease: 'power2.in', overwrite: true });
  // One trigger per element (not ScrollTrigger.batch): on a fast jump the enter and leave callbacks
  // fire back to back and the last one must win, which batching's delayed flush doesn't guarantee
  return els.map((el) =>
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      end: 'bottom 6%',
      onEnter: () => show(el),
      onEnterBack: () => show(el),
      onLeave: () => hide(el, -1),
      onLeaveBack: () => hide(el, 1),
    }),
  );
}

/** Masked line-by-line heading reveal. Expects .line-mask > span markup. */
export function revealLines(scope: Element, trigger?: Element | string, delay = 0) {
  const lines = scope.querySelectorAll('.line-mask > span');
  if (!lines.length) return;
  const vars: gsap.TweenVars = { yPercent: 115, rotate: 2, duration: 1.1, stagger: 0.1, delay, ease: 'expo.out' };
  return trigger ? scrollFrom(lines, vars, replay(trigger)) : gsap.from(lines, vars);
}

/** Clip-path wipe for photos; the inner image counter-scales for depth */
export function maskReveal(wrapper: Element, trigger?: Element | string, opts: { from?: string; delay?: number } = {}) {
  const img = wrapper.querySelector('img');
  const at = opts.delay ?? 0;
  const tl = gsap.timeline({ scrollTrigger: trigger ? replay(trigger, 'top 85%') : undefined });
  tl.fromTo(
    wrapper,
    { clipPath: opts.from ?? 'inset(100% 0% 0% 0% round 28px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.inOut' },
    at,
  );
  if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, at + 0.1);
  return tl;
}

/** Number count-up, formatted with locale grouping (counts back down when it scrolls away) */
export function countUp(el: HTMLElement, value: number, decimals = 0, trigger?: Element) {
  const obj = { v: 0 };
  const nf = new Intl.NumberFormat(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return gsap.to(obj, {
    v: value,
    duration: 2,
    ease: 'power2.out',
    scrollTrigger: replay(trigger ?? el, 'top 90%'),
    // Round down while counting: rounding to nearest briefly showed e.g. "1,000" on the way to 999
    onUpdate: () => { el.textContent = nf.format(Math.floor(obj.v * 10 ** decimals) / 10 ** decimals); },
  });
}

/** 3D scroll entrance: cards tilt up from depth */
export function depthReveal(targets: Targets, trigger: Element | string, stagger = 0.1) {
  return gsap.from(targets, {
    rotateX: 28,
    y: 80,
    z: -160,
    autoAlpha: 0,
    transformOrigin: '50% 100%',
    duration: 1.2,
    ease: 'expo.out',
    stagger,
    scrollTrigger: replay(trigger, 'top 85%'),
  });
}

/** Gentle parallax tied to scroll (scrubbed) */
export function parallax(target: Targets, trigger: Element, amount = 60) {
  return gsap.fromTo(
    target,
    { y: -amount / 2 },
    { y: amount / 2, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
  );
}

/**
 * Ambient loops (repeat: -1) only run while their section is on screen. Infinite tweens otherwise keep
 * writing styles every frame for the whole visit, even when the section is far away.
 */
export function whileVisible(trigger: Element | null | undefined, ...anims: gsap.core.Animation[]) {
  anims.forEach((a) => a.pause());
  if (!trigger) return;
  const st = ScrollTrigger.create({
    trigger,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (s) => anims.forEach((a) => (s.isActive ? a.resume() : a.pause())),
  });
  if (st.isActive) anims.forEach((a) => a.resume());
  return st;
}
