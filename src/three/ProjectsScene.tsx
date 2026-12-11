import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { projectState } from './heroState';
import type { Tier } from '../lib/device';

const FRAME_W = 3.2;
const FRAME_H = FRAME_W * (9 / 16);
const BAR = 0.16;

// Each frame sits on a curve keyed by its offset from the active project:
// the current one faces you, the next waits back-right, the last turns away to the left.
function Frame({ url, index, address }: { url: string; index: number; address: string }) {
  const tex = useTexture(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.Material[]>([]);
  const bar = useMemo(() => addressTexture(address), [address]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const o = index - projectState.smooth;
    const a = Math.abs(o);
    const bob = Math.sin(state.clock.elapsedTime * 0.7 + index) * 0.04;
    if (o >= 0) {
      // Upcoming: waits back and to the right.
      g.position.set(o * 2.9, -a * 0.12 + bob, -a * 2.2);
      g.rotation.set(state.pointer.y * -0.06, -o * 0.62 + state.pointer.x * 0.08, o * 0.04);
    } else {
      // Done: lifts up and falls back into the dark, never across the text column.
      g.position.set(o * 0.6, a * 1.4 + bob, -a * 2.6);
      g.rotation.set(-a * 0.5 + state.pointer.y * -0.06, a * 0.25 + state.pointer.x * 0.08, 0);
    }
    const op = o >= 0 ? THREE.MathUtils.clamp(1.25 - a * 0.85, 0, 1) : THREE.MathUtils.clamp(1 - a * 1.6, 0, 1);
    g.visible = op > 0.01;
    for (const m of mats.current) m.opacity = op;
  });

  const keep = (m: THREE.Material | null) => {
    if (m && !mats.current.includes(m)) mats.current.push(m);
  };

  return (
    <group ref={group}>
      <RoundedBox args={[FRAME_W + 0.1, FRAME_H + BAR + 0.1, 0.06]} radius={0.05} smoothness={3} position={[0, BAR / 2, -0.04]}>
        <meshStandardMaterial ref={keep} color="#131820" roughness={0.4} metalness={0.3} transparent />
      </RoundedBox>
      <mesh position={[0, FRAME_H / 2 + BAR / 2, 0.001]}>
        <planeGeometry args={[FRAME_W, BAR]} />
        <meshBasicMaterial ref={keep} map={bar} transparent toneMapped={false} />
      </mesh>
      <mesh>
        <planeGeometry args={[FRAME_W, FRAME_H]} />
        <meshBasicMaterial ref={keep} map={tex} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, BAR / 2, -0.09]}>
        <planeGeometry args={[FRAME_W * 1.25, (FRAME_H + BAR) * 1.3]} />
        <meshBasicMaterial ref={keep} map={glowTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

let glow: THREE.CanvasTexture | null = null;
function glowTexture() {
  if (glow) return glow;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, 'rgba(46,230,197,0.35)');
  g.addColorStop(0.6, 'rgba(139,156,255,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  glow = new THREE.CanvasTexture(c);
  return glow;
}

function addressTexture(address: string) {
  const c = document.createElement('canvas');
  c.width = 1600;
  c.height = 80;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0d1015';
  ctx.fillRect(0, 0, 1600, 80);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(40 + i * 34, 40, 10, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#1a2029';
  ctx.beginPath();
  ctx.roundRect(400, 14, 800, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#9aa3b2';
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(address, 800, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Rig() {
  useFrame((state, dt) => {
    projectState.smooth += (projectState.progress - projectState.smooth) * Math.min(1, dt * 6);
    state.camera.position.x = state.pointer.x * 0.25;
    state.camera.position.y = 0.1 + state.pointer.y * 0.15;
    state.camera.lookAt(0, 0, -1);
  });
  return null;
}

export default function ProjectsScene({
  items,
  tier,
  active,
}: {
  items: { image: string; address: string }[];
  tier: Tier;
  active: boolean;
}) {
  return (
    <Canvas
      dpr={tier === 'high' ? [1, 2] : [1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0.1, 5.2], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} />
      <Suspense fallback={null}>
        {items.map((p, i) => (
          <Frame key={p.image} url={p.image} index={i} address={p.address} />
        ))}
      </Suspense>
      <Rig />
    </Canvas>
  );
}
