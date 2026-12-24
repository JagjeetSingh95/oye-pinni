"""Makes the link preview (public/og.jpg) and the icons. Run: python3 tools/make_share_images.py
Needs: pip install playwright pillow && playwright install chromium"""
import io, pathlib, re
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUB = ROOT / 'public'
FONT = next((ROOT / 'node_modules/@fontsource-variable/outfit/files').glob('outfit-latin-wght-normal.woff2'))
logo = (PUB / 'logo.svg').read_text()
parts = ['M' + s for s in re.search(r' d="([^"]+)"', logo)[1].split('M') if s]
P = re.sub(r' d="[^"]+"', f' d="{parts[0]}{parts[5]}"', logo)  # the letter P and its hole
P = re.sub(r'viewBox="[^"]+" width="\d+" height="\d+"', 'viewBox="-23 60 150 150" width="100%" height="100%"', P)

OG = f'''<style>@font-face{{font-family:O;src:url({FONT.as_uri()});font-weight:100 900}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#a50f42;font-family:O;color:#fff;position:relative;overflow:hidden}}
.t{{position:absolute;right:-20px;top:0;height:594px}}.l{{position:absolute;left:64px;top:64px;width:450px}}
h1{{position:absolute;left:64px;top:388px;font-size:47px;font-weight:600;letter-spacing:-.02em}}
p{{position:absolute;left:64px;top:458px;font-size:29px;color:#ffd37a}}
.b{{position:absolute;left:0;right:0;bottom:0;height:36px;background:url({(PUB / "art/border.svg").as_uri()}) 0 0/72px 36px}}</style>
<img class=t src="{(PUB / "thali.webp").as_uri()}"><img class=l src="{(PUB / "logo.svg").as_uri()}">
<h1>Homemade Punjabi pinnis</h1><p>Pure desi ghee. No white sugar.</p><div class=b></div>'''


def icon(inner):
    return f'<style>*{{margin:0}}body{{width:512px;height:512px;background:#a50f42;display:grid;place-items:center;overflow:hidden}}</style>{inner}'


with sync_playwright() as p:
    page = p.chromium.launch().new_page()

    def shot(html, w, h):
        tmp = ROOT / '.tmp.html'
        tmp.write_text('<!DOCTYPE html><meta charset=utf-8>' + html)
        page.set_viewport_size({'width': w, 'height': h})
        page.goto(tmp.as_uri())
        page.wait_for_timeout(400)
        tmp.unlink()
        return Image.open(io.BytesIO(page.screenshot())).convert('RGB')

    shot(OG, 1200, 630).save(PUB / 'og.jpg', quality=86, optimize=True, progressive=False)
    full = shot(icon(f'<img src="{(PUB / "logo.svg").as_uri()}" width=400>'), 512, 512)
    full.save(PUB / 'icon-512.png')
    full.resize((180, 180), Image.LANCZOS).save(PUB / 'apple-touch-icon.png')
    small = shot(icon(f'<div style="width:512px;height:512px">{P}</div>'), 512, 512)
    small.resize((192, 192), Image.LANCZOS).save(PUB / 'icon-192.png')
    small.resize((48, 48), Image.LANCZOS).save(PUB / 'favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)])
