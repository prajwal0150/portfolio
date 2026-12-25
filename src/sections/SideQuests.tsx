import { sideQuests } from '../content';
import { useReveal } from '../lib/hooks';
import { Icon } from '../components/Icon';

function Art({ i }: { i: number }) {
  // Tiny line drawings instead of screenshots: a ledger for SahakariNet, a parking bay for the Arduino build.
  return i === 0 ? (
    <svg viewBox="0 0 240 120" className="h-full w-full" aria-hidden>
      {[0, 1, 2, 3].map((r) => (
        <g key={r} transform={`translate(24 ${18 + r * 24})`}>
          <rect width="192" height="16" rx="4" fill="var(--color-raise)" />
          <rect width={60 + ((r * 37) % 90)} height="16" rx="4" fill="var(--color-signal)" opacity="0.5" />
          <text x="186" y="12" textAnchor="end" className="fill-ink font-mono text-[9px]">
            {['रु 12,400', 'रु 8,050', 'रु 31,900', 'रु 4,700'][r]}
          </text>
        </g>
      ))}
    </svg>
  ) : (
    <svg viewBox="0 0 240 120" className="h-full w-full" aria-hidden>
      {[0, 1, 2, 3].map((s) => (
        <g key={s} transform={`translate(${30 + s * 46} 20)`}>
          <rect width="38" height="62" rx="4" fill="none" stroke="var(--color-line)" strokeWidth="2" />
          <circle cx="19" cy="76" r="5" fill={s === 1 || s === 3 ? 'var(--color-accent)' : '#ff5f57'}>
            {s === 1 && <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite" />}
          </circle>
        </g>
      ))}
      <text x="120" y="112" textAnchor="middle" className="fill-accent font-mono text-[10px]">FREE: 2 / 4</text>
    </svg>
  );
}

export function SideQuests() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} data-light="amber" className="section border-t border-line" aria-labelledby="sq-h">
      <div className="shell">
        <p data-reveal className="label">04 · Side quests</p>
        <h2 id="sq-h" data-reveal className="display mt-6 text-[clamp(2.2rem,5vw,4.5rem)]">
          Off the main path<span className="text-accent">.</span>
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {sideQuests.map((q, i) => (
            <article
              key={q.name}
              data-reveal
              data-spot
              className="group rounded-2xl border border-line bg-surface/70 p-6 backdrop-blur-md md:p-8"
            >
              <div className="h-32 rounded-xl border border-line bg-bg/60 p-2">
                <Art i={i} />
              </div>
              <h3 className="wide mt-6 text-2xl font-bold">{q.name}</h3>
              <p className="mt-2 text-muted">{q.description}</p>
              <p className="mt-4 font-mono text-xs text-dim">{q.stack}</p>
              <div className="mt-6 flex gap-5 text-sm">
                {q.live && (
                  <a href={q.live} target="_blank" rel="noreferrer" className="link-u inline-flex items-center gap-1 text-ink">
                    Live <Icon name="external" className="size-3.5" />
                  </a>
                )}
                {q.repo && (
                  <a href={q.repo} target="_blank" rel="noreferrer" className="link-u inline-flex items-center gap-1 text-ink">
                    Source <Icon name="external" className="size-3.5" />
                  </a>
                )}
                {!q.live && !q.repo && <span className="label">Hardware build · demo on request</span>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
