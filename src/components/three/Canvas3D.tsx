import { lazy, Suspense, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

const HeroScene = lazy(() => import('./HeroScene'));

export type SceneName = 'hero';
export interface SceneProps {
  active: boolean;
  reduced: boolean;
  compact: boolean;
  progress?: MutableRefObject<number>;
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Loads three.js only when the scene nears the viewport, pauses rendering off-screen,
 * renders a single still frame for reduced-motion users, and degrades to nothing without WebGL.
 */
export function Canvas3D({ scene, className, progress }: { scene: SceneName; className?: string; progress?: MutableRefObject<number> }) {
  const host = useRef<HTMLDivElement>(null);
  const near = useInView(host, '300px', true);
  const visible = useInView(host, '0px');
  const reduced = useReducedMotion();
  const [ok, setOk] = useState(false);
  const [compact, setCompact] = useState(false);
  const [ready, setReady] = useState(false);

  // three.js is a large download plus a shader-compile stall: keep both out of the page load. Start once the
  // page has loaded and the browser is idle (or the visitor scrolls), never in the middle of the first paint.
  useEffect(() => {
    let idleId = 0;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setOk(webglAvailable());
      setCompact(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);
      setReady(true);
    };
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const schedule = () => { idleId = idle(go, { timeout: 3000 }); };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    window.addEventListener('scroll', go, { once: true, passive: true });
    return () => {
      done = true;
      cancelIdle(idleId);
      window.removeEventListener('load', schedule);
      window.removeEventListener('scroll', go);
    };
  }, []);

  const Scene = { hero: HeroScene }[scene];
  return (
    <div ref={host} className={cn('pointer-events-none absolute inset-0', className)} aria-hidden="true">
      {near && ready && ok && (
        <Suspense fallback={null}>
          <Scene active={visible && !reduced} reduced={reduced} compact={compact} progress={progress} />
        </Suspense>
      )}
    </div>
  );
}
