"""Renders designed banners (OMS, Affiliate), og.jpg, favicon and touch icon with Playwright."""
import asyncio, io
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
FONTS = (ROOT / "public/fonts").as_uri()
BASE = f"""
<style>
@font-face{{font-family:Mona;src:url({FONTS}/mona-sans-latin.woff2);font-weight:200 900;font-stretch:75% 125%}}
@font-face{{font-family:Mono;src:url({FONTS}/jetbrains-mono-latin.woff2);font-weight:100 800}}
*{{box-sizing:border-box;margin:0}}
body{{width:1600px;height:900px;background:#07080b;color:#e8ecf1;font-family:Mona;overflow:hidden;position:relative}}
.grid{{position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:40px 40px}}
.glow{{position:absolute;border-radius:50%;filter:blur(120px)}}
.lbl{{font-family:Mono;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:#9aa3b2}}
.card{{background:#0d1015e6;border:1px solid #ffffff17;border-radius:22px}}
h1{{font-weight:860;font-stretch:125%;letter-spacing:-.035em;line-height:.9}}
.chip{{font-family:Mono;font-size:18px;padding:8px 14px;border-radius:999px;border:1px solid #1e242e;color:#9aa3b2}}
</style>"""

OMS = BASE + """
<div class=grid></div><div class=glow style="width:700px;height:500px;background:#2ee6c540;left:820px;top:200px"></div>
<div style="position:absolute;left:90px;top:110px;width:620px">
 <p class=lbl>Organization Management Platform</p>
 <h1 style="font-size:150px;margin-top:30px">OMS<span style="color:#2ee6c5">.</span></h1>
 <p style="font-size:34px;margin-top:30px;color:#c9d1dc;line-height:1.3">Organization → district → unit → community → committee.</p>
 <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:40px">
  <span class=chip>8 roles</span><span class=chip>67 permissions</span><span class=chip>JWT refresh rotation</span><span class=chip>audit log</span><span class=chip>PDF · XLSX · CSV</span></div>
</div>
<div class=card style="position:absolute;left:800px;top:120px;width:720px;height:660px;padding:34px">
 <div style="display:flex;justify-content:space-between;align-items:center"><span class=lbl style="color:#2ee6c5">Admin console</span><span class=lbl>Sample data</span></div>
 <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:28px">
  <div class=card style="padding:20px"><p class=lbl style="font-size:15px">Members</p><p style="font-size:46px;font-weight:800;margin-top:8px">1,284</p></div>
  <div class=card style="padding:20px"><p class=lbl style="font-size:15px">Units</p><p style="font-size:46px;font-weight:800;margin-top:8px">36</p></div>
  <div class=card style="padding:20px"><p class=lbl style="font-size:15px">Attendance</p><p style="font-size:46px;font-weight:800;margin-top:8px;color:#2ee6c5">92%</p></div>
 </div>
 <div style="display:flex;align-items:flex-end;gap:14px;height:190px;margin-top:34px;border-bottom:1px solid #1e242e;padding:0 6px">
  """ + "".join(f'<div style="flex:1;height:{h}%;border-radius:8px 8px 0 0;background:{"#2ee6c5" if i==9 else "#2ee6c540"}"></div>' for i,h in enumerate([40,55,48,62,58,70,66,78,74,92,84])) + """
 </div>
 <div style="margin-top:28px;display:grid;gap:10px;font-family:Mono;font-size:19px">
  <div style="display:flex;justify-content:space-between;color:#9aa3b2"><span><span style="color:#ffd36e">PUBLISHED</span> · Annual programme notice</span><span>2m ago</span></div>
  <div style="display:flex;justify-content:space-between;color:#9aa3b2"><span><span style="color:#8b9cff">PENDING_REVIEW</span> · Unit 14 event report</span><span>18m ago</span></div>
  <div style="display:flex;justify-content:space-between;color:#9aa3b2"><span><span style="color:#2ee6c5">AUDIT</span> · role.updated by super-admin</span><span>1h ago</span></div>
 </div>
</div>"""

AFF = BASE + """
<div class=grid></div><div class=glow style="width:700px;height:500px;background:#60bb4640;left:860px;top:220px"></div>
<div class=glow style="width:500px;height:400px;background:#8b9cff30;left:60px;top:500px"></div>
<div style="position:absolute;left:90px;top:110px;width:640px">
 <p class=lbl>Affiliate Marketing Nepal</p>
 <h1 style="font-size:118px;margin-top:30px">Sell.<br>Promote.<br><span style="color:#2ee6c5">Get paid.</span></h1>
 <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:44px">
  <span class=chip>eSewa payouts</span><span class=chip>short links</span><span class=chip>subscriptions</span><span class=chip>email campaigns</span></div>
</div>
<div class=card style="position:absolute;left:820px;top:130px;width:690px;height:640px;padding:34px">
 <div style="display:flex;justify-content:space-between"><span class=lbl style="color:#2ee6c5">Promoter dashboard</span><span class=lbl>Sample data</span></div>
 <p style="font-size:84px;font-weight:860;font-stretch:125%;margin-top:26px">रु 48,250</p>
 <p class=lbl style="font-size:17px;margin-top:6px">commission earned · 312 conversions</p>
 <div class=card style="margin-top:34px;padding:22px;display:flex;justify-content:space-between;align-items:center">
   <div><p class=lbl style="font-size:15px">Your link</p><p style="font-family:Mono;font-size:26px;margin-top:6px">amn.np/<span style="color:#2ee6c5">k7Qx2</span></p></div>
   <span style="background:#2ee6c5;color:#04110e;font-weight:700;padding:12px 22px;border-radius:999px;font-size:20px">Copy</span></div>
 <div style="margin-top:26px;display:grid;gap:14px;font-family:Mono;font-size:20px;color:#9aa3b2">
  <div style="display:flex;justify-content:space-between"><span>Payout via <b style="color:#60bb46">eSewa</b></span><span style="color:#2ee6c5">रु 12,000 · sent</span></div>
  <div style="display:flex;justify-content:space-between"><span>Clicks today</span><span style="color:#e8ecf1">1,906</span></div>
  <div style="display:flex;justify-content:space-between"><span>Top product</span><span style="color:#e8ecf1">Pashmina shawl</span></div>
 </div>
</div>"""

OG = BASE + """
<div class=grid></div><div class=glow style="width:800px;height:500px;background:#2ee6c540;left:700px;top:100px"></div>
<div style="position:absolute;left:90px;bottom:110px">
 <p class=lbl>Itahari, Nepal · Portfolio</p>
 <h1 style="font-size:200px;margin-top:26px">Prajwal<br>Rai<span style="color:#2ee6c5">.</span></h1>
 <p style="font-size:42px;margin-top:28px;font-weight:600;font-stretch:125%">Full-Stack MERN &amp; IoT Engineer</p>
</div>"""

ICON = """<style>body{margin:0;width:512px;height:512px;background:#07080b;display:grid;place-items:center;font-family:Mona}
@font-face{font-family:Mona;src:url(FONTS/mona-sans-latin.woff2);font-weight:200 900;font-stretch:75% 125%}
b{font-size:250px;font-weight:880;font-stretch:125%;letter-spacing:-.04em;color:#e8ecf1}i{color:#2ee6c5;font-style:normal}</style><b>PR<i>.</i></b>""".replace("FONTS", FONTS)

async def shot(page, html, w, h):
    await page.set_viewport_size({"width": w, "height": h})
    tmp = ROOT / "scripts" / "_render.html"
    tmp.write_text(html, encoding="utf8")
    await page.goto(tmp.as_uri())
    await page.evaluate("document.fonts.ready")
    await page.wait_for_timeout(300)
    return Image.open(io.BytesIO(await page.screenshot())).convert("RGB")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        (await shot(pg, OMS, 1600, 900)).save(ROOT / "public/work/oms.webp", quality=84, method=6)
        (await shot(pg, AFF, 1600, 900)).save(ROOT / "public/work/affiliate.webp", quality=84, method=6)
        og = await shot(pg, OG, 1600, 900)
        og.resize((1200, 675), Image.LANCZOS).crop((0, 0, 1200, 630)).save(ROOT / "public/og.jpg", quality=86)
        icon = await shot(pg, ICON, 512, 512)
        icon.resize((180, 180), Image.LANCZOS).save(ROOT / "public/apple-touch-icon.png")
        await b.close()
    (ROOT / "scripts" / "_render.html").unlink(missing_ok=True)
    print("banners ok")

asyncio.run(main())
