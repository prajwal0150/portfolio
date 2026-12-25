import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/device';

// Page-wide lighting: four soft light fields behind every section. Each section names a mood with
// data-light; the one under the middle of the viewport sets --a1/--a2/--a3/--ai on <html>, and the
// registered @property colours cross-fade. On mouse and trackpad the fields lean away from the
// pointer with depth. Pure CSS painting, transforms only.
type Mood = { a1: string; a2: string; a3: string; ai: number };

const MOODS: Record<string, Mood> = {
  circuit: { a1: '#2ee6c5', a2: '#5b8cff', a3: '#ffd36e', ai: 1 },
  violet: { a1: '#9b7bff', a2: '#2ee6c5', a3: '#ffb547', ai: 0.95 },
  blue: { a1: '#5b8cff', a2: '#2ee6c5', a3: '#9b7bff', ai: 0.9 },
  teal: { a1: '#2ee6c5', a2: '#5b8cff', a3: '#ffd36e', ai: 1 },
  amber: { a1: '#ffb547', a2: '#9b7bff', a3: '#2ee6c5', ai: 0.85 },
  dusk: { a1: '#8b9cff', a2: '#2ee6c5', a3: '#ff8ad8', ai: 0.8 },
  gold: { a1: '#ffd36e', a2: '#2ee6c5', a3: '#9b7bff', ai: 0.85 },
  bright: { a1: '#2ee6c5', a2: '#8b9cff', a3: '#ffd36e', ai: 1.15 },
};

function apply(name: string) {
  const m = MOODS[name] ?? MOODS.teal;
  const s = document.documentElement.style;
  s.setProperty('--a1', m.a1);
  s.setProperty('--a2', m.a2);
  s.setProperty('--a3', m.a3);
  s.setProperty('--ai', String(m.ai));
}

export function Aurora() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Section mood: the section crossing the middle of the viewport wins.
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-light]'));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) apply((e.target as HTMLElement).dataset.light ?? 'teal');
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    apply(sections[0]?.dataset.light ?? 'circuit');

    // Pointer depth: fine pointers only, one write per frame.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || prefersReducedMotion()) return () => io.disconnect();
    let raf = 0;
    let px = 0;
    let py = 0;
    const onMove = (e: PointerEvent) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        root.current?.style.setProperty('--px', px.toFixed(3));
        root.current?.style.setProperty('--py', py.toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={root} className="aurora" aria-hidden>
      <div className="aurora-field f1" />
      <div className="aurora-field f2" />
      <div className="aurora-field f3" />
      <div className="aurora-field f4" />
    </div>
  );
}
