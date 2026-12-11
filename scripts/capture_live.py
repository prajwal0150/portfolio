"""Screenshots the live project apps at 1600x900 into public/work/*.webp."""
import asyncio, io, sys
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright

SHOTS = {
    "offerhub": "https://offer-platform-frontend-beryl.vercel.app/",
    "library": "https://library-managmentsystem245.vercel.app",
}
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "public/work")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 1600, "height": 900}, device_scale_factor=1, color_scheme="dark")
        for name, url in SHOTS.items():
            try:
                await pg.goto(url, wait_until="networkidle", timeout=60000)
            except Exception as e:
                print(name, "load warning:", e)
            await pg.wait_for_timeout(2500)
            png = await pg.screenshot()
            Image.open(io.BytesIO(png)).convert("RGB").save(OUT / f"{name}.webp", quality=82, method=6)
            Image.open(io.BytesIO(png)).save(OUT / f"{name}-check.png")
            print(name, "ok", await pg.title())
        await b.close()

asyncio.run(main())
