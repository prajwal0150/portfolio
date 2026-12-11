import { bands } from '../content';

function Band({ items, variant }: { items: string[]; variant: 'outline' | 'accent' }) {
  const row = [...items, ...items, ...items];
  return (
    <div
      className={`overflow-hidden py-4 ${
        variant === 'accent' ? 'bg-accent text-[#04110e]' : 'border-y border-line bg-bg'
      }`}
    >
      <div className={`marquee-track ${variant === 'outline' ? 'reverse' : ''}`} style={{ ['--dur' as string]: '48s' }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {row.map((t, i) => (
              <span
                key={`${k}-${i}`}
                className={`display flex items-center whitespace-nowrap px-6 text-[clamp(1.6rem,3.6vw,3rem)] ${
                  variant === 'outline' ? 'outline-text' : ''
                }`}
              >
                {t}
                <span className={`ml-12 text-[0.5em] ${variant === 'accent' ? '' : 'text-accent'}`}>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Bands() {
  return (
    <div className="relative my-10 overflow-hidden py-16">
      <p className="sr-only">{[...bands.a, ...bands.b].join('. ')}.</p>
      <div className="-rotate-2 scale-105" aria-hidden>
        <Band items={bands.a} variant="outline" />
      </div>
      <div className="relative -mt-6 rotate-1 scale-105" aria-hidden>
        <Band items={bands.b} variant="accent" />
      </div>
    </div>
  );
}
