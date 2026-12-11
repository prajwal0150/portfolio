import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { BOARD, CHIPS, buildBoard, traceFragment, traceVertex } from './board';
import { PANEL_ASPECT, chipLabelTexture, panelTextures } from './panelTextures';
import { heroState } from './heroState';
import type { Tier } from '../lib/device';

const ACCENT = new THREE.Color('#2ee6c5');
const SIGNAL = new THREE.Color('#8b9cff');
const ICE = new THREE.Color('#ffd36e');
const TILT = -1.02; // ~58° back from upright

const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3));
const range = (p: number, a: number, b: number) => ease((p - a) / (b - a));

function Traces({ count }: { count: number }) {
  const { traces, pads, maxReach } = useMemo(() => buildBoard(count), [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: traceVertex,
        fragmentShader: traceFragment,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uBoost: { value: 0 },
          uMaxReach: { value: maxReach },
          uBase: { value: new THREE.Color('#0f6f62') },
          uAccent: { value: ACCENT.clone().multiplyScalar(1.4) },
          uSignal: { value: SIGNAL.clone().multiplyScalar(1.3) },
        },
        toneMapped: false,
      }),
    [maxReach],
  );
  const padRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const m = new THREE.Matrix4();
    pads.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, 0.004);
      padRef.current?.setMatrixAt(i, m);
    });
    if (padRef.current) padRef.current.instanceMatrix.needsUpdate = true;
  }, [pads]);

  useEffect(() => () => {
    traces.dispose();
    mat.dispose();
  }, [traces, mat]);

  useFrame((_, dt) => {
    const u = mat.uniforms;
    u.uTime.value += dt;
    u.uReveal.value = Math.min(1, u.uReveal.value + dt / 2.4);
    u.uBoost.value += (heroState.progress - u.uBoost.value) * Math.min(1, dt * 4);
  });

  return (
    <group>
      <mesh geometry={traces} material={mat} position-z={0.003} />
      <instancedMesh ref={padRef} args={[undefined, undefined, pads.length]}>
        <circleGeometry args={[0.055, 16]} />
        <meshBasicMaterial color={ICE} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Chips() {
  const label = useMemo(() => chipLabelTexture(), []);
  const pins = useMemo(() => {
    const list: THREE.Matrix4[] = [];
    for (const c of CHIPS) {
      const n = Math.max(3, Math.round(c.w * 7));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n - 0.5;
        for (const s of [-1, 1]) {
          list.push(new THREE.Matrix4().makeTranslation(c.x + t * c.w * 0.9, c.y + s * (c.h / 2 + 0.06), 0.02));
          list.push(
            new THREE.Matrix4()
              .makeRotationZ(Math.PI / 2)
              .setPosition(c.x + s * (c.w / 2 + 0.06), c.y + t * c.h * 0.9, 0.02),
          );
        }
      }
    }
    return list;
  }, []);
  const pinRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    pins.forEach((m, i) => pinRef.current?.setMatrixAt(i, m));
    if (pinRef.current) pinRef.current.instanceMatrix.needsUpdate = true;
  }, [pins]);
  useEffect(() => () => label.dispose(), [label]);

  return (
    <group>
      {CHIPS.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, 0.09]} castShadow>
          <boxGeometry args={[c.w, c.h, 0.18]} />
          {i === 0 ? (
            [0, 1, 2, 3, 4, 5].map((f) => (
              <meshStandardMaterial
                key={f}
                attach={`material-${f}`}
                color={f === 4 ? '#ffffff' : '#0b0d10'}
                map={f === 4 ? label : null}
                roughness={0.45}
                metalness={0.2}
              />
            ))
          ) : (
            <meshStandardMaterial color="#0b0d10" roughness={0.45} metalness={0.2} />
          )}
        </mesh>
      ))}
      <instancedMesh ref={pinRef} args={[undefined, undefined, pins.length]}>
        <boxGeometry args={[0.04, 0.12, 0.03]} />
        <meshStandardMaterial color={ICE} metalness={0.9} roughness={0.3} />
      </instancedMesh>
    </group>
  );
}

// The three layers dock on the small chips and lift into a stacked web app as you scroll.
const PANELS = [
  { chip: 1, window: [0.06, 0.5] as const, to: new THREE.Vector3(-0.95, 1.7, 0.1), rot: new THREE.Euler(0, 0.32, 0.02) },
  { chip: 2, window: [0.2, 0.64] as const, to: new THREE.Vector3(0.65, 0.95, 0.95), rot: new THREE.Euler(0, 0.12, -0.015) },
  { chip: 3, window: [0.34, 0.78] as const, to: new THREE.Vector3(2.05, 0.15, 1.75), rot: new THREE.Euler(0, -0.12, 0.01) },
];

function Panels({ board, offsetX }: { board: React.RefObject<THREE.Group | null>; offsetX: number }) {
  const textures = useMemo(() => panelTextures(), []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const beams = useRef<(THREE.Mesh | null)[]>([]);
  const tmp = useMemo(
    () => ({
      dock: new THREE.Vector3(),
      dockQ: new THREE.Quaternion(),
      toQ: new THREE.Quaternion(),
      boardQ: new THREE.Quaternion(),
      up: new THREE.Vector3(0, 1, 0),
      dir: new THREE.Vector3(),
      to: new THREE.Vector3(),
    }),
    [],
  );
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  useFrame((state) => {
    const g = board.current;
    if (!g) return;
    const p = heroState.smooth;
    g.getWorldQuaternion(tmp.boardQ);
    PANELS.forEach((cfg, i) => {
      const mesh = refs.current[i];
      const beam = beams.current[i];
      if (!mesh || !beam) return;
      const chip = CHIPS[cfg.chip];
      tmp.dock.set(chip.x, chip.y, 0.2);
      g.localToWorld(tmp.dock);
      const t = range(p, cfg.window[0], cfg.window[1]);
      const bob = Math.sin(state.clock.elapsedTime * 0.8 + i * 1.7) * 0.05 * t;
      tmp.to.copy(cfg.to).setX(cfg.to.x + offsetX);
      mesh.position.lerpVectors(tmp.dock, tmp.to, t);
      mesh.position.y += bob;
      tmp.toQ.setFromEuler(cfg.rot);
      tmp.dockQ.copy(tmp.boardQ);
      mesh.quaternion.slerpQuaternions(tmp.dockQ, tmp.toQ, t);
      const s = 0.25 + 0.75 * t;
      mesh.scale.setScalar(s);
      (mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(1, t * 1.6);

      // A beam of current from the chip up to its panel.
      tmp.dir.subVectors(mesh.position, tmp.dock);
      const len = tmp.dir.length();
      beam.position.copy(tmp.dock).addScaledVector(tmp.dir, 0.5);
      beam.quaternion.setFromUnitVectors(tmp.up, tmp.dir.normalize());
      beam.scale.set(1, Math.max(0.001, len), 1);
      (beam.material as THREE.MeshBasicMaterial).opacity = t > 0.02 ? 0.55 * (1 - t * 0.5) : 0;
    });
  });

  return (
    <group>
      {PANELS.map((_, i) => (
        <group key={i}>
          <mesh ref={(m) => void (refs.current[i] = m)}>
            <planeGeometry args={[2.3 * PANEL_ASPECT * 0.62, 2.3 * 0.62]} />
            <meshBasicMaterial map={textures[i]} transparent opacity={0} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={(m) => void (beams.current[i] = m)}>
            <cylinderGeometry args={[0.008, 0.008, 1, 6, 1, true]} />
            <meshBasicMaterial color={[ICE, SIGNAL, ACCENT][i].clone().multiplyScalar(2)} transparent opacity={0} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Rig({ board, offsetX }: { board: React.RefObject<THREE.Group | null>; offsetX: number }) {
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const from = useMemo(() => new THREE.Vector3(0, 3.1, 8.4), []);
  const to = useMemo(() => new THREE.Vector3(0.2, 1.0, 7.4), []);
  useFrame((state, dt) => {
    heroState.smooth += (heroState.progress - heroState.smooth) * Math.min(1, dt * 5);
    const p = ease(heroState.smooth);
    camera.position.lerpVectors(from, to, p);
    camera.position.x += offsetX * -0.15 + state.pointer.x * 0.35;
    camera.position.y += state.pointer.y * 0.2;
    look.set(offsetX * 0.55, THREE.MathUtils.lerp(-0.4, 0.55, p), 0);
    camera.lookAt(look);
    if (board.current) {
      board.current.rotation.x = TILT + p * 0.18;
      board.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.15) * 0.015;
    }
  });
  return null;
}

function Scene({ tier, offsetX }: { tier: Tier; offsetX: number }) {
  const board = useRef<THREE.Group>(null);
  return (
    <>
      <color attach="background" args={['#07080b']} />
      <fog attach="fog" args={['#07080b', 9, 19]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#dfe8ff" />
      <pointLight position={[offsetX, 1.2, 1.5]} intensity={6} distance={7} color={ACCENT} />
      <group ref={board} position={[offsetX, -0.6, 0]} rotation-x={TILT}>
        <mesh receiveShadow>
          <planeGeometry args={[BOARD.w, BOARD.h]} />
          <meshStandardMaterial color="#0a1412" roughness={0.75} metalness={0.15} />
        </mesh>
        <Traces count={tier === 'high' ? 150 : 80} />
        <Chips />
      </group>
      <Panels board={board} offsetX={offsetX} />
      <Rig board={board} offsetX={offsetX} />
      {tier === 'high' && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.75} radius={0.7} />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </>
  );
}

export default function HeroScene({ tier, active, offsetX }: { tier: Tier; active: boolean; offsetX: number }) {
  return (
    <Canvas
      dpr={tier === 'high' ? [1, 2] : [1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 3.1, 8.4], fov: 38, near: 0.1, far: 40 }}
      gl={{ antialias: tier !== 'high', powerPreference: 'high-performance', alpha: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
      aria-hidden
    >
      <Scene tier={tier} offsetX={offsetX} />
    </Canvas>
  );
}
