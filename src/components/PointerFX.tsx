import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/device';

// Pointer-driven light, with the native cursor left alone:
//  - a soft accent glow and a grid "flashlight" on the page background that trail the mouse
//  - a glass sheen and lit edge on every [data-spot] card under the pointer
//  - a gentle magnetic pull on buttons (.btn, [data-magnetic])
// Mouse and trackpad only; touch devices never mount it.
const MAGNETIC = '.btn, [data-magnetic]';

export function PointerFX() {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  );
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const reduced = prefersReducedMotion();
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const lag = { ...pos };
    let spot: HTMLElement | null = null;
    let magnet: HTMLElement | null = null;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      glow.current?.classList.add('is-on');

      const t = e.target instanceof Element ? e.target : null;
      const nextSpot = t?.closest<HTMLElement>('[data-spot]') ?? null;
      if (nextSpot !== spot) {
        spot?.removeAttribute('data-spot-on');
        spot = nextSpot;
        spot?.setAttribute('data-spot-on', '');
      }
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
        spot.style.setProperty('--my', `${e.clientY - r.top}px`);
      }

      const nextMagnet = reduced ? null : (t?.closest<HTMLElement>(MAGNETIC) ?? null);
      if (nextMagnet !== magnet) {
        if (magnet) magnet.style.translate = '';
        magnet = nextMagnet;
      }
      if (magnet) {
        const b = magnet.getBoundingClientRect();
        magnet.style.translate = `${(e.clientX - (b.left + b.width / 2)) * 0.22}px ${(e.clientY - (b.top + b.height / 2)) * 0.3}px`;
      }
    };

    const onLeave = () => {
      glow.current?.classList.remove('is-on');
      spot?.removeAttribute('data-spot-on');
      spot = null;
      if (magnet) magnet.style.translate = '';
      magnet = null;
    };

    // The background light trails the pointer slightly, which reads as weight rather than lag.
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const k = reduced ? 1 : 0.12;
      lag.x += (pos.x - lag.x) * k;
      lag.y += (pos.y - lag.y) * k;
      glow.current?.style.setProperty('--gx', `${lag.x.toFixed(1)}px`);
      glow.current?.style.setProperty('--gy', `${lag.y.toFixed(1)}px`);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      onLeave();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={glow} className="pointer-glow" aria-hidden />;
}
