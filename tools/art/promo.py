"""The cover of the game for the shop window: no menu, everybody in the moon, and what they are looking for all round it. python3 promo.py"""
import io, math
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
from draw import K, W, R, B, G, N, INK, DOCTOR, pica, s, stars
from scenes import P, L, C, at, FONT, slopes, cloud, pine, frame, hut
from stones import STONE
OUT = Path(__file__).parent / '../../promo'; w, h = 1260, 1000; X, Y = 630, 395
o = f'<defs><radialGradient id="gl"><stop offset=".55" stop-color="#ffd84a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient></defs><path d="M0 0H{w}V{h}H0Z" fill="{N}"/>'
# beams, as round the head of a saint
o += ''.join(f'<path d="M{X} {Y}L{X + 900 * math.cos(a - .05):.0f} {Y + 900 * math.sin(a - .05):.0f}L{X + 900 * math.cos(a + .05):.0f} {Y + 900 * math.sin(a + .05):.0f}Z" fill="#24378f"/>' for a in (math.pi * k / 14 for k in range(28)))
o += stars([(90, 90), (330, 70), (960, 60), (1170, 110), (80, 260), (1185, 290), (330, 330), (930, 345), (90, 600), (1180, 590)])
o += '<g transform="translate(-140 130)">' + slopes(['#3350a8', '#223580']) + '</g>'
o += C(X, Y, 284, '#8a5a00', 10) + C(X, Y, 266, G, 8) + ''.join(C(x, y, q, '#e39300', 0) for x, y, q in [(450, 300, 26), (800, 520, 36), (806, 250, 18), (420, 470, 18), (600, 176, 13)])
o += P(f'M-20 1010V730C160 660 330 700 520 680S900 700 1090 690S1200 670 1290 700V1010Z', '#3d2f7a', 9) + at(1090, 716, .74, hut()) + at(160, 716, 1.5, pine('#1f7a35')) + at(222, 730, 1.15, pine('#2f9a4a')) + at(970, 728, 1.2, pine('#1f7a35')) + at(1196, 740, 1.4, pine('#2f9a4a')) + P('M300 1010L350 720L450 690L820 690L910 726L960 1010Z', '#7d62b5', 10)
k = .96; dx, dy = 424, 120
o += f'<g transform="translate({dx} {dy}) scale({k})">{DOCTOR}</g>' + pica(dx + 200 * k, dy + 86 * k, .143 * k)
# the eight, four on a side
names = ['mine', 'bridge', 'fire', 'swamp', 'tower', 'abbey', 'town', 'market']
for i, n in enumerate(names):
    a = math.radians((160 + i * 27) if i < 4 else (380 - (i - 4) * 27)); o += at(X + 442 * math.cos(a), 385 + 322 * math.sin(a), .56, '<circle r="150" fill="url(#gl)"/>' + STONE[n])
o += cloud(110, 930, 1.6) + cloud(1160, 936, 1.6) + cloud(400, 1000, 1.4) + cloud(850, 1004, 1.5)
o += f'<text x="{X}" y="830" text-anchor="middle" font-family="B" font-size="180" fill="{G}" stroke="{K}" stroke-width="34" paint-order="stroke">Pica Grumpica</text><text x="{X}" y="830" text-anchor="middle" font-family="B" font-size="180" fill="#ffc81f">Pica Grumpica</text>'
o += P('M196 884L150 902L176 930L150 962L220 958V884ZM1064 884L1110 902L1084 930L1110 962L1040 958V884Z', '#8f0f08', 7) + P('M206 874Q630 846 1054 874V948Q630 920 206 948Z', R, 8) + L('M222 886Q630 860 1038 886M222 934Q630 908 1038 934', G, 4) + f'<path id="q" d="M206 924Q630 896 1054 924" fill="none"/><text text-anchor="middle" font-family="B" font-size="40" fill="#fff0c8"><textPath href="#q" startOffset="50%">A Doctor, a Magpie and a Good Deal of Weather</textPath></text>'
o += frame(w, h)
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': w, 'height': h})
    g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT})}}</style><body style="margin:0;background:#1d120a"><b style="font-family:B;position:absolute;left:-99px">x</b>{INK}<svg id="x" viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="display:block;filter:url(#ink)" stroke-linejoin="round" stroke-linecap="round">{o}</svg>'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(200)
    im = Image.open(io.BytesIO(g.locator('#x').screenshot())).convert('RGB'); im.save(OUT / 'pica-grumpica-cover.png', optimize=True); im.resize((315, 250), Image.LANCZOS).save('/tmp/t/sing/thumb.png'); b.close()
