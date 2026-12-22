import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SceneProps } from './Canvas3D';
import { Ball, Bone, Bubble, Float, Heart, Paw, StudioEnvironment, useMaterials, usePointer } from './parts';

function Rig({ children, progress }: { children: React.ReactNode; progress?: SceneProps['progress'] }) {
  const group = useRef<THREE.Group>(null);
  const pointer = usePointer();
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const p = progress?.current ?? 0;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.current.x * 0.22, 0.05);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.current.y * 0.12, 0.05);
    g.position.y = THREE.MathUtils.lerp(g.position.y, p * 3.2, 0.12);
    g.position.z = THREE.MathUtils.lerp(g.position.z, p * 2.5, 0.12);
  });
  return <group ref={group}>{children}</group>;
}

function Objects({ compact, still }: { compact: boolean; still: boolean }) {
  const m = useMaterials();
  if (compact) {
    return (
      <>
        <Float at={[0.34, -0.06, 0]} scale={0.55} still={still} delay={0.6} tilt={[0.3, -0.4, 0.3]}><Paw material={m.forest} /></Float>
        <Float at={[-0.36, -0.42, 0.5]} scale={0.45} still={still} delay={0.8}><Heart material={m.coral} /></Float>
        <Float at={[0.3, -0.44, 1]} scale={0.55} still={still} delay={0.9} amp={0.12}><Bubble material={m.bubble} /></Float>
        <Float at={[-0.32, -0.12, -1]} scale={0.38} still={still} delay={1}><Bubble material={m.bubble} /></Float>
      </>
    );
  }
  return (
    <>
      <Float at={[0.45, 0.3, -1]} scale={0.62} still={still} delay={0.9} tilt={[0.4, -0.5, 0.3]}><Paw material={m.forest} /></Float>
      <Float at={[0.06, -0.37, 0.5]} scale={0.42} still={still} delay={1.1} tilt={[0.2, 0.4, -0.4]}><Paw material={m.honey} /></Float>
      <Float at={[-0.46, -0.4, -1.5]} scale={0.4} still={still} delay={1.3} tilt={[0.5, 0.2, 0.5]}><Paw material={m.sage} /></Float>
      <Float at={[0.39, -0.33, 1]} scale={0.55} still={still} delay={1.2} spin={0.4}><Heart material={m.coral} /></Float>
      <Float at={[0.02, 0.36, -0.5]} scale={0.5} still={still} delay={1.4} tilt={[0.3, 0, 0.5]} spin={0.15}><Bone material={m.cream} /></Float>
      <Float at={[0.47, -0.02, 0.5]} scale={0.5} still={still} delay={1.5} spin={0.5}><Ball material={m.honey} seam={m.cream} /></Float>
      <Float at={[0.13, 0.12, 1.5]} scale={0.5} still={still} delay={1.6} amp={0.3}><Bubble material={m.bubble} /></Float>
      <Float at={[0.17, -0.16, 2]} scale={0.3} still={still} delay={1.7} amp={0.25}><Bubble material={m.bubble} /></Float>
      <Float at={[-0.06, 0.04, -2]} scale={0.36} still={still} delay={1.8} amp={0.2}><Bubble material={m.bubble} /></Float>
      <Float at={[0.43, 0.43, 1]} scale={0.26} still={still} delay={1.9}><Bubble material={m.bubble} /></Float>
    </>
  );
}

export default function HeroScene({ active, reduced, compact, progress }: SceneProps) {
  return (
    <Canvas
      dpr={compact ? [1, 1.25] : [1, 1.75]}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      gl={{ antialias: !compact, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 12], fov: 32 }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 8]} intensity={1.5} />
      <directionalLight position={[-6, -3, 4]} intensity={0.45} color="#dce9c5" />
      <StudioEnvironment />
      <Rig progress={progress}>
        <Objects compact={compact} still={reduced} />
      </Rig>
    </Canvas>
  );
}
