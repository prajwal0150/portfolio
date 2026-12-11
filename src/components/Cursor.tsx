import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/device';

// A dot that tracks the pointer exactly and a ring that trails it. The ring grows over anything
// clickable and shows a label for elements with data-cursor="...". Buttons (.btn, [data-magnetic])
// lean toward the pointer. Mouse and trackpad only; touch devices never mount it.
const INTERACTIVE = 'a, button, [role="button"], label, summary, [data-cursor]';
const TEXT = 'input, textarea, select, [contenteditable="true"]';
const MAGNETIC = '.btn, [data-magnetic]';

export function Cursor() {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  );
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const reduced = prefersReducedMotion();
    const root = document.documentElement;
    root.classList.add('has-cursor');

    const pos = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let scale = 1;
    let targetScale = 1;
    let pressed = false;
    let visible = false;
    let magnet: HTMLElement | null = null;
    let raf = 0;

    const setState = (state: 'idle' | 'hover' | 'label' | 'text', text = '') => {
      const r = ring.current;
      const d = dot.current;
      if (!r || !d || !label.current) return;
      r.dataset.state = state;
      d.dataset.state = state;
      label.current.dataset.state = state;
      label.current.textContent = text;
      targetScale = state === 'label' ? 2.3 : state === 'hover' ? 1.7 : state === 'text' ? 0 : 1;
    };

    const releaseMagnet = () => {
      if (magnet) magnet.style.translate = '';
      magnet = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        lag.x = pos.x;
        lag.y = pos.y;
        root.classList.add('cursor-visible');
      }
      if (magnet && !reduced) {
        const b = magnet.getBoundingClientRect();
        const dx = e.clientX - (b.left + b.width / 2);
        const dy = e.clientY - (b.top + b.height / 2);
        magnet.style.translate = `${dx * 0.22}px ${dy * 0.3}px`;
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || !(t instanceof Element)) return;
      if (t.closest(TEXT)) return setState('text');
      const hit = t.closest<HTMLElement>(INTERACTIVE);
      const nextMagnet = t.closest<HTMLElement>(MAGNETIC);
      if (nextMagnet !== magnet) {
        releaseMagnet();
        magnet = nextMagnet;
      }
      if (!hit) return setState('idle');
      const text = hit.dataset.cursor;
      setState(text ? 'label' : 'hover', text ?? '');
    };

    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);
    const onLeave = () => {
      visible = false;
      root.classList.remove('cursor-visible');
      releaseMagnet();
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const k = reduced ? 1 : 0.2;
      lag.x += (pos.x - lag.x) * k;
      lag.y += (pos.y - lag.y) * k;
      scale += ((pressed ? targetScale * 0.8 : targetScale) - scale) * (reduced ? 1 : 0.2);
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0) scale(${scale})`;
      if (label.current) label.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`;
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      releaseMagnet();
      root.classList.remove('has-cursor', 'cursor-visible');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden className="cursor-layer">
      <div ref={ring} className="cursor-ring" data-state="idle" />
      <span ref={label} className="cursor-label" data-state="idle" />
      <div ref={dot} className="cursor-dot" data-state="idle" />
    </div>
  );
}
