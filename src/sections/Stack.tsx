import { useEffect, useRef } from 'react';
import { stack, type Ball } from '../content';
import icons from '../data/icons.json';
import { prefersReducedMotion } from '../lib/device';
import { useNearViewport, useReveal } from '../lib/hooks';

type IconData = { title: string; hex: string; path: string };
const ICONS = icons as Record<string, IconData>;

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function Pit() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const near = useNearViewport(host, '300px');
  const started = useRef(false);
  const teardown = useRef<() => void>(() => {});

  useEffect(() => () => teardown.current(), []);

  useEffect(() => {
    if (!near || started.current) return;
    started.current = true;
    let cancelled = false;
    let cleanup = () => {};
    teardown.current = () => {
      cancelled = true;
      started.current = false;
      cleanup();
    };

    import('matter-js').then((M) => {
      if (cancelled || !canvas.current || !host.current) return;
      const { Engine, Bodies, Composite, Mouse, MouseConstraint, Body } = M;
      const el = canvas.current;
      const box = host.current.getBoundingClientRect();
      const W = box.width;
      const H = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = W * dpr;
      el.height = H * dpr;
      const ctx = el.getContext('2d')!;
      ctx.scale(dpr, dpr);

      const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 } });
      const wall = { isStatic: true, render: { visible: false } };
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + 50, W * 2, 100, wall),
        Bodies.rectangle(-50, H / 2, 100, H * 4, wall),
        Bodies.rectangle(W + 50, H / 2, 100, H * 4, wall),
      ]);

      const k = Math.pow(Math.min(1, W / 1200), 0.6);
      const radius = (b: Ball) => (b.tier === 1 ? 60 : b.tier === 2 ? 46 : 36) * k;
      const reduced = prefersReducedMotion();
      const balls = stack.balls.map((b, i) => {
        const r = radius(b);
        const x = r + ((i * 97) % Math.max(1, W - 2 * r));
        const y = reduced ? H - r - ((i * 53) % (H * 0.5)) : -r - i * 38;
        const body = Bodies.circle(x, y, r, { restitution: 0.55, friction: 0.05, frictionAir: 0.012, density: 0.0018 });
        const icon = b.icon ? ICONS[b.icon] : undefined;
        return { body, r, b, icon, path: icon ? new Path2D(icon.path) : null };
      });
      Composite.add(engine.world, balls.map((x) => x.body));

      // Drag and throw with a mouse. Touch keeps native scrolling; a tap pokes the nearest ball.
      const fine = window.matchMedia('(pointer: fine)').matches;
      if (fine) {
        const mouse = Mouse.create(el);
        mouse.pixelRatio = 1;
        const m = mouse as unknown as { mousewheel: EventListener };
        el.removeEventListener('wheel', m.mousewheel);
        el.removeEventListener('mousewheel', m.mousewheel);
        el.removeEventListener('DOMMouseScroll', m.mousewheel);
        Composite.add(engine.world, MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, damping: 0.1 } }));
      }
      const poke = (e: PointerEvent) => {
        if (fine) return;
        const rect = el.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        for (const x of balls) {
          const dx = x.body.position.x - px;
          const dy = x.body.position.y - py;
          const d = Math.hypot(dx, dy);
          if (d < x.r * 3) Body.applyForce(x.body, x.body.position, { x: (dx / (d || 1)) * 0.04 * x.body.mass, y: -0.06 * x.body.mass });
        }
      };
      el.addEventListener('pointerdown', poke);

      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        for (const x of balls) {
          const { position: p, angle } = x.body;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.arc(0, 0, x.r, 0, Math.PI * 2);
          if (x.b.tier === 3) {
            ctx.fillStyle = '#2ee6c5';
            ctx.fill();
            ctx.fillStyle = '#04110e';
            // Shrink long labels ("Payments") so they always sit inside the ball.
            let size = x.r * 0.46;
            ctx.font = `800 ${size}px "Mona Sans", sans-serif`;
            const fit = (x.r * 1.6) / ctx.measureText(x.b.label).width;
            if (fit < 1) {
              size *= fit;
              ctx.font = `800 ${size}px "Mona Sans", sans-serif`;
            }
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(x.b.label, 0, 1);
          } else {
            ctx.fillStyle = '#131820';
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.stroke();
            if (x.path && x.icon) {
              const s = (x.r * 1.0) / 24;
              ctx.save();
              ctx.scale(s, s);
              ctx.translate(-12, -12);
              ctx.fillStyle = luminance(x.icon.hex) < 0.06 ? '#e8ecf1' : x.icon.hex;
              ctx.fill(x.path);
              ctx.restore();
            }
          }
          ctx.restore();
        }
      };

      let raf = 0;
      let last = performance.now();
      let acc = 0;
      const STEP = 1000 / 60;
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        if (!visible) {
          last = t;
          return;
        }
        // Fixed 60 Hz substeps keep the simulation stable on 120 Hz screens and after hitches.
        acc = Math.min(acc + (t - last), 100);
        last = t;
        while (acc >= STEP) {
          Engine.update(engine, STEP);
          acc -= STEP;
        }
        draw();
      };
      if (reduced) {
        for (let i = 0; i < 240; i++) Engine.update(engine, STEP);
        draw();
      } else raf = requestAnimationFrame(loop);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        el.removeEventListener('pointerdown', poke);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    });

  }, [near]);

  return (
    <div ref={host} data-spot className="relative h-[420px] overflow-hidden rounded-3xl border border-line bg-surface/65 backdrop-blur-md md:h-[540px]">
      <canvas
        ref={canvas}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        role="img"
        aria-label={`Tools I use: ${stack.balls.map((b) => b.label).join(', ')}`}
      />
      <p className="label pointer-events-none absolute left-5 top-4">Grab one and throw it</p>
    </div>
  );
}

export function Stack() {
  const ref = useReveal<HTMLElement>();
  return (
    <section id="stack" data-light="gold" ref={ref} className="section" aria-labelledby="stack-h">
      <div className="shell">
        <p data-reveal className="label">06 · Stack</p>
        <h2 id="stack-h" data-reveal className="display mt-6 text-[clamp(2.6rem,7vw,6.5rem)]">
          {stack.heading.replace('.', '')}
          <span className="text-accent">.</span>
        </h2>
        <div data-reveal className="mt-12">
          <Pit />
        </div>
        <dl className="mt-12 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {stack.groups.map((g) => (
            <div key={g.name} data-reveal className="border-t border-line pt-4">
              <dt className="label">{g.name}</dt>
              <dd className="mt-2 text-ink/80">{g.items}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
