import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { projects, type Project } from '../content';
import { getTier } from '../lib/device';
import { useNearViewport, useReveal } from '../lib/hooks';
import { ScrollTrigger } from '../lib/motion';
import { projectState } from '../three/heroState';
import { WebGLBoundary } from '../three/WebGLBoundary';
import { Icon } from '../components/Icon';

const ProjectsScene = lazy(() => import('../three/ProjectsScene'));

function Links({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap gap-3">
      {p.live && (
        <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-accent" data-cursor="Open live">
          Open live <Icon name="external" />
        </a>
      )}
      {p.repo && (
        <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-ghost" data-cursor="Source">
          <Icon name="github" /> Source
        </a>
      )}
      {!p.repo && <span className="label self-center">Private repo · client work</span>}
    </div>
  );
}

function Details({ p, i }: { p: Project; i: number }) {
  return (
    <>
      <p className="label">
        {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        {p.note && <span className="ml-3 text-ice">{p.note}</span>}
      </p>
      <h3 className="display mt-4 text-[clamp(2.4rem,4.6vw,4.4rem)]">{p.name}</h3>
      <p className="mt-4 text-xl font-semibold text-accent">{p.tagline}</p>
      <p className="mt-4 max-w-[46ch] text-ink/75">{p.description}</p>
      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
        {p.stack.map((s) => (
          <li key={s} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <Links p={p} />
      </div>
    </>
  );
}

function Pinned() {
  const [tier] = useState(getTier);
  const wrap = useRef<HTMLDivElement>(null);
  const near = useNearViewport(wrap, '100px');
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      snap: { snapTo: 1 / (projects.length - 1), duration: { min: 0.2, max: 0.6 }, ease: 'power2.inOut', delay: 0.05 },
      onUpdate: (self) => {
        const v = self.progress * (projects.length - 1);
        projectState.progress = v;
        const idx = Math.round(v);
        setActive((a) => (a === idx ? a : idx));
        const fill = document.getElementById('project-rail-fill');
        if (fill) fill.style.transform = `scaleY(${self.progress})`;
      },
    });
    return () => st.kill();
  }, []);

  return (
    <div ref={wrap} className="relative" style={{ height: `${projects.length * 100}vh` }}>
      <div className="sticky top-0 grid h-svh min-h-[640px] grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-8 overflow-hidden px-14">
        <div className="relative z-10 flex h-full items-center">
          <div className="absolute left-0 top-1/2 h-48 w-px -translate-y-1/2 bg-line" aria-hidden>
            <div id="project-rail-fill" className="h-full w-full origin-top bg-accent" style={{ transform: 'scaleY(0)' }} />
          </div>
          <div className="relative w-full pl-10">
            {projects.map((p, i) => (
              <article
                key={p.name}
                aria-hidden={i !== active}
                inert={i !== active}
                className={`transition-all duration-500 ease-[var(--ease-out-expo)] ${
                  i === active ? 'relative opacity-100' : 'pointer-events-none absolute inset-x-0 top-0 translate-y-6 opacity-0'
                }`}
              >
                <Details p={p} i={i} />
              </article>
            ))}
          </div>
        </div>
        <div className="absolute inset-y-0 right-0 w-[64%] [mask-image:linear-gradient(to_right,transparent,black_14%)]" data-cursor="Scroll">
          <WebGLBoundary fallback={<StaticShot p={projects[active]} />}>
            <Suspense fallback={<StaticShot p={projects[active]} />}>
              <ProjectsScene items={projects} tier={tier} active={near} />
            </Suspense>
          </WebGLBoundary>
        </div>
      </div>
    </div>
  );
}

function StaticShot({ p }: { p: Project }) {
  return (
    <div className="grid h-full place-items-center p-10">
      <img src={p.image} alt={`${p.name} screenshot`} className="w-full max-w-3xl rounded-xl border border-line" />
    </div>
  );
}

function Stacked() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="flex flex-col gap-16 px-5">
      {projects.map((p, i) => (
        <article key={p.name} data-reveal>
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
              {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
                <span key={c} className="size-2 rounded-full opacity-80" style={{ background: c }} />
              ))}
              <span className="ml-2 truncate font-mono text-[11px] text-dim">{p.address}</span>
            </div>
            <img src={p.image} alt={`${p.name} screenshot`} loading="lazy" width={1600} height={900} className="aspect-video w-full object-cover" />
          </div>
          <div className="mt-6">
            <Details p={p} i={i} />
          </div>
        </article>
      ))}
    </div>
  );
}

export function Projects() {
  const [pinned] = useState(() => getTier() !== 'low');
  const ref = useReveal<HTMLElement>();
  useLayoutEffect(() => {
    // Section heights above change once fonts land; keep trigger positions honest.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);
  return (
    <section id="work" ref={ref} className="relative border-t border-line pt-24 md:pt-32" aria-labelledby="work-h">
      <div className="shell px-5 md:px-14">
        <p data-reveal className="label">03 · Selected work</p>
        <h2 id="work-h" data-reveal className="display mt-6 max-w-[14ch] text-[clamp(2.6rem,7vw,6.5rem)]">
          Built and shipped<span className="text-accent">.</span>
        </h2>
      </div>
      <div className="mt-12 md:mt-4">{pinned ? <Pinned /> : <Stacked />}</div>
    </section>
  );
}

