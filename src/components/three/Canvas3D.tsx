import { lazy, Suspense, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

const HeroScene = lazy(() => import('./HeroScene'));
const CtaScene = lazy(() => import('./CtaScene'));

export type SceneName = 'hero' | 'cta';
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

  useEffect(() => {
    setOk(webglAvailable());
    setCompact(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);
  }, []);

  const Scene = scene === 'hero' ? HeroScene : CtaScene;
  return (
    <div ref={host} className={cn('pointer-events-none absolute inset-0', className)} aria-hidden="true">
      {near && ok && (
        <Suspense fallback={null}>
          <Scene active={visible && !reduced} reduced={reduced} compact={compact} progress={progress} />
        </Suspense>
      )}
    </div>
  );
}
