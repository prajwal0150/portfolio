import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { hero, links, person } from '../content';
import { getTier, prefersReducedMotion } from '../lib/device';
import { useClock, useNearViewport } from '../lib/hooks';
import { gsap, ScrollTrigger, scrollToTarget } from '../lib/motion';
import { heroState } from '../three/heroState';
import { WebGLBoundary } from '../three/WebGLBoundary';
import { Icon } from '../components/Icon';

const HeroScene = lazy(() => import('../three/HeroScene'));

function Poster() {
  return (
    <div className="board-fallback absolute inset-0">
      <img
        src="/images/hero-poster.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[65%_50%] opacity-90"
        fetchPriority="high"
      />
    </div>
  );
}

function Orb() {
  const text = `${person.email} · ${person.email} · `;
  return (
    <a
      href="#contact"
      onClick={(e) => {
        e.preventDefault();
        scrollToTarget('#contact');
      }}
      data-magnetic
      className="group relative grid size-32 place-items-center rounded-full md:size-40"
      aria-label={`${hero.orb}: jump to contact`}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 animate-[spin_22s_linear_infinite]" aria-hidden>
        <defs>
          <path id="orb-path" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
        </defs>
        <text className="fill-muted font-mono text-[10.5px] uppercase tracking-[0.18em]">
          <textPath href="#orb-path">{text}</textPath>
        </text>
      </svg>
      <span className="grid size-[62%] place-items-center rounded-full bg-accent text-center text-sm font-bold text-[#04110e] shadow-[0_0_60px_-10px_var(--color-accent)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110">
        {hero.orb}
      </span>
    </a>
  );
}

export function Hero() {
  const [tier] = useState(getTier);
  const wrap = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const near = useNearViewport(wrap, '0px');
  const clock = useClock(person.timezone);
  const pinned = tier !== 'low';
  const [offsetX] = useState(() => (typeof window !== 'undefined' && window.innerWidth / window.innerHeight > 1.25 ? 1.7 : 0.5));

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (pinned) {
        ScrollTrigger.create({
          trigger: wrap.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => (heroState.progress = self.progress),
        });
        // The copy steps back as the layers rise, so the final frame belongs to the 3D.
        gsap.to('[data-hero-fade]', {
          opacity: 0.12,
          y: -30,
          ease: 'none',
          scrollTrigger: { trigger: wrap.current, start: '25% top', end: '70% bottom', scrub: true },
        });
      }
      if (!prefersReducedMotion()) {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.from('[data-name-line] > span', { yPercent: 110, duration: 1.3, stagger: 0.1 }, 0.15)
          .from('[data-hero-in]', { y: 24, opacity: 0, duration: 1, stagger: 0.07 }, 0.45);
      }
    }, stage);
    return () => ctx.revert();
  }, [pinned]);

  const heroLinks = links.filter((l) => l.hero);

  return (
    <section id="top" data-light="circuit" ref={wrap} className={pinned ? 'relative h-[240vh]' : 'relative'} aria-label="Intro">
      <div ref={stage} className="sticky top-0 h-svh min-h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          {pinned ? (
            <WebGLBoundary fallback={<Poster />}>
              <Suspense fallback={<Poster />}>
                <HeroScene tier={tier} active={near} offsetX={offsetX} />
              </Suspense>
            </WebGLBoundary>
          ) : (
            <Poster />
          )}
        </div>
        {/* Legibility scrims */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--color-bg)_0%,color-mix(in_oklab,var(--color-bg)_70%,transparent)_30%,transparent_60%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-bg via-bg/80 to-transparent md:hidden" />

        <div className="relative mx-auto flex h-full max-w-[90rem] flex-col justify-between px-5 pb-8 pt-24 md:px-14 md:pb-10 md:pt-32">
          <div data-hero-fade className="max-w-md">
            <p data-hero-in className="label flex items-center gap-2">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              Open to work · {person.city}
            </p>
            <p data-hero-in className="mt-5 text-lg leading-relaxed text-ink/85 md:text-xl">
              {hero.intro}
            </p>
            <a
              data-hero-in
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#work');
              }}
              className="group mt-6 inline-flex items-center gap-2 font-semibold text-accent"
            >
              <span className="link-u">{hero.cta}</span>
              <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div>
              <h1 className="display text-[clamp(3.6rem,13.5vw,13rem)]" aria-label={`${person.first} ${person.last}`}>
                <span data-name-line className="block overflow-hidden pb-[0.06em]" aria-hidden>
                  <span className="block">{person.first}</span>
                </span>
                <span data-name-line className="block overflow-hidden pb-[0.06em]" aria-hidden>
                  <span className="block">
                    {person.last}
                    <span className="text-accent">.</span>
                  </span>
                </span>
              </h1>
              <div data-hero-in className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                <p className="wide text-base font-semibold md:text-lg">{person.title}</p>
                <span className="hidden h-4 w-px bg-line sm:block" />
                <ul className="flex items-center gap-4">
                  {heroLinks.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} target="_blank" rel="noreferrer" className="link-u text-sm text-muted hover:text-ink">
                        {l.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
                <span className="label hidden lg:inline">
                  Itahari <span className="text-ink">{clock}</span> NPT
                </span>
              </div>
            </div>
            <div data-hero-in className="hidden shrink-0 sm:block">
              <Orb />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
