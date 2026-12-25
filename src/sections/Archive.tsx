import { useEffect, useMemo, useState } from 'react';
import { archive, person } from '../content';
import { useReveal } from '../lib/hooks';

type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
  stargazers_count: number;
  fork: boolean;
};

const LANG_COLOR: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Java: '#b07219',
  CSS: '#663399',
  Python: '#3572A5',
  'Jupyter Notebook': '#DA5B0B',
};

// Live from the public GitHub API in the visitor's browser; /data/github.json is the snapshot
// used when the unauthenticated rate limit (60/hour per IP) runs out.
async function loadRepos(): Promise<Repo[]> {
  try {
    const r = await fetch(`https://api.github.com/users/${person.github}/repos?per_page=100&sort=pushed`);
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } catch {
    const r = await fetch('/data/github.json');
    return r.ok ? r.json() : [];
  }
}

export function Archive() {
  const ref = useReveal<HTMLElement>();
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [lang, setLang] = useState('All');
  const [q, setQ] = useState('');

  useEffect(() => {
    let live = true;
    loadRepos().then((r) => live && setRepos(r));
    return () => {
      live = false;
    };
  }, []);

  const visible = useMemo(
    () => (repos ?? []).filter((r) => !r.fork && !archive.hidden.includes(r.name)),
    [repos],
  );
  const langs = useMemo(
    () => ['All', ...Array.from(new Set(visible.map((r) => r.language).filter(Boolean) as string[]))],
    [visible],
  );
  const shown = visible.filter(
    (r) =>
      (lang === 'All' || r.language === lang) &&
      (q === '' || `${r.name} ${r.description ?? ''}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <section ref={ref} data-light="dusk" className="section border-t border-line" aria-labelledby="archive-h">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-reveal className="label">05 · Archive</p>
            <h2 id="archive-h" data-reveal className="display mt-6 text-[clamp(2.2rem,5vw,4.5rem)]">
              Everything else<span className="text-accent">.</span>
            </h2>
          </div>
          <p data-reveal className="label">Live from github.com/{person.github}</p>
        </div>

        <div data-reveal className="mt-10 flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Filter by language" className="flex flex-wrap gap-2">
            {langs.map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`min-h-9 rounded-full border px-3.5 font-mono text-xs transition-colors ${
                  lang === l ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-ink'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <label className="ml-auto w-full sm:w-64">
            <span className="sr-only">Search repositories</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search repos"
              className="w-full rounded-full border border-line bg-surface px-4 py-2 text-sm placeholder:text-dim focus:border-accent focus:outline-none"
            />
          </label>
        </div>

        <ul data-reveal className="mt-8 border-t border-line" aria-live="polite" aria-busy={repos === null}>
          {repos === null &&
            Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="h-[76px] animate-pulse border-b border-line bg-surface/40" />
            ))}
          {repos !== null && shown.length === 0 && <li className="py-8 text-muted">No repos match that.</li>}
          {shown.map((r) => (
            <li key={r.name} className="border-b border-line">
              <a
                href={r.html_url}
                target="_blank"
                rel="noreferrer"
                data-spot
                className="group grid gap-1 py-5 transition-colors hover:bg-surface/60 sm:grid-cols-[minmax(0,16rem)_1fr_auto] sm:items-center sm:gap-6 sm:px-3"
              >
                <span className="flex items-center gap-2 font-semibold group-hover:text-accent">
                  {r.name}
                  {archive.featured.includes(r.name) && (
                    <span className="rounded-full bg-accent/10 px-2 py-0.5 font-mono text-[10px] text-accent">featured</span>
                  )}
                </span>
                <span className="line-clamp-1 text-sm text-muted">{r.description ?? 'No description yet.'}</span>
                <span className="flex items-center gap-4 font-mono text-xs text-dim">
                  {r.language && (
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full" style={{ background: LANG_COLOR[r.language] ?? '#9aa3b2' }} />
                      {r.language}
                    </span>
                  )}
                  <span>{new Date(r.pushed_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
