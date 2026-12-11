"""Browser QA: console errors, horizontal overflow, failed requests, and screenshots per section.
Usage: python scripts/qa_shots.py http://127.0.0.1:4173 qa"""
import asyncio, sys, json
from pathlib import Path
from playwright.async_api import async_playwright

URL = sys.argv[1]
OUT = Path(sys.argv[2]); (OUT / "shots").mkdir(parents=True, exist_ok=True)
SECTIONS = ["#top", "#about", "#work", "#stack", "#contact"]

async def run(p, name, vp, tier, mobile=False):
    b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    ctx = await b.new_context(viewport=vp, device_scale_factor=1, is_mobile=mobile, has_touch=mobile)
    pg = await ctx.new_page()
    pg.set_default_timeout(120000)
    errors, failed = [], []
    pg.on("console", lambda m: m.type in ("error", "warning") and errors.append(f"{m.type}: {m.text}"[:300]))
    pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"[:300]))
    pg.on("requestfailed", lambda r: failed.append(r.url))
    await pg.goto(f"{URL}/?tier={tier}", wait_until="load")
    await pg.wait_for_timeout(3500)
    await pg.screenshot(path=OUT / "shots" / f"{name}-0-hero.png")
    total = await pg.evaluate("document.documentElement.scrollHeight")
    # Walk the page in viewport steps so scroll-driven scenes and reveals run.
    y, i = 0, 1
    while y < total:
        y += int(vp["height"] * 0.9)
        await pg.mouse.wheel(0, int(vp["height"] * 0.9))
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT / "shots" / f"{name}-{i:02d}.png")
        total = await pg.evaluate("document.documentElement.scrollHeight")
        i += 1
        if i > 40: break
    overflow = await pg.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => {
        const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1) && getComputedStyle(e).position !== 'fixed'
          && !e.closest('.marquee-track') && !e.closest('[aria-hidden=true]') && !e.closest('canvas');
      }).slice(0, 8).map(e => e.tagName + '.' + (e.className?.baseVal ?? e.className).toString().slice(0, 60))""")
    doc_w = await pg.evaluate("[document.documentElement.scrollWidth, innerWidth]")
    await b.close()
    return {"name": name, "errors": errors, "failed": failed, "overflow": overflow, "scrollWidth_vs_viewport": doc_w}

async def main():
    async with async_playwright() as p:
        res = [
            await run(p, "desktop", {"width": 1440, "height": 900}, "high"),
            await run(p, "phone", {"width": 390, "height": 844}, "low", mobile=True),
        ]
    print(json.dumps(res, indent=1))

asyncio.run(main())
