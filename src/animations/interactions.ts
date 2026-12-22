import { gsap } from './gsapConfig';

/** Pointer-driven 3D tilt with a moving glare. Returns a cleanup function. */
export function tilt3D(el: HTMLElement, opts: { max?: number; glare?: HTMLElement | null; lift?: number } = {}) {
  const max = opts.max ?? 8;
  gsap.set(el, { transformPerspective: 900, transformStyle: 'preserve-3d' });
  const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
  const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
  const ty = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rx(-py * max);
    ry(px * max);
    ty(-(opts.lift ?? 6));
    if (opts.glare) gsap.to(opts.glare, { opacity: 1, x: px * r.width * 0.6, y: py * r.height * 0.6, duration: 0.5 });
  };
  const leave = () => {
    rx(0); ry(0); ty(0);
    if (opts.glare) gsap.to(opts.glare, { opacity: 0, duration: 0.5 });
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerleave', leave);
  return () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerleave', leave);
  };
}

/** Magnetic hover for CTAs */
export function magnetic(el: HTMLElement, strength = 0.28) {
  const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    xTo((e.clientX - (r.left + r.width / 2)) * strength);
    yTo((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerleave', leave);
  return () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerleave', leave);
    gsap.set(el, { x: 0, y: 0 });
  };
}
