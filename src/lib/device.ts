// Picks a render budget once per visit, from the 3d-website-architect performance budgets:
//   high   desktop: DPR up to 2, bloom, full trace count
//   medium tablet or 4-core machines: DPR 1.5, no post-processing, half the traces
//   low    phones, reduced motion, no WebGL: static poster, no pinned 3D
import { useSyncExternalStore } from 'react';

export type Tier = 'high' | 'medium' | 'low';

function hasWebGL2(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

let cached: Tier | null = null;

export function getTier(): Tier {
  if (cached) return cached;
  if (typeof window === 'undefined') return 'low';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = window.matchMedia('(max-width: 767px)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const forced = new URLSearchParams(window.location.search).get('tier');
  if (forced === 'high' || forced === 'medium' || forced === 'low') return (cached = forced);
  if (reduced || narrow || !hasWebGL2()) cached = 'low';
  else if (coarse || cores <= 4 || window.innerWidth < 1100) cached = 'medium';
  else cached = 'high';
  return cached;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
