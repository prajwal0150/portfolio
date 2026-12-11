"""Renders the static hero poster (phones, reduced motion, WebGL failure) from the live 3D scene."""
import asyncio, io, sys
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173"
OUT = Path(__file__).resolve().parent.parent / "public/images/hero-poster.webp"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": 1100, "height": 1100}, device_scale_factor=1)
        pg.set_default_timeout(120000)
        await pg.goto(f"{URL}/?tier=high", wait_until="load")
        await pg.wait_for_timeout(4000)
        h = await pg.evaluate("document.getElementById('top').offsetHeight - innerHeight")
        await pg.evaluate(f"window.scrollTo(0, {int(h * 0.62)})")
        await pg.wait_for_timeout(5000)
        await pg.add_style_tag(content="header,[style*=scaleX],[data-hero-fade],#top h1,#top [data-hero-in],.grain,#top .pointer-events-none{visibility:hidden!important} #main>*:not(#top){display:none}")
        await pg.wait_for_timeout(600)
        png = await pg.screenshot()
        Image.open(io.BytesIO(png)).convert("RGB").save(OUT, quality=80, method=6)
        await b.close()
    print("poster ->", OUT, OUT.stat().st_size // 1024, "KB")

asyncio.run(main())
