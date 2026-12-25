import { useRef, useState } from 'react';
import { build, type BuildViz } from '../content';
import { useReveal } from '../lib/hooks';

// Small looping SVG animations, one per kind of work. Pure CSS/SMIL, no JS cost.
function Viz({ kind }: { kind: BuildViz }) {
  const stroke = 'var(--color-accent)';
  switch (kind) {
    case 'platforms':
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
          {['DB', 'API', 'UI'].map((l, i) => (
            <g key={l} transform={`translate(${20 + i * 60} 30)`}>
              <rect width="44" height="44" rx="8" fill="none" stroke={i === 2 ? stroke : 'var(--color-signal)'} strokeWidth="2" />
              <text x="22" y="27" textAnchor="middle" className="fill-ink font-mono text-[11px]">{l}</text>
            </g>
          ))}
          {[0, 1].map((i) => (
            <circle key={i} r="3.5" fill="var(--color-ice)">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin={`${i * 0.8}s`} path={`M${64 + i * 60} 52 L${80 + i * 60} 52`} />
            </circle>
          ))}
        </svg>
      );
    case 'integrations':
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
          <circle cx="100" cy="60" r="18" fill="none" stroke={stroke} strokeWidth="2" />
          <text x="100" y="64" textAnchor="middle" className="fill-ink font-mono text-[10px]">app</text>
          {[
            ['eSewa', 30, 22],
            ['JWT', 170, 22],
            ['WS', 30, 98],
            ['CDN', 170, 98],
          ].map(([l, x, y], i) => (
            <g key={l as string}>
              <line x1="100" y1="60" x2={x as number} y2={y as number} stroke="var(--color-line)" strokeWidth="2" />
              <circle r="3" fill="var(--color-ice)">
                <animateMotion dur="1.4s" begin={`${i * 0.35}s`} repeatCount="indefinite" path={`M${x} ${y} L100 60`} />
              </circle>
              <text x={x as number} y={(y as number) + 4} textAnchor="middle" className="fill-signal font-mono text-[10px]">{l as string}</text>
            </g>
          ))}
        </svg>
      );
    case 'prototypes':
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
          <rect x="40" y="18" width="120" height="84" rx="10" fill="none" stroke="var(--color-line)" strokeWidth="2" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="54" y={34 + i * 18} height="10" rx="5" fill={i === 2 ? stroke : 'var(--color-signal)'} opacity={i === 2 ? 1 : 0.5}>
              <animate attributeName="width" values="0;92;92" keyTimes="0;0.5;1" dur="2.4s" begin={`${i * 0.25}s`} repeatCount="indefinite" />
            </rect>
          ))}
        </svg>
      );
    case 'hardware':
      return (
        <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
          <rect x="22" y="40" width="40" height="40" rx="4" fill="none" stroke="var(--color-ice)" strokeWidth="2" />
          <path d="M62 60 H100 L112 48 H140" fill="none" stroke="var(--color-line)" strokeWidth="2" />
          <path d="M62 60 H100 L112 48 H140" fill="none" stroke={stroke} strokeWidth="2" strokeDasharray="10 90" >
            <animate attributeName="stroke-dashoffset" values="100;0" dur="1.2s" repeatCount="indefinite" />
          </path>
          <polyline points="140,70 150,58 160,64 170,40 180,52" fill="none" stroke={stroke} strokeWidth="2" />
        </svg>
      );
  }
}

export function Build() {
  const ref = useReveal<HTMLElement>();
  const [active, setActive] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !card.current) return;
    card.current.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 70}px)`;
  };

  return (
    <section ref={ref} data-light="blue" className="section border-t border-line" onPointerMove={move} aria-labelledby="build-h">
      <div className="shell">
        <div className="flex items-end justify-between gap-6">
          <p data-reveal className="label">02 · What I build</p>
        </div>
        <h2 id="build-h" className="sr-only">What I build</h2>
        <ul className="mt-10">
          {build.map((b, i) => (
            <li
              key={b.title}
              data-reveal
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              className="group grid items-center gap-4 border-b border-line py-6 md:grid-cols-[4rem_1fr_minmax(0,22rem)] md:py-8"
            >
              <span className="label">0{i + 1}</span>
              <span className="display text-[clamp(2.8rem,9vw,8.5rem)] transition-colors duration-300 group-hover:text-accent">
                {b.title}
              </span>
              <span className="text-muted md:text-right">{b.description}</span>
              <div className="h-24 md:hidden">
                <Viz kind={b.viz} />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div
        ref={card}
        className={`glass pointer-events-none fixed left-0 top-0 z-20 hidden h-36 w-56 rounded-2xl p-3 transition-opacity duration-200 md:block ${
          active === null ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden
      >
        {active !== null && <Viz kind={build[active].viz} />}
      </div>
    </section>
  );
}
