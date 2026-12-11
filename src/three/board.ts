// Procedural PCB: traces routed outward from the chips with 45° doglegs, merged into one
// ribbon geometry so the whole board costs a handful of draw calls.
import * as THREE from 'three';

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Chip = { x: number; y: number; w: number; h: number };

export const BOARD = { w: 13, h: 8.4 };

export const CHIPS: Chip[] = [
  { x: 0, y: 0, w: 1.7, h: 1.7 }, // MCU
  { x: -3.6, y: 1.9, w: 0.9, h: 0.6 }, // schema
  { x: 3.4, y: 2.1, w: 0.9, h: 0.6 }, // api
  { x: 3.1, y: -2.2, w: 1.0, h: 0.7 }, // ui
  { x: -3.2, y: -2.3, w: 0.7, h: 0.7 },
];

type Path = { pts: THREE.Vector2[]; start: number };

const DIRS = [
  new THREE.Vector2(1, 0),
  new THREE.Vector2(0, 1),
  new THREE.Vector2(-1, 0),
  new THREE.Vector2(0, -1),
];

function inBoard(p: THREE.Vector2, m = 0.35) {
  return Math.abs(p.x) < BOARD.w / 2 - m && Math.abs(p.y) < BOARD.h / 2 - m;
}

function routePaths(count: number, rand: () => number): Path[] {
  const paths: Path[] = [];
  let guard = 0;
  while (paths.length < count && guard++ < count * 8) {
    // Weight the MCU: most current starts there.
    const chip = rand() < 0.55 ? CHIPS[0] : CHIPS[1 + Math.floor(rand() * (CHIPS.length - 1))];
    const side = Math.floor(rand() * 4);
    const dir = DIRS[side].clone();
    const along = (rand() - 0.5) * 0.85;
    const start = new THREE.Vector2(
      chip.x + (dir.x !== 0 ? (dir.x * chip.w) / 2 : along * chip.w),
      chip.y + (dir.y !== 0 ? (dir.y * chip.h) / 2 : along * chip.h),
    );
    const pts = [start.clone()];
    const p = start.clone();
    let d = dir.clone();
    const legs = 2 + Math.floor(rand() * 3);
    let ok = true;
    for (let i = 0; i < legs; i++) {
      const len = 0.4 + rand() * (i === 0 ? 1.2 : 2.4);
      p.addScaledVector(d, len);
      if (!inBoard(p)) {
        ok = i > 0;
        p.addScaledVector(d, -len);
        break;
      }
      pts.push(p.clone());
      // 45° dogleg, then continue on a new cardinal heading.
      const turn = rand() < 0.5 ? 1 : -1;
      const perp = new THREE.Vector2(-d.y * turn, d.x * turn);
      const diag = d.clone().add(perp).normalize();
      const dl = 0.25 + rand() * 0.6;
      p.addScaledVector(diag, dl);
      if (!inBoard(p)) {
        p.addScaledVector(diag, -dl);
        break;
      }
      pts.push(p.clone());
      d = rand() < 0.6 ? d : perp;
    }
    if (ok && pts.length > 1) paths.push({ pts, start: Math.hypot(start.x, start.y) });
  }
  return paths;
}

export type BoardGeometry = {
  traces: THREE.BufferGeometry;
  pads: THREE.Vector2[];
  maxReach: number;
};

export function buildBoard(traceCount: number, seed = 7): BoardGeometry {
  const rand = rng(seed);
  const paths = routePaths(traceCount, rand);
  const pos: number[] = [];
  const len: number[] = [];
  const meta: number[] = []; // start reach, total length, seed, width class
  const idx: number[] = [];
  const pads: THREE.Vector2[] = [];
  let maxReach = 0;
  let v = 0;

  for (const path of paths) {
    const w = rand() < 0.2 ? 0.05 : 0.024 + rand() * 0.014;
    const seedV = rand();
    let total = 0;
    for (let i = 1; i < path.pts.length; i++) total += path.pts[i].distanceTo(path.pts[i - 1]);
    let acc = 0;
    for (let i = 1; i < path.pts.length; i++) {
      const a = path.pts[i - 1];
      const b = path.pts[i];
      const seg = b.clone().sub(a);
      const sl = seg.length();
      const n = new THREE.Vector2(-seg.y, seg.x).normalize().multiplyScalar(w / 2);
      // Extend each ribbon by half a width so bends close cleanly.
      const ext = seg.clone().normalize().multiplyScalar(w / 2);
      const a2 = a.clone().sub(ext);
      const b2 = b.clone().add(ext);
      const quad = [a2.clone().add(n), a2.clone().sub(n), b2.clone().add(n), b2.clone().sub(n)];
      const lens = [acc, acc, acc + sl, acc + sl];
      quad.forEach((q, k) => {
        pos.push(q.x, q.y, 0);
        len.push(lens[k]);
        meta.push(path.start, total, seedV, w);
      });
      idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      v += 4;
      acc += sl;
    }
    pads.push(path.pts[path.pts.length - 1]);
    maxReach = Math.max(maxReach, path.start + total);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aLen', new THREE.Float32BufferAttribute(len, 1));
  g.setAttribute('aMeta', new THREE.Float32BufferAttribute(meta, 4));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return { traces: g, pads, maxReach };
}

export const traceVertex = /* glsl */ `
  attribute float aLen;
  attribute vec4 aMeta;
  varying float vLen;
  varying vec4 vMeta;
  void main() {
    vLen = aLen;
    vMeta = aMeta;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Current flows outward from the chips: uReveal sweeps a bright front across the board on load,
// then pulses keep running along each trace. uBoost brightens everything as the panels lift.
export const traceFragment = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uBoost;
  uniform float uMaxReach;
  uniform vec3 uBase;
  uniform vec3 uAccent;
  uniform vec3 uSignal;
  varying float vLen;
  varying vec4 vMeta;
  void main() {
    float reach = vMeta.x + vLen;
    float front = uReveal * (uMaxReach + 1.0);
    float lit = smoothstep(front, front - 0.35, reach);
    float head = smoothstep(0.45, 0.0, abs(reach - front)) * (1.0 - step(0.999, uReveal));

    float speed = 0.22 + vMeta.z * 0.35;
    float span = vMeta.y + 2.5;
    float pulsePos = fract(uTime * speed / span * 2.0 + vMeta.z) * span;
    float d = pulsePos - vLen;
    float pulse = smoothstep(0.9, 0.0, d) * step(0.0, d) * step(0.35, vMeta.z);

    vec3 tint = mix(uAccent, uSignal, step(0.82, vMeta.z));
    vec3 col = uBase * (0.55 + 0.6 * uBoost);
    col += tint * (pulse * (1.6 + 1.4 * uBoost) + head * 3.0);
    gl_FragColor = vec4(col * lit, 1.0);
  }
`;
