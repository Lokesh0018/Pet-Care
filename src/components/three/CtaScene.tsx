import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { SceneProps } from './Canvas3D';
import { Bubble, Float, Heart, Paw, StudioEnvironment, useMaterials, usePointer, type Materials } from './parts';

/** Bubbles drifting upward across the section, wrapping around */
function RisingBubbles({ count, m, still }: { count: number; m: Materials; still: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const vp = useThree((s) => s.viewport);
  const seeds = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      x: (i / count - 0.5) * 0.95 + (Math.random() - 0.5) * 0.08,
      y: Math.random(),
      z: -2 + Math.random() * 3,
      s: 0.18 + Math.random() * 0.42,
      v: 0.15 + Math.random() * 0.25,
      w: Math.random() * Math.PI * 2,
    })),
    [count],
  );
  useFrame((state, delta) => {
    if (still) return;
    const t = state.clock.elapsedTime;
    seeds.forEach((b, i) => {
      const g = refs.current[i];
      if (!g) return;
      b.y += delta * b.v * 0.12;
      if (b.y > 1.1) b.y = -0.1;
      g.position.set(b.x * vp.width + Math.sin(t * 0.8 + b.w) * 0.25, (b.y - 0.5) * vp.height, b.z);
    });
  });
  return (
    <>
      {seeds.map((b, i) => (
        <group key={i} ref={(el) => { refs.current[i] = el; }} scale={b.s} position={[b.x * vp.width, (b.y - 0.5) * vp.height, b.z]}>
          <Bubble material={m.bubble} />
        </group>
      ))}
    </>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const pointer = usePointer();
  useFrame(() => {
    if (!g.current) return;
    g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, pointer.current.x * 0.15, 0.04);
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, -pointer.current.y * 0.08, 0.04);
  });
  return <group ref={g}>{children}</group>;
}

function Content({ compact, still }: { compact: boolean; still: boolean }) {
  const m = useMaterials();
  return (
    <Rig>
      <RisingBubbles count={compact ? 7 : 14} m={m} still={still} />
      <Float at={compact ? [0.36, 0.02, 0] : [-0.42, 0.28, 0]} scale={compact ? 0.4 : 0.5} still={still} spin={0} tilt={[0.4, 0.3, -0.4]}><Paw material={m.wheat} /></Float>
      <Float at={compact ? [-0.34, -0.44, 0.5] : [0.08, -0.32, 0.5]} scale={0.42} still={still} delay={0.3}><Heart material={m.coral} /></Float>
      {!compact && (
        <Float at={[-0.06, 0.34, -1]} scale={0.36} still={still} delay={0.5} spin={0} tilt={[0.2, -0.3, 0.5]}><Paw material={m.honey} /></Float>
      )}
    </Rig>
  );
}

export default function CtaScene({ active, reduced, compact }: SceneProps) {
  return (
    <Canvas
      dpr={compact ? [1, 1.25] : [1, 1.6]}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      gl={{ antialias: !compact, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 12], fov: 32 }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 8]} intensity={1.3} />
      <StudioEnvironment />
      <Content compact={compact} still={reduced} />
    </Canvas>
  );
}
