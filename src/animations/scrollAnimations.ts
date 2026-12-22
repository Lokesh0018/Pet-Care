import { gsap } from './gsapConfig';

type Targets = gsap.TweenTarget;
const once = (trigger: Element | string, start = 'top 82%') => ({ trigger, start, once: true });

/** Fade + rise, staggered, when the trigger enters the viewport */
export function revealUp(targets: Targets, trigger: Element | string, opts: { y?: number; stagger?: number; delay?: number } = {}) {
  return gsap.from(targets, {
    y: opts.y ?? 40,
    autoAlpha: 0,
    duration: 1,
    stagger: opts.stagger ?? 0.08,
    delay: opts.delay ?? 0,
    scrollTrigger: once(trigger),
  });
}

/** Masked line-by-line heading reveal. Expects .line-mask > span markup. */
export function revealLines(scope: Element, trigger?: Element | string, delay = 0) {
  const lines = scope.querySelectorAll('.line-mask > span');
  if (!lines.length) return;
  return gsap.from(lines, {
    yPercent: 115,
    rotate: 2,
    duration: 1.1,
    stagger: 0.1,
    delay,
    ease: 'expo.out',
    scrollTrigger: trigger ? once(trigger) : undefined,
  });
}

/** Clip-path wipe for photos; the inner image counter-scales for depth */
export function maskReveal(wrapper: Element, trigger?: Element | string, opts: { from?: string; delay?: number } = {}) {
  const img = wrapper.querySelector('img');
  const tl = gsap.timeline({ scrollTrigger: trigger ? once(trigger, 'top 85%') : undefined, delay: opts.delay ?? 0 });
  tl.fromTo(
    wrapper,
    { clipPath: opts.from ?? 'inset(100% 0% 0% 0% round 28px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.inOut' },
  );
  if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.1);
  return tl;
}

/** Number count-up, formatted with locale grouping */
export function countUp(el: HTMLElement, value: number, decimals = 0, trigger?: Element) {
  const obj = { v: 0 };
  const nf = new Intl.NumberFormat(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return gsap.to(obj, {
    v: value,
    duration: 2,
    ease: 'power2.out',
    scrollTrigger: once(trigger ?? el, 'top 90%'),
    onUpdate: () => { el.textContent = nf.format(obj.v); },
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
    scrollTrigger: once(trigger, 'top 85%'),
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
