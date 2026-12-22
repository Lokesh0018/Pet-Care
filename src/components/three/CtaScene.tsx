import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SceneProps } from './Canvas3D';
import { Float, Paw, StudioEnvironment, useMaterials, usePointer } from './parts';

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
      <Float at={compact ? [0.34, 0.44, 0] : [0.06, 0.36, 0]} scale={compact ? 0.4 : 0.5} still={still} spin={0} tilt={[0.4, 0.3, -0.4]}><Paw material={m.wheat} /></Float>
      {!compact && (
        <Float at={[-0.02, -0.38, -1]} scale={0.36} still={still} delay={0.5} spin={0} tilt={[0.2, -0.3, 0.5]}><Paw material={m.honey} /></Float>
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
