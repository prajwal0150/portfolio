import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { gsap, ScrollTrigger } from './motion';
import { prefersReducedMotion } from './device';

/** True while the element is within `margin` of the viewport. Used to pause WebGL off screen. */
export function useNearViewport<T extends Element>(ref: RefObject<T | null>, margin = '200px'): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}

/** Fades and lifts every [data-reveal] inside the section as it scrolls in, with a small stagger. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', root);
      ScrollTrigger.batch(items, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08, overwrite: true },
          ),
      });
      gsap.set(items, { opacity: 0 });
    }, root);
    return () => ctx.revert();
  }, []);
  return ref;
}

export function useClock(timeZone: string) {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone, hour12: false }).format(new Date());
  const [now, setNow] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setNow(fmt()), 15_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return now;
}
