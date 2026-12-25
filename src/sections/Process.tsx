import { useLayoutEffect, useRef } from 'react';
import { process } from '../content';
import { useReveal } from '../lib/hooks';
import { gsap } from '../lib/motion';
import { prefersReducedMotion } from '../lib/device';

export function Process() {
  const ref = useReveal<HTMLElement>();
  const line = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !line.current) return;
    const tween = gsap.fromTo(
      line.current,
      { scaleX: 0 },
      { scaleX: 1, ease: 'none', scrollTrigger: { trigger: line.current, start: 'top 85%', end: 'top 35%', scrub: true } },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section ref={ref} data-light="blue" className="section border-t border-line" aria-labelledby="process-h">
      <div className="shell">
        <p data-reveal className="label">07 · Process</p>
        <h2 id="process-h" data-reveal className="display mt-6 text-[clamp(2.6rem,7vw,6.5rem)]">
          Idea in. App out<span className="text-accent">.</span>
        </h2>
        <div className="relative mt-16">
          <div className="absolute left-0 right-0 top-[7px] hidden h-px bg-line md:block" aria-hidden>
            <div ref={line} className="h-full origin-left bg-accent" />
          </div>
          <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
            {process.map((s, i) => (
              <li key={s.title} data-reveal className="relative">
                <span className="relative z-10 block size-[15px] rounded-full border-2 border-accent bg-bg" aria-hidden />
                <p className="label mt-6">Step 0{i + 1}</p>
                <h3 className="wide mt-2 text-2xl font-bold">{s.title}</h3>
                <p className="mt-3 max-w-[34ch] text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
