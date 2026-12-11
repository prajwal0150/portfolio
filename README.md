# Prajwal Rai · Portfolio

A cinematic 3D portfolio: React, TypeScript, Vite, Tailwind CSS v4, React Three Fiber, GSAP ScrollTrigger and Lenis.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173
npm run lint
```

Add `?tier=high|medium|low` to the URL to force a render tier while testing.

## Where things live

| Path | What |
|---|---|
| `src/content.ts` | Every word on the site: copy, projects, links, stack, bands |
| `src/sections/` | One component per section, in page order |
| `src/three/HeroScene.tsx` | Circuit-to-web hero: procedural PCB, scroll-lifted panels, bloom |
| `src/three/board.ts` | Trace routing + the trace shader |
| `src/three/ProjectsScene.tsx` | Pinned project showcase frames |
| `src/lib/device.ts` | Render tier detection (high / medium / low) |
| `public/work/` | Project previews (1600×900 WebP) |
| `scripts/` | Asset and QA scripts (screenshots, banners, poster, GitHub snapshot, icons) |
| `legacy/` | The previous static HTML site |

## Performance budgets

- Under 200 KB gzipped of JS on first paint. three.js, R3F and matter.js load lazily.
- **high** (desktop): DPR up to 2, bloom and vignette, 150 traces.
- **medium** (tablet, 4 cores or fewer): DPR 1.5, no post-processing, 80 traces.
- **low** (phones, reduced motion, no WebGL 2): static poster, no pinning.
- Canvases stop rendering when off screen. WebGL errors fall back to the poster.

## Refreshing assets

```bash
python scripts/capture_live.py public/work   # live app screenshots
python scripts/render_banners.py             # OMS / Affiliate banners, og.jpg, icons
npm run preview & python scripts/render_poster.py   # hero poster from the live scene
npm run snapshot                             # GitHub archive fallback
npm run icons                                # ball-pit logos from simple-icons
```

Python scripts need `pip install playwright pillow` and `python -m playwright install chromium`.

## Deploy

Netlify, configured in `netlify.toml`: build `npm run build`, publish `dist`, Node 22. Production deploys from the `Prajwal` branch.
Live: https://jovial-yeot-54c7bd.netlify.app/
