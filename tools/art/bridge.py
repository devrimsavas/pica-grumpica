"""The bridge in pieces, so that everybody on it can move: python3 bridge.py
Every piece is taken from the finished pictures, so that put together they are the same pictures."""
import io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import draw
from draw import K, W, G, INK, DOCTOR, s
from scenes import P, L, C, at
from east import E
OUT = Path(__file__).parent / '../../public/art'
def lids(t, skin):
    for x in (-28, 28): t = t.replace(f'<circle cx="{x}" cy="-92" r="15" fill="{W}" {s(6)}/>', C(x, -92, 15, skin, 6) + L(f'M{x - 12} -88Q{x} -80 {x + 12} -88', K, 6))
    for x in (-26, 26): t = t.replace(f'<circle cx="{x}" cy="-88" r="6" fill="{K}"/>', '')
    return t
def parts(over, who):
    """The picture without the person on it, cut in two where the stone begins."""
    t = draw.bridge(over); assert who in t; t = t.replace(who, ''); i = t.index('<path d="M-20 330C120'); return t[:i], t[i:]
night, span = parts(0, draw.troll(300, 176, .88)); dusk, _ = parts(2, draw.mum(300, 192, .84)); FULL = (0, 0, 600, 440)
S = {'set-night': (FULL, 900, night), 'set-dusk': (FULL, 900, dusk), 'set-span': ((0, 0, 600, 470), 900, span),
  'who-troll': ((-158, -204, 316, 336), 560, draw.troll(0, 0, 1)), 'who-troll-shut': ((-158, -204, 316, 336), 560, lids(draw.troll(0, 0, 1), '#6fa356')),
  'who-mother': ((-168, -218, 350, 392), 560, draw.mum(0, 0, 1)), 'who-mother-shut': ((-168, -218, 350, 392), 560, lids(draw.mum(0, 0, 1), '#8f6fc0')), 'who-doctor': ((-20, -8, 416, 704), 320, DOCTOR),
  'who-wings': ((-150, -90, 300, 150), 420, ''.join(at(0, 0, 1, P('M10 20C40-60 90-86 140-70C136-50 128-40 120-36C126-26 122-16 110-12C112-2 104 8 92 8C70 26 40 34 10 40Z', '#ffd21f', 7) + L('M44 10L104-44M50 20L98-14', K, 5), f) for f in (1, -1))),
  'who-boulder': ((-90, -100, 180, 116), 300, P('M-78 0L-84-44L-46-88L20-92L74-56L80-8L40 8H-50Z', '#8f97b3', 8) + L('M-46-88L-30-48L-84-44M-30-48L34-40L74-56M34-40L40 8', '#5a6180', 5)),
  'who-hole': ((-90, -24, 180, 48), 420, E(0, 0, 82, 17, '#2a1608', 7) + L('M-92 2l-14-12M92 2l14-12M-40 18l-10 14M44 18l10 14', K, 6))}
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1100, 'height': 1000})
        for n, ((x, y, w, h), pw, t) in S.items():
            g.set_content(f'<body style="margin:0;background:none">{INK}<svg id="x" viewBox="{x} {y} {w} {h}" width="{pw}" height="{round(pw * h / w)}" style="display:block;filter:url(#ink)" stroke-linejoin="round" stroke-linecap="round">{t}</svg>')
            Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))).save(OUT / f'{n}.webp', quality=88, method=5)
        b.close()
