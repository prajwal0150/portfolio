import { useEffect, useRef, useState } from 'react';
import { person } from '../content';
import { scrollToTarget } from '../lib/motion';
import { Icon } from './Icon';

const nav = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Stack', href: '#stack' },
  { label: 'Contact', href: '#contact' },
];

export function Header() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 160);
      setSolid(y > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(href);
  };

  return (
    <>
      <div
        ref={bar}
        className="fixed inset-x-0 top-0 z-50 h-px origin-left bg-accent"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden
      />
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-transform duration-500 ease-[var(--ease-out-expo)] ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[90rem] items-center justify-between px-5 py-4 md:px-14 transition-colors duration-300 ${
            solid && !open ? 'bg-bg/70 backdrop-blur-md' : ''
          }`}
        >
          <a href="#top" onClick={go('#top')} className="display text-xl tracking-tight" aria-label="Prajwal Rai, back to top">
            PR<span className="text-accent">.</span>
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} onClick={go(n.href)} className="link-u text-sm text-muted hover:text-ink">
                {n.label}
              </a>
            ))}
            <a href={person.cv} download className="btn btn-ghost !min-h-10 !py-2 text-sm">
              <Icon name="download" /> Download CV
            </a>
          </nav>
          <button
            className="grid size-11 place-items-center rounded-full border border-line md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <Icon name={open ? 'close' : 'menu'} className="size-5" />
          </button>
        </div>
      </header>
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-30 flex flex-col justify-end bg-bg/95 px-5 pb-12 backdrop-blur-lg transition-opacity duration-300 md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-2">
          {nav.map((n, i) => (
            <a key={n.href} href={n.href} onClick={go(n.href)} className="display text-[13vw] leading-none">
              <span className="label mr-3 align-top">0{i + 1}</span>
              {n.label}
            </a>
          ))}
        </nav>
        <a href={person.cv} download className="btn btn-accent mt-10 self-start">
          <Icon name="download" /> Download CV
        </a>
      </div>
    </>
  );
}
