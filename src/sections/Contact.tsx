import { useState } from 'react';
import { contact, links, person } from '../content';
import { useReveal } from '../lib/hooks';
import { scrollToTarget } from '../lib/motion';
import { Icon } from '../components/Icon';

const iconFor = (label: string) => label.toLowerCase() as 'github' | 'linkedin' | 'instagram' | 'facebook';

export function Contact() {
  const ref = useReveal<HTMLElement>();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <section id="contact" data-light="bright" ref={ref} className="section border-t border-line" aria-labelledby="contact-h">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60%] bg-[radial-gradient(50%_60%_at_50%_0%,color-mix(in_oklab,var(--color-accent)_12%,transparent),transparent)]" />
      <div className="shell relative">
        <p data-reveal className="label">08 · Contact</p>
        <h2 id="contact-h" data-reveal className="display mt-6 text-[clamp(4rem,15vw,14rem)]">
          Let's talk<span className="text-accent">.</span>
        </h2>
        <p data-reveal className="mt-8 max-w-[46ch] text-xl text-ink/80">
          {contact.lede}
        </p>

        <div data-reveal className="mt-12">
          <a
            href={`mailto:${person.email}`}
            className="wide link-u break-all text-[clamp(1.4rem,3.6vw,3rem)] font-bold tracking-tight"
          >
            {person.email}
          </a>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${person.email}`} className="btn btn-accent">
              <Icon name="mail" /> Email me
            </a>
            <button onClick={copy} className="btn btn-ghost" aria-live="polite">
              <Icon name="copy" /> {copied ? 'Copied' : 'Copy email'}
            </button>
            <a href={person.cv} download className="btn btn-ghost">
              <Icon name="download" /> Download CV
            </a>
          </div>
        </div>

        <ul data-reveal className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          <li className="bg-bg sm:col-span-2 lg:col-span-1">
            <a href={person.phoneHref} data-spot className="group flex h-full items-center justify-between gap-4 p-6 hover:bg-surface">
              <span>
                <span className="label block">Phone</span>
                <span className="mt-1 block font-semibold">{person.phone}</span>
              </span>
              <Icon name="phone" className="size-5 text-muted group-hover:text-accent" />
            </a>
          </li>
          {links.map((l) => (
            <li key={l.label} className="bg-bg">
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                data-spot
                className="group flex h-full items-center justify-between gap-4 p-6 hover:bg-surface"
              >
                <span>
                  <span className="label block">{l.label}</span>
                  <span className="mt-1 block font-semibold">{l.handle}</span>
                </span>
                <Icon name={iconFor(l.label)} className="size-5 text-muted group-hover:text-accent" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line px-5 pb-10 pt-16 md:px-14">
      <div className="shell">
        <p className="display outline-text select-none text-center text-[clamp(3rem,15.5vw,17rem)] leading-[0.8] transition-colors duration-500 hover:text-accent/10" aria-hidden>
          PRAJWAL
        </p>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 text-sm text-muted sm:flex-row sm:items-center">
          <p>© {year} Prajwal Rai. Built in Itahari with React, three.js and GSAP.</p>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#top');
            }}
            className="link-u"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
