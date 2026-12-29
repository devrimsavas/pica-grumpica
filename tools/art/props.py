"""What has to be seen happening: the wooden table, the bare stall and its bottles, sun and moon, and the people who play the scenes. python3 props.py [name...]"""
import io, math, random, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import draw, east, more, scenes, stones
from draw import K, W, R, B, G, N, INK, PICA, DOCTOR, s, moon, stars, pica
from scenes import P, L, C, at, FONT
from east import E, rot, SKIN, WOOD, frog, crown, FR, GR
from stones import S as _S, STONE, FULL, monk, abbey, word, GRASS, DARKG
OUT = Path(__file__).parent / '../../public/art'
S = {}
# ---------------------------------------------------------------- the table, seen from above, as large as a page
def table():
    r = random.Random(11); o = '<path d="M0 0H710V930H0Z" fill="#a8652c"/>'; y = 0
    for i, h in enumerate((150, 162, 150, 170, 148, 150)):
        o += P(f'M-10 {y}H720V{y + h}H-10Z', ('#b06c30', '#a5622a', '#b87435', '#a8662d', '#b06a2e', '#a35f28')[i], 6)
        for _ in range(7):
            q = y + r.uniform(16, h - 16); x = r.uniform(-60, 420); w = r.uniform(140, 420); o += L(f'M{x:.0f} {q:.0f}q{w / 4:.0f} {r.uniform(-9, 9):.0f} {w / 2:.0f} 0t{w / 2:.0f} {r.uniform(-4, 4):.0f}', '#7f4518', r.choice((3, 4)))
        x = r.uniform(80, 620); o += E(x, y + h / 2, 21, 12, '#8a4c1c', 0) + E(x, y + h / 2, 10, 5, '#6a3610', 0) + L(f'M{x - 40:.0f} {y + h / 2:.0f}q40-34 80 0M{x - 40:.0f} {y + h / 2:.0f}q40 34 80 0', '#7f4518', 3)
        o += ''.join(C(x_, y + h / 2 + 30 * (1 if i % 2 else -1), 6, '#3a1e0a', 0) for x_ in (52, 658)); y += h
    # knives, a glass that stood here, and something green that was spilt
    o += L('M120 846l70 30M128 838l78 32M560 74l40-34M470 866l44-18M300 878l30 22', '#5a2e0c', 4) + L('M121 849l70 30M561 77l40-34', '#d99a5a', 3)
    o += f'<circle cx="596" cy="838" r="42" fill="none" stroke="#7a3f14" stroke-width="7" opacity=".55"/>'
    return o + '<g opacity=".8">' + P('M64 792C84 772 118 784 126 804C150 806 152 834 130 840C112 858 82 850 74 836C48 832 46 802 64 792Z', '#6fae3a', 0) + C(150, 790, 8, '#6fae3a', 0) + C(52, 852, 6, '#6fae3a', 0) + '</g>'
S['table-wood'] = (0, 0, 710, 930), 1065, table()
candle = lambda: E(0, 34, 46, 17, G, 7) + L('M40 26q26-8 22 12q-6 12-24 4', K, 7) + P('M-20 32V-34Q0-44 20-34V32Q0 42-20 32Z', W, 7) + P('M-20-20c-8 12 0 20 0 30M14-34c4 14-4 20 0 34', 'none', 4) + L('M0-40v-12', K, 5)
S['table-candle'] = (-70, -100, 140, 160), 170, candle()
S['table-flame'] = (-24, -46, 48, 56), 60, P('M0-40C16-20 18-6 10 2Q0 10-10 2C-18-6-10-18 0-40Z', '#ff9a1a', 5) + P('M0-20C7-10 7-2 4 1Q0 4-4 1C-7-2-5-10 0-20Z', '#ffe23a', 0)
# ---------------------------------------------------------------- the stall with an empty counter, and the bottles that stand on it
import re
def bare(k):
    t = east.stall(k)
    for x, c in [(140, B), (184, '#2fa86a'), (412, '#5b3f96'), (456, '#ff7a1a')]:
        q = at(x, 306, .34, scenes.phial().replace(R, c).replace('fill="#c0160e"', f'fill="{c}"')).replace(f'translate({x} 306)', f'translate({x} 270)'); assert q in t; t = t.replace(q, '')
    return t
for k in range(3): S[f'stall-bare-{k}'] = FULL, 900, bare(k)
for i, c in enumerate((B, '#2fa86a', '#7a3ac0', '#ff7a1a', '#e8408a', '#21b8b0')): S[f'flask-{i}'] = (-90, -146, 180, 264), 110, scenes.phial().replace(R, c)
# ---------------------------------------------------------------- the sky over the map
ray = ''.join(P(f'M{58 * math.cos(a - .16):.0f} {58 * math.sin(a - .16):.0f}L{(104 if i % 2 else 88) * math.cos(a):.0f} {(104 if i % 2 else 88) * math.sin(a):.0f}L{58 * math.cos(a + .16):.0f} {58 * math.sin(a + .16):.0f}Z', '#ff9a1a' if i % 2 else '#ffd21f', 5) for i, a in enumerate(math.pi * q / 7 for q in range(14)))
S['day'] = (-115, -115, 230, 230), 230, ray + C(0, 0, 60, '#ffd21f', 8) + L('M-32-14q11-12 22 0M10-14q11-12 22 0', K, 6) + C(-36, 10, 9, '#ff9a5a', 0) + C(36, 10, 9, '#ff9a5a', 0) + P('M-5-8C-12 12 14 12 5-8', '#ffb92a', 5) + L('M-24 20Q0 42 24 20', K, 6)
S['dark'] = (-115, -125, 230, 235), 230, P('M22-78C-60-74-84 30-10 66C28 84 66 66 78 38C40 48 4 26 2-14C0-42 8-62 22-78Z', '#ffe27a', 8) + L('M-34-8q10 8 20 0', K, 6) + P('M-10 4C-2 14-10 26-24 22', '#ffd24a', 5) + L('M-26 40q14 6 24-4', K, 6) + C(-36, 22, 7, '#ff9a5a', 0) + P('M-34-46C-30-90 0-112 44-112C70-110 84-92 86-70C70-86 50-88 38-78C28-74 24-72 20-72Z', B, 7) + L('M-38-42L24-76', K, 21) + L('M-38-42L24-76', W, 11) + C(88, -62, 12, R, 6) + L('M-6-80q14-8 28-4M14-104q14 2 26 10', W, 6) + ''.join(P(f'M{x} {y - q}L{x + q * .3:.0f} {y - q * .3:.0f}L{x + q} {y}L{x + q * .3:.0f} {y + q * .3:.0f}L{x} {y + q}L{x - q * .3:.0f} {y + q * .3:.0f}L{x - q} {y}L{x - q * .3:.0f} {y - q * .3:.0f}Z', '#fff', 5) for x, y, q in ((60, 0, 17), (-88, -50, 15), (92, 70, 13), (-84, 78, 11)))
# ---------------------------------------------------------------- the mine: what hops about, and hats in the air
S['run-egg'] = (-110, -110, 220, 246), 260, L('M-30 78L-46 124L-66 120M26 78L46 122L70 112', K, 16) + STONE['mine']
S['run-hat'] = (-34, -56, 68, 66), 70, P('M-28 2L4-50L28 2Q0-12-28 2Z', R, 6)
S['run-dwarf'] = (-52, -90, 104, 136), 160, draw.dwarf(0, 0, 1, 1)
S['snap'] = (-120, -100, 240, 200), 330, P('M' + 'L'.join(f'{(66 if i % 2 else 112) * math.sin(i * math.pi / 11):.0f} {-(54 if i % 2 else 92) * math.cos(i * math.pi / 11):.0f}' for i in range(22)) + 'Z', '#ffd21f', 8) + word(0, 16, 'SNAP!', 46, R, -8)
S['tick'] = (-40, -40, 80, 80), 90, C(0, 0, 32, '#2fa86a', 7) + L('M-15 1L-4 13L16-12', '#fff', 9)
S['cross'] = (-40, -40, 80, 80), 90, C(0, 0, 32, R, 7) + L('M-12-12L12 12M12-12L-12 12', '#fff', 9)
S['footprints'] = (-20, -20, 60, 40), 60, E(-4, 6, 13, 7, '#fff', 4) + E(22, -6, 13, 7, '#fff', 4)
# ---------------------------------------------------------------- the frog king afterwards: the throne looks the other way, and he looks over it
def sung():
    t = east.king(); i = t.index('<path d="M170 350C160'); reeds = t.index('M40 330V200') ; sky = t[:t.index('<path d="M40 330V200')]
    j = t.index('<path d="M-10 330Q300 270'); pond = t[j:i]
    o = sky + ''.join(L(f'M{x} 330L{x + d} {y}', K, 9) + L(f'M{x} 330L{x + d} {y}', GR, 4) + rot(x + d * 1.14, y - 5, -78 if d < 0 else 78, P('M-9 22h18v-48h-18Z', '#8a5220', 5)) for x, d, y in [(110, -74, 300), (66, -60, 312), (150, -86, 316), (500, 70, 300), (544, 54, 312), (460, 84, 316)]) + pond
    o += P('M170 350C160 316 440 316 430 350C430 384 170 384 170 350Z', GR, 8)
    # the back of a throne, with two hands on it, and a face, and a crown that has slipped
    o += at(300, 178, .92, P('M-92-4C-100-70 100-70 92-4C90 34-90 34-92-4Z', FR, 8) + C(-48, -58, 27, FR, 8) + C(48, -58, 27, FR, 8) + C(-48, -60, 19, W, 5) + C(48, -60, 19, W, 5) + C(-46, -60, 6, K, 0) + C(46, -60, 6, K, 0) + f'<g transform="translate(20 -92) rotate(24)">{crown(0, 0, 1.1)}</g>')
    o += P('M186 344V196C186 150 414 150 414 196V344Z', '#8a5220', 9) + P('M208 336V206C208 172 392 172 392 206V336Z', '#a86a2c', 6) + L('M254 180V336M300 176V336M346 180V336', '#6e3812', 6) + P('M300 214L316 238L300 262L284 238Z', G, 6) + ''.join(P(f'M{x - 26} 184q0-26 12-24q6-10 14 0q10-8 14 2q14 0 12 24q-24 12-52-2Z', FR, 6) for x in (232, 370))
    sing = lambda x, y, k, c: at(x, y, k, P('M-120 90C-150 40-118 10-84 16C-70-20 70-20 84 16C118 10 150 40 120 90Z', c, 8) + P('M-92-4C-100-70 100-70 92-4C90 40-90 40-92-4Z', c, 8) + C(-48, -58, 27, c, 8) + C(48, -58, 27, c, 8) + L('M-62-56q14-16 28 0M34-56q14-16 28 0', K, 8) + E(0, 2, 50, 26, '#5a1020', 8) + E(0, 14, 26, 11, '#ff7a8a', 0))
    note = lambda x, y, k, r=0: f'<g transform="translate({x} {y}) rotate({r}) scale({k})">' + L('M8 0V-36L26-42V-8', W, 14) + L('M8 0V-36L26-42V-8', K, 6) + E(1, 1, 10, 8, K, 0) + E(19, -7, 10, 8, K, 0) + '</g>'
    return o + sing(96, 366, .36, '#8fc83c') + sing(504, 372, .4, '#3f9a5a') + sing(190, 406, .3, '#ffb02e') + sing(420, 412, .32, '#8fc83c') + sing(300, 420, .24, '#ff8a5a') + note(150, 330, 1.1, -10) + note(562, 330, 1.2, 12) + note(232, 356, .9, 8) + note(456, 364, 1, -8) + note(60, 316, .9, -14) + note(376, 372, .8, 10)
S['frog-won'] = FULL, 900, sung()
S['run-frog'] = (-150, -110, 300, 230), 150, frog(0, 0, .95, '#8fc83c')
# ---------------------------------------------------------------- the abbey with the door open; and then three men who wonder what that was
def door(after):
    t = abbey(1 if after else 0); a = monk(334, 372, .98); assert a in t; t = t.replace(a, '')
    for q in (monk(208, 356, .86, 4), monk(466, 352, .86, -4, f=-1)): assert q in t; t = t.replace(q, '')
    shut = P('M300 330V262Q334 218 368 262V330Z', '#6e3812', 8) + L('M334 240V330', K, 5) + C(322, 294, 5, G, 3); assert shut in t
    t = t.replace(shut, P('M300 330V262Q334 218 368 262V330Z', '#1d120a', 8) + P('M368 262L396 276V340L368 330Z', '#6e3812', 7))
    if not after: return t + monk(190, 360, .86, 6) + monk(500, 354, .86, -6, f=-1) + monk(250, 384, .98, 5)
    def gape(x, y, k, f=1): return at(x, y, k, monk(0, 0, 1, 0, stick=0).replace(L('M-10-24q10-6 20 0', K, 5), E(0, -21, 8, 10, '#3b0f1e', 5)).replace(L('M-20-51l14 5M21-51l-14 5', K, 5), L('M-20-54q7-7 14-2M6-56q7-5 14 2', K, 5)) + L('M-34 20C-54 30-60 44-58 60', K, 24) + L('M-34 20C-54 30-60 44-58 60', '#8a4a1c', 11) + C(-58, 64, 11, SKIN, 5), f)
    stick = lambda x, y, r: rot(x, y, r, L('M-84 0H84', K, 19) + L('M-84 0H84', WOOD, 8))
    return t + gape(196, 352, .88) + gape(470, 350, .88, -1) + gape(336, 366, 1) + stick(120, 424, -4) + stick(474, 430, 6) + word(196, 268, '?', 50, G, -8) + word(470, 266, '?', 50, G, 8) + word(338, 274, '?', 60, R)
S['abbey-open'] = FULL, 900, door(0); S['abbey-after'] = FULL, 900, door(1)
# ---------------------------------------------------------------- the jar on the top shelf
jar = lambda t='': P('M-40-52C-58-40-56 48-44 62H44C56 48 58-40 40-52Z', '#dff4fb', 8) + t + L('M-34-28C-40 4-38 30-34 44', '#fff', 8)
S['jar-full'] = (-66, -96, 132, 168), 150, jar(at(0, 10, .4, STONE['tower'])) + P('M-34-78H34V-50H-34Z', G, 8)
S['jar-empty'] = (-66, -96, 132, 168), 150, jar(); S['jar-lid'] = (-46, -24, 92, 48), 104, P('M-34-14H34V14H-34Z', G, 8)
# ---------------------------------------------------------------- behind her, on the bridge: hands that lift
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1200, 'height': 1500})
        for n, ((x, y, w, h), pw, t) in S.items():
            if len(sys.argv) > 1 and not any(n.startswith(a) for a in sys.argv[1:]): continue
            g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT})}}</style><body style="margin:0;background:none"><b style="font-family:B;position:absolute;left:-99px">x</b>{INK}<svg id="x" viewBox="{x} {y} {w} {h}" width="{pw}" height="{round(pw * h / w)}" style="display:block;filter:url(#ink)" stroke-linejoin="round" stroke-linecap="round">{t}</svg>'); g.evaluate('document.fonts.ready')
            Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))).save(OUT / f'{n}.webp', quality=86, method=5)
        b.close()
    # the frame of the page, laid over the wood
    page = Image.open(OUT / 'page-l.webp').convert('RGB'); wood = Image.open(OUT / 'table-wood.webp').convert('RGB').resize(page.size); g_, w_ = page.load(), wood.load()
    lum = page.convert('L').load()
    for y in range(page.size[1]):
        for x in range(page.size[0]):
            k = max(0, min(1, (110 - lum[x, y]) / 60))
            if k: a, c = g_[x, y], w_[x, y]; w_[x, y] = tuple(round(a[i] * k + c[i] * (1 - k)) for i in range(3))
    wood.save(OUT / 'page-table.webp', quality=84, method=5); (OUT / 'table-wood.webp').unlink()
