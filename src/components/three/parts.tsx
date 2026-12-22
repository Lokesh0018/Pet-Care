import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ---------- Geometry (built once, shared) ---------- */

function ellipseShape(x: number, y: number, rx: number, ry: number, rot = 0) {
  const s = new THREE.Shape();
  s.absellipse(x, y, rx, ry, 0, Math.PI * 2, false, rot);
  return s;
}

let pawGeo: THREE.ExtrudeGeometry | null = null;
export function getPawGeometry() {
  if (pawGeo) return pawGeo;
  const shapes = [
    ellipseShape(0, -0.32, 0.6, 0.48),
    ellipseShape(-0.74, 0.28, 0.22, 0.29, 0.35),
    ellipseShape(-0.28, 0.74, 0.23, 0.31, 0.1),
    ellipseShape(0.28, 0.74, 0.23, 0.31, -0.1),
    ellipseShape(0.74, 0.28, 0.22, 0.29, -0.35),
  ];
  pawGeo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.22, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 6, curveSegments: 28,
  });
  pawGeo.center();
  return pawGeo;
}

let heartGeo: THREE.ExtrudeGeometry | null = null;
export function getHeartGeometry() {
  if (heartGeo) return heartGeo;
  const s = new THREE.Shape();
  s.moveTo(5, 5);
  s.bezierCurveTo(5, 5, 4, 0, 0, 0);
  s.bezierCurveTo(-6, 0, -6, 7, -6, 7);
  s.bezierCurveTo(-6, 11, -3, 15.4, 5, 19);
  s.bezierCurveTo(12, 15.4, 16, 11, 16, 7);
  s.bezierCurveTo(16, 7, 16, 0, 10, 0);
  s.bezierCurveTo(7, 0, 5, 5, 5, 5);
  heartGeo = new THREE.ExtrudeGeometry(s, {
    depth: 4, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.6, bevelSegments: 8, curveSegments: 32,
  });
  heartGeo.center();
  heartGeo.rotateZ(Math.PI);
  heartGeo.scale(0.055, 0.055, 0.055);
  return heartGeo;
}

/* ---------- Environment & materials ---------- */

/** Procedural studio lighting for glossy reflections — no HDR download needed */
export function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    return () => {
      scene.environment = null;
      tex.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
}

export function useMaterials() {
  return useMemo(() => {
    const glossy = (color: string, rough = 0.32) =>
      // Standard material (no clearcoat pass): a slightly lower roughness keeps the glossy look for less GPU work
      new THREE.MeshStandardMaterial({ color, roughness: rough * 0.72, envMapIntensity: 1 });
    return {
      walnut: glossy('#8a5a32'),
      wheat: glossy('#dfc08c', 0.4),
      honey: glossy('#e0a54f', 0.28),
      cream: glossy('#f6ebdd', 0.45),
      coral: glossy('#ef8a74', 0.25),
      bubble: new THREE.MeshPhysicalMaterial({
        color: '#ffffff', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.28,
        iridescence: 1, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 480],
        clearcoat: 1, envMapIntensity: 1.6, depthWrite: false,
      }),
    };
  }, []);
}
export type Materials = ReturnType<typeof useMaterials>;

/* ---------- Objects ---------- */

export function Paw({ material }: { material: THREE.Material }) {
  return <mesh geometry={getPawGeometry()} material={material} />;
}
export function Heart({ material }: { material: THREE.Material }) {
  return <mesh geometry={getHeartGeometry()} material={material} />;
}
export function Bone({ material }: { material: THREE.Material }) {
  return (
    <group>
      <mesh material={material} rotation-z={Math.PI / 2}>
        <capsuleGeometry args={[0.16, 1.1, 8, 20]} />
      </mesh>
      {[[-0.68, 0.17], [-0.68, -0.17], [0.68, 0.17], [0.68, -0.17]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]} material={material}>
          <sphereGeometry args={[0.24, 28, 28]} />
        </mesh>
      ))}
    </group>
  );
}
export function Ball({ material, seam }: { material: THREE.Material; seam: THREE.Material }) {
  return (
    <group>
      <mesh material={material}>
        <sphereGeometry args={[0.5, 48, 48]} />
      </mesh>
      <mesh material={seam} rotation-x={Math.PI / 2.4}>
        <torusGeometry args={[0.5, 0.035, 12, 64]} />
      </mesh>
    </group>
  );
}
export function Bubble({ material }: { material: THREE.Material }) {
  return (
    <mesh material={material}>
      <sphereGeometry args={[0.5, 40, 40]} />
    </mesh>
  );
}

/* ---------- Motion helpers ---------- */

const easeOutBack = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

interface FloatProps {
  children: ReactNode;
  /** Position as fractions of the visible viewport (-0.5..0.5), z in world units */
  at: [number, number, number];
  scale?: number;
  speed?: number;
  amp?: number;
  spin?: number;
  delay?: number;
  tilt?: [number, number, number];
  still?: boolean;
}

export function Float({ children, at, scale = 1, speed = 0.8, amp = 0.18, spin = 0.25, delay = 0, tilt = [0, 0, 0], still }: FloatProps) {
  const ref = useRef<THREE.Group>(null);
  const viewport = useThree((s) => s.viewport);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);
  const base = useMemo(() => new THREE.Vector3(at[0] * viewport.width, at[1] * viewport.height, at[2]), [at, viewport.width, viewport.height]);

  useFrame((state, delta) => {
    const g = ref.current;
    if (!g || still) return;
    const t = state.clock.elapsedTime;
    const appear = Math.min(1, Math.max(0, (t - delay) / 1.1));
    g.scale.setScalar(scale * easeOutBack(appear));
    g.position.set(base.x + Math.cos(t * speed * 0.6 + phase) * amp * 0.4, base.y + Math.sin(t * speed + phase) * amp, base.z);
    if (spin) g.rotation.y += delta * spin;
    else g.rotation.y = tilt[1] + Math.sin(t * speed * 0.5 + phase) * 0.5; // sway, keep the face toward camera
    g.rotation.x = tilt[0] + Math.sin(t * speed * 0.7 + phase) * 0.25;
    g.rotation.z = tilt[2] + Math.cos(t * speed * 0.5 + phase) * 0.15;
  });

  return (
    <group ref={ref} position={base} rotation={tilt} scale={still ? scale : 0}>
      {children}
    </group>
  );
}

/** Window-level pointer tracking (the canvas itself ignores pointer events) */
export function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const on = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);
  return p;
}
