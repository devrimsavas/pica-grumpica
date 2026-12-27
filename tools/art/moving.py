"""Everything that moves: eyelids, tongues, the ship, the sea, people at the fair: python3 moving.py
Lids and tongues are photographed in the place where they belong and then cut out, so that they fit
to the pixel. Where they go is written to src/live.json, in per cent of the picture."""
import io, json
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import scenes
from east import P, L, C, E, at, K, W, R, B, G, FR, SKIN, INK, FONT, frog
ROOT = Path(__file__).parent / '../..'; OUT = ROOT / 'public/art'
in_ = lambda x, y, k, t: at(x, y, k, t)
lid = lambda x, y, r, c, w: C(x, y, r, c, w) + L(f'M{x - r * .8} {y + r * .25}Q{x} {y + r * .8} {x + r * .8} {y + r * .25}', K, w)

# ---- the big map without what swims on it
sh = scenes.sheet(1420, 930, 9); sea = scenes.waves(20, 40, 1420, 920, 2)
full = scenes.world(1)[1]
for gone in (at(120, 830, .72, scenes.serpent()), at(110, 330, .62, scenes.ship()), sea): assert gone in full; full = full.replace(gone, '')
base = f'<path d="{sh}" fill="#1f74d0"/>'; assert base in full; land = full.replace(base, '')
# the troll stands on his bridge by himself, so that he can lie down, or be gone
_ = scenes.bridge(); _troll = _[_.index(at(0, -58, .9, 'X').split('X')[0]):]; assert _troll in land; land = land.replace(_troll, '')
half = lambda n: ''.join(p + '/>' for i, p in enumerate(sea.split('/>')[:-1]) if i % 2 == n)
clip = lambda t: f'<clipPath id="q"><path d="{sh}"/></clipPath><g clip-path="url(#q)">{t}</g>'
WHOLE = {'map-land': ((0, 0, 1420, 930), 1420, lambda: land), 'map-waves-0': ((0, 0, 1420, 930), 1420, lambda: clip(half(0))), 'map-waves-1': ((0, 0, 1420, 930), 1420, lambda: clip(half(1))),
  'map-troll': ((700, 300, 84, 84), 126, lambda: at(742, 400, .56, _troll)),
  'serpent': ((-150, -180, 420, 220), 420, scenes.serpent), 'ship': ((-80, -145, 170, 180), 200, scenes.ship)}
# ---- the fair: people who walk past the stall, seen from behind
body = lambda c, d: P('M-52 90C-56 24-34 0 0 0S56 24 52 90Z', c, 7) + L('M-30 40V90M30 40V90', d, 5)
FOLK = [body(B, '#4a7fd0') + C(0, -34, 32, '#7a4a1c', 7) + P('M-36-32C-44-84 44-84 36-32Z', '#7a4a1c', 6) + P('M-52-56H52L34-70H-34ZM-32-70C-32-112 32-112 32-70Z', R, 6) + L('M22-92C44-124 60-116 66-134', G, 7),
  body(R, '#ff8a6a') + P('M-40 4C-54-86 54-86 40 4Z', W, 7) + L('M-40-8Q0 14 40-8', K, 5) + C(-16, -44, 5, R, 0) + C(12, -52, 5, R, 0) + C(4, -26, 5, R, 0) + C(-22, -18, 5, R, 0) + C(26, -28, 5, R, 0),
  body('#2fa86a', '#9be8b8') + C(0, -34, 32, '#ff9d2a', 7) + L('M0-62V-8', K, 4) + P('M-36-26C-46-88 46-88 36-26C20-44-20-44-36-26Z', '#ff9d2a', 6) + L('M-30-30C-52-10-44 10-56 26M30-30C52-10 44 10 56 26', '#ff9d2a', 12) + C(-56, 28, 7, B, 4) + C(56, 28, 7, B, 4),
  body('#5b3f96', '#b99af0') + C(0, -34, 32, '#3a2a1a', 7) + P('M-34-40C-30-70-20-130 34-120C20-100 30-70 34-40Z', G, 7) + C(36, -120, 11, W, 5) + L('M-34-42H34', '#8a5a00', 9)]
for i, f in enumerate(FOLK): WHOLE[f'folk-{i}'] = ((-75, -145, 150, 235), 150, lambda f=f: f)
WHOLE['bit-fly'] = ((-26, -22, 52, 40), 52, lambda: E(-9, -9, 12, 7, '#dff4fb', 3, 30) + E(9, -9, 12, 7, '#dff4fb', 3, -30) + E(0, 2, 10, 7, K, 0))

# ---- lids, tongues and mouths: (picture, box, part)
FULL, MAP, SER = ((0, 0, 600, 440), 900), ((0, 0, 1420, 930), 1420), ((-150, -180, 420, 220), 420)
croak = P('M-68-8Q0 2 68-8C64 40-64 40-68-8Z', '#6e1420', 7) + P('M-34 22Q0 2 34 22Q0 32-34 22Z', '#ff5a6e', 0)
tongue = '#ff4a62'
BITS = {
  'map-land': (MAP, {'frog-blink': in_(960, 420, .8, lid(-22, -24, 9, '#6fc03c', 4) + lid(2, -26, 9, '#6fc03c', 4)), 'troll-blink': in_(742, 400, .56, at(0, -58, .9, lid(-8, -54, 6, '#6fa356', 3) + lid(8, -54, 6, '#6fa356', 3))),
    'troll-tongue': in_(742, 400, .56, at(0, -58, .9, P('M-8-37C-12-8 12-8 8-37Z', tongue, 5)))}),
  'serpent': (SER, {'blink': lid(-34, -122, 8, '#2fa86a', 4), 'tongue': L('M-84-109C-100-106-112-98-120-88M-120-88l-16-2M-120-88l-2 15', K, 14) + L('M-84-109C-100-106-112-98-120-88M-120-88l-16-2M-120-88l-2 15', tongue, 7)}),
  'bridge': (FULL, {'blink': in_(300, 176, .88, lid(-28, -92, 15, '#6fa356', 6) + lid(28, -92, 15, '#6fa356', 6)), 'tongue': in_(300, 176, .88, P('M-20-27C-34 40 26 44 18-28Q0-32-20-27Z', tongue, 7) + L('M-2-20Q-6 0-3 14', '#a81a34', 5))}),
  'bridge-mother': (FULL, {'blink': in_(300, 192, .84, lid(-28, -92, 15, '#8f6fc0', 6) + lid(28, -92, 15, '#8f6fc0', 6))}),
  'frog': (FULL, {'blink': in_(300, 236, .98, lid(-48, -60, 17, FR, 5) + lid(48, -60, 17, FR, 5)), 'croak': in_(300, 236, .98, croak),
    'tongue': in_(300, 236, .98, croak) + L('M300 246C340 262 400 190 462 128', K, 24) + L('M300 246C340 262 400 190 462 128', tongue, 13) + C(464, 126, 13, tongue, 6) + E(474, 112, 9, 7, K, 0) + E(466, 102, 10, 6, '#dff4fb', 3, 30) + E(484, 104, 10, 6, '#dff4fb', 3, -30),
    'left': in_(96, 366, .36, croak), 'right': in_(504, 372, .4, croak)}),
  'mountain': (FULL, {'blink': lid(236, 212, 30, '#a03a5a', 7) + lid(364, 212, 30, '#a03a5a', 7)}),
}
if __name__ == '__main__':
    live = {}
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1500, 'height': 1100})
        def shoot(box, pw, t):
            x, y, w, h = box
            g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT})}}</style><body style="margin:0;background:none"><b style="font-family:B;position:absolute;left:-99px">x</b>{INK}<svg id="x" viewBox="{x} {y} {w} {h}" width="{pw}" height="{round(pw * h / w)}" style="display:block;filter:url(#ink)" stroke-linejoin="round" stroke-linecap="round">{t}</svg>'); g.evaluate('document.fonts.ready')
            return Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True)))
        for n, (box, pw, f) in WHOLE.items(): shoot(box, pw, f()).save(OUT / f'{n}.webp', quality=86, method=5)
        for pic, ((box, pw), bits) in BITS.items():
            for n, t in bits.items():
                # an invisible sheet under it keeps the ink filter in the same place
                im = shoot(box, pw, f'<path d="M{box[0]} {box[1]}h{box[2]}v{box[3]}h-{box[2]}Z" fill="#000" fill-opacity=".004"/>' + t); a = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
                a = (max(0, a[0] - 1), max(0, a[1] - 1), min(im.width, a[2] + 1), min(im.height, a[3] + 1))
                im.crop(a).save(OUT / f'bit-{pic}-{n}.webp', quality=90, method=5); live.setdefault(pic, {})[n] = [round(v, 3) for v in (a[0] / im.width * 100, a[1] / im.height * 100, (a[2] - a[0]) / im.width * 100, (a[3] - a[1]) / im.height * 100)]
        b.close()
    (ROOT / 'src/live.json').write_text(json.dumps(live, indent=1).replace('\n   ', ' ').replace('\n  ]', ']') + '\n')
