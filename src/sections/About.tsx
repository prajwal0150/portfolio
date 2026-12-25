import { useLayoutEffect, useRef } from 'react';
import { about } from '../content';
import { useReveal } from '../lib/hooks';
import { gsap } from '../lib/motion';
import { prefersReducedMotion } from '../lib/device';

export function About() {
  const ref = useReveal<HTMLElement>();
  const statement = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !statement.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: 'none',
          scrollTrigger: { trigger: statement.current, start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      );
    }, statement);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" data-light="violet" ref={ref} className="section">
      <div className="shell">
        <p data-reveal className="label">
          01 · About
        </p>
        <p
          ref={statement}
          className="wide mt-8 max-w-[22ch] text-[clamp(2rem,5vw,4.6rem)] font-[780] leading-[1.02] tracking-[-0.03em]"
        >
          {about.statement.split(' ').map((w, i) => (
            <span key={i} data-word className="inline-block whitespace-pre">
              {w}{' '}
            </span>
          ))}
        </p>

        <div className="mt-20 grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
          <figure data-reveal className="relative aspect-square max-w-md overflow-hidden rounded-2xl border border-line">
            <img
              src={about.photo}
              alt="Prajwal Rai"
              loading="lazy"
              width={947}
              height={1000}
              className="h-full w-full object-cover object-[50%_25%] grayscale contrast-[1.08] transition duration-700 hover:grayscale-0"
            />
            <figcaption className="label absolute bottom-3 left-3 rounded-full bg-bg/70 px-3 py-1 backdrop-blur">
              Itahari, Nepal
            </figcaption>
          </figure>

          <div className="flex flex-col gap-6">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 12)} data-reveal className="max-w-[60ch] text-lg leading-relaxed text-ink/80">
                {p}
              </p>
            ))}
            <p data-reveal className="font-mono text-sm text-accent">
              {about.sign}
            </p>

            <ol data-reveal className="mt-6 border-t border-line" aria-label="Experience and education">
              {about.timeline.map((t) => (
                <li key={t.what} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <span className="label pt-1">{t.when}</span>
                  <span>
                    <span className="block font-semibold">{t.what}</span>
                    <span className="text-sm text-muted">{t.note}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
