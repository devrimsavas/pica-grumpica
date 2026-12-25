"""The title, the lonely road, the two maps and the little figures of the words: python3 scenes.py ../../public/art [name...]"""
import base64, io, math, random, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
from draw import K, W, R, B, G, N, BR, INK, PICA, DOCTOR, T as THING, fly, s, pica, stars, HERE
FONT = base64.b64encode((HERE / '../../node_modules/@fontsource/unifrakturmaguntia/files/unifrakturmaguntia-latin-400-normal.woff2').read_bytes()).decode()
P = lambda d, f='none', w=6, x='': f'<path d="{d}" fill="{f}" {s(w)} {x}/>'
L = lambda d, c, w, x='': f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" {x}/>'
C = lambda x, y, r, f, w=5: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {s(w)}/>'
T = lambda x, y, t, z=34, c=K, h='#ffe9b0', a='middle', r=0: f'<text x="{x}" y="{y}" text-anchor="{a}" font-family="B" font-size="{z}" fill="{c}" stroke="{h}" stroke-width="{z / 5:.0f}" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'
at = lambda x, y, k, t, f=1: f'<g transform="translate({x} {y}) scale({k * f} {k})">{t}</g>'

# ---------------------------------------------------------------- pieces of country, each standing on 0,0
def peak(w, h, c, d, snow=1, seed=0):
    r = random.Random(seed); a = w * .06 * r.uniform(-1, 1); o = P(f'M{-w/2} 0L{-w*.27} {-h*.45}L{-w*.2} {-h*.42}L{a} {-h}L{w*.2} {-h*.5}L{w*.27} {-h*.53}L{w/2} 0Z', c, 6)
    o += f'<path d="M{a} {-h}L{w*.2} {-h*.5}L{w*.27} {-h*.53}L{w/2} 0H{w*.08}L{w*.13} {-h*.3}L{a+w*.02} {-h*.55}Z" fill="{d}"/>'
    if snow: o += f'<path d="M{a} {-h}L{a-w*.13} {-h*.69}L{a-w*.06} {-h*.74}L{a-w*.01} {-h*.6}L{a+w*.05} {-h*.75}L{a+w*.1} {-h*.66}L{a+w*.115} {-h*.72}Z" fill="#fff" {s(4)}/>'
    o += ''.join(f'<path d="M{w*q} {-h*u}l{w*.05} {h*.17}" {s(3)}/>' for q, u in [(-.2, .3), (-.1, .42), (-.3, .2), (.2, .3), (.29, .32)])
    return o + P(f'M{-w/2} 0L{-w*.27} {-h*.45}L{-w*.2} {-h*.42}L{a} {-h}L{w*.2} {-h*.5}L{w*.27} {-h*.53}L{w/2} 0')
pine = lambda c='#1f7a35': P('M0 0V-12', w=8) + P('M-22-10L-8-32H-15L0-62L15-32H8L22-10Z', c, 4) + L('M4-50L12-34M4-28L14-14', '#0f4f22', 4)
oak = lambda c='#3fa044': P('M0 2V-20', w=9) + P('M-24-18C-40-30-26-50-14-46C-10-66 18-66 18-46C34-48 38-24 22-18Z', c, 4) + L('M-10-34q8-8 16 0', K, 3)
def hut(smoke=1):
    return P('M-110 0C-90-50-40-74 0-76S100-50 118 0Z', '#8b8fa8') + L('M-60-28l18-14M40-34l18 12M70-16l16 6', K, 4) + P('M-46-66V-126H46V-66Z', '#b0672a') + L('M-46-106H46M-46-86H46', K, 3) + P('M-64-122L0-184L64-122Z', R) + L('M-34-136l12-12M-6-150l12 12M14-136l14 10', '#6e0b07', 5) + P('M26-158V-196H44V-142', '#8b8fa8', 5) + (L('M36-206c-14-14 12-20 0-36s12-20 2-34', '#fff', 7) if smoke else '') + P('M-14-66V-104Q0-118 14-104V-66Z', '#4a260c', 5) + P('M-38-94h16v16h-16Z', '#ffd21f', 4)
def abbey():
    o = P('M-128 0Q-20-30 150 0Z', '#58b04a') + P('M-100-8V-84H40V-8Z', '#f0dba6') + P('M-114-80L-84-124H26L52-80Z', B) + L('M-70-116l-14 28M-40-118l-10 32M-8-118l-4 32M20-112l8 26', '#0f2563', 4)
    o += ''.join(P(f'M{x}-26V-54Q{x + 11}-70 {x + 22}-54V-26Z', N, 4) + L(f'M{x + 11}-60V-26', G, 3) for x in (-88, -54, -20))
    o += P('M36-4V-160H96V-4Z', '#f0dba6') + P('M22-156L66-236L110-156Z', B) + L('M66-236V-272M52-258H80', K, 7) + P('M50-108V-134Q66-154 82-134V-108Z', N, 5) + P('M58-112C64-120 62-134 66-136S68-120 74-112Z', G, 4) + C(66, -84, 11, R, 4) + P('M54-4V-42Q66-58 78-42V-4Z', '#4a260c', 5)
    return o + at(-122, 0, .8, pine()) + at(126, 2, .9, pine())
def quarry():
    o = P('M-140 0L-124-66L-92-78L-70-140L-22-160L10-138L54-150L92-92L122-74L142 0Z', '#9a97a8') + '<path d="M54-150L92-92L122-74L142 0H70L64-60L30-100Z" fill="#6d6a80"/>' + P('M-140 0L-124-66L-92-78L-70-140L-22-160L10-138L54-150L92-92L122-74L142 0')
    o += P('M-46 0V-68Q0-108 46-68V0Z', '#1d120a') + ''.join(L(d, K, 18) + L(d, '#b0672a', 9) for d in ['M-44 0V-70', 'M44 0V-70', 'M-54-74H54']) + C(0, -46, 15, '#ffd21f', 0) + C(0, -46, 7, '#fff', 0) + L('M0-74V-60', K, 4)
    o += L('M-20 10L-8-20M22 10L10-20M-18 4H20M-13-8H14', '#d9a05a', 4) + P('M56-16H104L98 4H62Z', '#8a3b1a', 5) + P('M60-18Q80-46 100-18Z', '#ffd21f', 4) + C(70, 8, 7, K, 0) + C(92, 8, 7, K, 0)
    return o + L('M-108 0L-78-50', '#b0672a', 7) + L('M-104-46Q-78-66-58-34', K, 9) + L('M-90-108l14 12M20-122l12 16M-30-134l10 14', K, 4)
def bridge():
    o = P('M-120 22Q-116-14-70-26Q0-66 70-26Q116-14 120 22H84Q76-4 44-6Q36-22 0-22T-44-6Q-76-4-84 22Z', '#e9c98a') + L('M-58-16l12 12M-24-36l6 14M22-36l-6 14M58-16l-12 12M-98 4h14M88 4h14', K, 4) + L('M-118 4Q-108-24-70-38Q0-78 70-38Q108-24 118 4', K, 14) + L('M-118 4Q-108-24-70-38Q0-78 70-38Q108-24 118 4', '#f8e3b4', 6)
    return o + at(0, -58, .9, P('M-26 0C-34-30-24-46 0-46S34-30 26 0Z', '#5f8f4a', 5) + P('M-20-36C-24-66-14-76 0-76S24-66 20-36C16-24-16-24-20-36Z', '#6fa356', 5) + P('M-14-72l-6-18 14 14M14-72l6-18-14 14', W, 4) + C(-8, -54, 5, W, 3) + C(8, -54, 5, W, 3) + L('M-9-36Q0-42 9-36', K, 4))
def town():
    o = P('M-120 0V-60H-104V-76H-88V-60H-72V-76H-56V-60H-40V-76H-24V-60H-8V-76H8V-60H24V-76H40V-60H56V-76H72V-60H88V-76H104V-60H120V0Z', '#c9b9a0') + P('M-22 0V-34Q0-58 22-34V0Z', '#4a260c')
    h = ''.join(P(f'M{x-15}-66V{-y+26}H{x+15}V-66Z', '#f0dba6', 4) + P(f'M{x-22}{-y+28}L{x}{-y}L{x+22}{-y+28}Z', c, 4) for x, y, c in [(-78, 124, R), (-34, 146, B), (14, 128, R), (62, 150, '#d98a00')])
    f = ''.join(L(f'M{x}-70V{-y}', '#8a5220', 5) + P(f'M{x-7}{-y}q-4-16 7-26q11 10 7 26Z', '#ff7a1a', 3) for x, y in [(-100, 116), (-8, 124), (92, 118)]) + ''.join(L(f'M{x}-70V-114M{x-9}-134v14q9 12 18 0v-14M{x}-114v-20', K, 5) for x in (-56, 38))
    return h + f + o + L('M-96-34h16M-60-22h16M44-34h16M76-20h16', K, 4)
def swamp():
    o = P('M-140 0C-150-34-70-52-20-44S130-50 142-12S70 34 0 26S-132 30-140 0Z', '#1f8f86') + L('M-104-10q14-8 28 0M-20 10q14-8 28 0M60-16q14-8 28 0', '#9be8d8', 5)
    o += ''.join(L(f'M{x} {y}V{y-46}M{x+12} {y}V{y-36}', K, 4) + P(f'M{x-5}{y-46}h10v-24h-10Z', '#8a5220', 3) for x, y in [(-84, 6), (28, -10), (92, 10)]) + P('M-44 14C-46-14-30-26-14-22C0-34 20-22 18 10Z', '#6fc03c', 5) + C(-22, -24, 9, W, 4) + C(2, -26, 9, W, 4) + C(-20, -24, 3, K, 0) + C(4, -26, 3, K, 0) + L('M-30 0Q-12 10 8-2', K, 4)
    return o + P('M-20-34L-28-54L-12-46L-6-58L2-46L16-54L8-36Z', G, 4) + L('M-120-20C-126-70-110-90-124-130M-120-64l-20-18M-118-88l22-20', K, 9)
def market():
    st = lambda x, a, b: P(f'M{x-34} 0V-40H{x+34}V0Z', '#b0672a', 5) + P(f'M{x-42}-40L{x-30}-84H{x+30}L{x+42}-40Z', a, 5) + f'<path d="M{x-22}-42L{x-16}-82H{x-2}V-42ZM{x+16}-42L{x+12}-82H{x+26}L{x+34}-42Z" fill="{b}"/>' + P(f'M{x-42}-40q10 14 21 0q10 14 21 0q10 14 21 0q10 14 21 0', a, 4) + ''.join(C(x + q, -10, 7, c, 3) for q, c in [(-18, R), (0, G), (18, '#6fc03c')])
    return P('M-140 6Q0-26 140 6Z', '#e8b04a') + L('M0-60V-170', K, 7) + P('M0-168L66-150L0-130Z', R, 5) + st(-78, R, W) + st(78, B, W) + st(0, '#d98a00', W)
def tower():
    n = ''.join(f'<g transform="translate({x} {y}) rotate({r})">{P("M-15-9H15V9H-15Z", W, 3)}{L("M-9-2H9M-9 3H4", K, 2)}</g>' for x, y, r in [(-70, -150, -20), (74, -178, 18), (62, -96, -12), (-66, -76, 14), (-52, -220, 10)])
    return P('M-80 0Q0-34 84 0Z', '#7a5aa8') + P('M-34-8L-26-190H26L34-8Z', '#a98ad8') + P('M-46-184H46V-206H-46Z', '#7a5aa8') + P('M-44-204L4-300L44-204Z', '#3b2a66') + L('M4-300q16-14 28-2', K, 6) + P('M-12-140V-164Q0-178 12-164V-140Z', G, 4) + P('M-10-70V-94Q0-108 10-94V-70Z', G, 4) + P('M-12-8V-36Q0-50 12-36V-8Z', '#1d120a', 4) + n
def volcano():
    return P('M-130 0L-46-128Q0-112 46-128L130 0Z', '#7a3b2a') + '<path d="M46-128L130 0H40L20-116Z" fill="#54241a"/>' + P('M-46-128Q0-160 46-128Q30-108 24-60Q14-40 6-70Q0-100-8-84Q-16-20-28-60Q-26-108-46-128Z', '#ff7a1a', 5) + L('M-10-150c-30-20-10-50 6-44c0-30 44-26 38 0c24 0 22 34 0 36', K, 6) + L('M-20-128Q0-138 20-126', '#ffd21f', 7) + P('M-130 0L-46-128M46-128L130 0')
def cloud(x, y, k, face=0):
    o = P('M-84 28C-118 26-116-14-84-14C-86-52-36-64-20-38C-8-74 52-66 48-28C84-40 112-2 88 16C84 34 40 34 30 26C10 40-30 38-40 26C-54 36-74 36-84 28Z', '#fff', 6) + L('M-70-2c10-16 34-10 28 6c-4 8-14 4-12-2M0-28c14-14 36-2 28 14c-6 8-16 2-12-6M44 2c10-10 28-4 22 8M-34 14q12 8 26 0', '#4a7fd0', 5)
    if face: o += P('M-54 4C-56-36 20-40 26-6C40-8 48 2 40 10C46 22 20 32-6 30C-40 32-54 24-54 4Z', '#ffd9b0', 5) + C(-20, -8, 4, K, 0) + C(6, -10, 4, K, 0) + L('M-30-18q8-8 18-2M0-22q8-6 16 0', K, 4) + C(-24, 10, 8, '#ff8a7a', 0) + C(34, 6, 5, K, 0) + L('M58 0C90-14 110 4 140-8M58 12C96 10 110 26 150 16M56 24C80 34 100 40 126 38', '#4a7fd0', 6)
    return f'<g transform="translate({x} {y}) scale({k})">{o}</g>'
def rose(x, y, k):
    o = C(0, 0, 70, '#ffe9b0', 6) + C(0, 0, 58, 'none', 3); p = lambda a, r, c: f'<g transform="rotate({a})">{P(f"M0 0L-13-13L0-{r}Z", c, 4)}{P(f"M0 0L13-13L0-{r}Z", W, 4)}</g>'
    return at(x, y, k, o + ''.join(p(a, 58, B) for a in (45, 135, 225, 315)) + ''.join(p(a, 92, R) for a in (0, 90, 180, 270)) + T(0, -100, 'N', 40))
def serpent(): return ''.join(P(d, '#2fa86a', 7) for d in ['M60 10C64-60 130-60 134 10H112C110-26 84-26 82 10Z', 'M150 10C154-36 200-36 204 10H186C184-12 168-12 168 10Z']) + P('M-30 12C-40-50-20-80-34-104C-60-96-80-100-92-112C-70-116-60-140-30-142C6-140 14-110 8-76C2-40 10-20 12 12Z', '#2fa86a', 7) + P('M-20-140L-14-166L0-142L18-158L10-126L28-120L10-104Z', '#ff7a1a', 5) + C(-34, -122, 7, W, 4) + L('M-86-110q20 4 40-2', K, 4) + P('M208 6l28-34l4 26l22 6l-30 14Z', '#ff7a1a', 5) + L('M-16-60h20M-14-40h20M-14-20h22', K, 4) + L('M-54 14q12-8 24 0M20 14q12-8 24 0M132 14q10-8 20 0M206 16q10-8 20 0', '#fff', 6)
def ship(): return P('M-60-14H64Q56 18 34 20H-36Q-54 14-60-14Z', '#b0672a') + L('M0-14V-120M-40-14V-80', K, 8) + P('M-2-112C50-100 50-46-2-34Z', W) + P('M-42-76C-12-68-12-38-42-28Z', R, 5) + P('M0-120l28-10l-28-10Z', R, 4) + P('M8-90h14v12h12v14h-12v14h-14v-14h-10v-14h10Z', R, 0)
def banner(x, y, w, t, z=54, c=R): return f'<g transform="translate({x} {y})">{P(f"M{-w/2-46}-20L{-w/2-24} 14L{-w/2-46} 48H{-w/2+30}V-10ZM{w/2+46}-20L{w/2+24} 14L{w/2+46} 48H{w/2-30}V-10Z", "#6e0b07", 6)}{P(f"M{-w/2}-40Q0-66 {w/2}-40V32Q0 6 {-w/2} 32Z", c, 7)}{L(f"M{-w/2+10}-30Q0-54 {w/2-10}-30M{-w/2+10} 20Q0-4 {w/2-10} 20", G, 4)}<text y="4" text-anchor="middle" font-family="B" font-size="{z}" fill="#fff0c8">{t}</text></g>'
def river(d, w): return L(d, K, w + 12) + L(d, '#2f86e0', w) + L(d, '#bfe4ff', 4, 'stroke-dasharray="26 40"')
road = lambda d, w=6: L(d, W, w + 7, 'stroke-dasharray="3 20"') + L(d, R, w, 'stroke-dasharray="3 20"')
def sheet(w, h, seed=3, m=16):
    r = random.Random(seed); pts = []
    for i in range(0, w - 2 * m, 46): pts.append((m + i, m + r.uniform(-9, 9)))
    for i in range(0, h - 2 * m, 46): pts.append((w - m + r.uniform(-9, 9), m + i))
    for i in range(0, w - 2 * m, 46): pts.append((w - m - i, h - m + r.uniform(-9, 9)))
    for i in range(0, h - 2 * m, 46): pts.append((m + r.uniform(-9, 9), h - m - i))
    return 'M' + 'L'.join(f'{a:.0f} {b:.0f}' for a, b in pts) + 'Z'
def waves(x0, y0, x1, y1, seed, step=64):
    r = random.Random(seed); return ''.join(f'<path d="M{x + r.uniform(-14, 14):.0f} {y + r.uniform(-8, 8):.0f}q10-10 20 0t20 0" fill="none" stroke="#bfe4ff" stroke-width="4"/>' for y in range(y0, y1, 44) for x in range(x0, x1, step + 30))

# ---------------------------------------------------------------- the two maps
def known():
    w, h = 1000, 760; sh = sheet(w, h, 5); items = []
    add = lambda x, y, k, t, f=1: items.append((y, at(x, y, k, t, f)))
    for i, (x, y, a, b) in enumerate([(390, 230, 170, 170), (520, 205, 210, 220), (640, 240, 170, 160), (300, 268, 150, 130), (170, 210, 150, 130), (80, 250, 130, 110)]): add(x, y, 1, peak(a, b, '#b9a2e0', '#7d62b5', 1, i))
    add(480, 392, 1, hut()); add(218, 600, 1.05, abbey()); add(640, 640, 1.05, quarry()); add(806, 392, .95, bridge())
    for x, y in [(80, 420), (130, 400), (186, 430), (110, 452), (60, 480), (240, 396), (170, 468), (52, 540), (380, 520), (430, 500), (400, 556), (640, 410), (700, 440), (340, 660), (400, 690), (80, 660), (120, 690)]: add(x, y, .95, pine() if (x + y) % 3 else oak())
    o = f'<clipPath id="k"><path d="{sh}"/></clipPath><path d="{sh}" transform="translate(8 12)" fill="#1d120a55"/><path d="{sh}" fill="#ffdf8e"/><g clip-path="url(#k)"><path d="M0 330C200 270 420 330 560 300S800 300 860 330L820 760H0Z" fill="#ffcf62"/><path d="M0 470C160 430 300 470 420 450S560 620 420 760H0Z" fill="#a6d25c"/>'
    o += river('M700 0C680 90 820 130 800 230S860 330 806 400S900 560 850 640S900 720 890 780', 40)
    o += road('M470 400C440 470 330 470 296 590') + road('M500 400C540 480 600 480 626 520') + road('M540 380C620 340 700 380 720 392')
    o += ''.join(t for _, t in sorted(items)) + ''.join(cloud(*c) for c in [(930, 90, .9), (950, 210, .8), (925, 320, .8), (960, 470, .85), (940, 590, .9), (965, 700, .9)])
    o += T(480, 428, 'our hut', 40) + T(214, 640, 'the abbey', 42) + T(640, 690, 'the troll quarry', 42) + T(796, 452, 'the bridge', 40) + rose(84, 118, .62)
    return (w, h), o + f'</g><path d="{sh}" fill="none" {s(9)}/>' + banner(500, 60, 400, 'What I Know', 50)
def world(open_=0):
    w, h = 1420, 930; sh = sheet(w, h, 9); items = []
    add = lambda x, y, k, t, f=1: items.append((y, at(x, y, k, t, f)))
    r = random.Random(4)
    for i, (x, y, a, b) in enumerate([(430, 250, 120, 130), (510, 232, 150, 170), (590, 258, 130, 130), (360, 280, 110, 100), (668, 236, 120, 120), (760, 214, 130, 130), (850, 200, 120, 110), (640, 300, 90, 76)]): add(x, y, 1, peak(a, b, '#b9a2e0', '#7d62b5', 1, i))
    for i, (x, y, a, b) in enumerate([(1200, 560, 120, 110), (1290, 580, 130, 130), (1120, 590, 100, 84)]): add(x, y, 1, peak(a, b, '#e8a04a', '#b0601e', 0, i + 20))
    add(515, 356, .62, hut()); add(330, 482, .62, abbey()); add(600, 520, .6, quarry()); add(742, 400, .56, bridge()); add(420, 700, .72, town())
    add(960, 420, .8, swamp()); add(1200, 340, .72, tower()); add(1030, 716, .78, market()); add(1240, 760, .8, volcano())
    for _ in range(46):
        x, y = r.gauss(860, 60), r.gauss(560, 34); add(x, y, .62, pine('#1f7a35' if _ % 2 else '#2f9a4a'))
    for x, y in [(240, 420), (270, 440), (215, 456), (420, 440), (450, 456), (470, 600), (540, 640), (580, 650), (300, 600), (270, 620), (640, 640), (680, 650), (1070, 260), (1100, 280), (1040, 290), (1090, 500), (900, 760), (940, 780), (870, 790)]: add(x, y, .62, oak() if x % 20 else pine())
    land = 'M196 330C160 260 260 220 250 160C300 90 420 140 520 90S760 110 860 66S1080 120 1160 84S1340 130 1330 230S1390 380 1350 470S1400 640 1340 740S1300 850 1180 838S1000 880 900 846S760 800 680 820S560 840 470 806S330 800 290 730S200 700 226 620S140 540 180 470S230 400 196 330Z'
    o = f'<clipPath id="k"><path d="{sh}"/></clipPath><clipPath id="land"><path d="{land}"/></clipPath><path d="{sh}" fill="#1f74d0"/><g clip-path="url(#k)">{waves(20, 40, 1420, 920, 2)}<path d="{land}" fill="none" stroke="#7cc4f4" stroke-width="58"/><path d="{land}" fill="#ffd772" {s(16)}/><g clip-path="url(#land)"><path d="M180 420C300 380 420 420 500 440S640 560 560 640S360 700 180 660Z" fill="#a6d25c"/><path d="M860 330C980 280 1120 340 1100 440S900 500 850 440Z" fill="#7ecb9a"/><path d="M1080 540C1200 500 1400 560 1400 640V900H1040C1100 780 1000 640 1080 540Z" fill="#ff9d4a"/><path d="M1060 60H1400V400C1280 420 1100 380 1080 280Z" fill="#cdb2f0"/></g>'
    o += f'<g clip-path="url(#land)">{river("M960 430C930 520 830 470 768 520", 14)}{river("M720 60C700 140 770 190 750 270S770 350 742 408S800 520 760 600S790 740 730 900", 24)}</g>'
    o += road('M500 362C470 400 400 410 366 470', 5) + road('M530 362C560 400 590 420 598 440', 5) + road('M560 350C620 330 660 380 690 390', 5) + road('M340 490C340 560 400 580 416 600', 5)
    if open_ == 2: o += road('M790 396C860 380 870 400 880 410', 5)
    if open_ == 1: o += road('M790 396C860 380 870 400 880 410', 5) + road('M1000 440C1060 520 1050 560 1034 580', 5) + road('M1040 420C1120 420 1150 380 1180 350', 5) + road('M1090 716C1120 710 1150 720 1180 740', 5)
    o += ''.join(t for _, t in sorted(items))
    if open_ == 1: o += T(960, 470, 'Swamp of the Frog King', 32) + T(1200, 382, 'the Collector of Names', 30) + T(1026, 758, 'the Market of Halves', 32) + T(1240, 800, 'Mount Hiccup', 34) + T(866, 634, 'Whispering Wood', 28)
    else:
        q = random.Random(11); cs = [(x + q.uniform(-20, 20) + (y // 78 % 2) * 60, y + q.uniform(-12, 12), q.uniform(.86, 1.1), 0) for y in range(90, 880, 78) for x in range(860, 1400, 132)]
        if open_: cs = [c for c in cs if ((c[0] - 950) / 200) ** 2 + ((c[1] - 415) / 120) ** 2 > 1]; o += T(960, 470, 'Swamp of the Frog King', 32)
        o += ''.join(cloud(*c) for c in sorted(cs, key=lambda c: c[1]))
        for x, y, n in [(1010, 420, 4), (1210, 280, 9), (1010, 660, 6), (1240, 720, 12)][1 if open_ else 0:]: o += at(x, y, 1, P('M-62-40H50Q66-40 66-24V34Q66 50 50 50H-62Q-46 34-46 5T-62-40Z', '#ffe9b0', 6) + C(-4, -4, 25, G, 6) + f'<text x="-4" y="8" text-anchor="middle" font-family="B" font-size="34" fill="{K}">{n}</text>' + '<text x="4" y="42" text-anchor="middle" font-family="B" font-size="18" fill="#6e0b07">coins</text>')
    o += T(512, 382, 'our hut', 30) + T(326, 514, 'the abbey', 30) + T(604, 556, 'the troll quarry', 28) + T(734, 440, 'the bridge', 28) + T(420, 738, 'the Town of Forks', 32)
    o += at(120, 830, .72, serpent()) + at(110, 330, .62, ship()) + rose(116, 146, .78)
    return (w, h), o + f'</g><path d="{sh}" fill="none" {s(11)}/><path d="{sh}" fill="none" stroke="{G}" stroke-width="4"/>' + banner(710, 66 if open_ else 66, 560, 'The Whole of It, Nearly', 54)

# ---------------------------------------------------------------- the title and the road
def slopes(pal): return ''.join(f'<path d="{d}" fill="{c}" {s(7)}/>' for d, c in zip(['M-20 700L140 430L240 540L420 280L560 470L700 340L860 560L1040 300L1180 470L1330 330L1540 620V1100H-20Z', 'M-20 800L120 640L300 760L470 580L640 740L860 620L1060 770L1260 610L1540 790V1100H-20Z'], pal))
def road_scene():
    w, h = 1200, 900; o = f'<path d="M0 0H1200V900H0Z" fill="{N}"/>' + at(0, -60, .8, slopes(['#3350a8', '#223580'])) + C(930, 150, 84, G, 8) + C(905, 130, 12, '#d98a00', 0) + C(960, 175, 17, '#d98a00', 0) + C(950, 115, 8, '#d98a00', 0) + stars([(90, 80), (210, 150), (330, 60), (470, 130), (620, 70), (730, 180), (1090, 60), (1130, 240), (60, 250), (560, 220)])
    o += at(1010, 640, .62, town()) + L('M900 604q-20-30 0-50t0-50M1120 604q-20-30 0-50t0-50', '#8fa6e8', 7)
    o += P('M-20 690C120 640 300 700 470 640S840 610 1220 690V920H-20Z', '#3d2f7a', 8) + P('M-20 790C200 700 460 800 700 730S1040 720 1220 780V920H-20Z', '#5b3f96', 8)
    d = 'M1040 690C960 690 860 676 800 700S900 760 760 780S420 740 330 790S260 860 120 920'
    o += L(d, K, 60) + L(d, '#e6c27a', 46) + L(d, '#b98d3c', 5, 'stroke-dasharray="14 46"')
    o += P('M-20 920V640L40 610L86 700L130 690L150 800L190 920Z', '#7d62b5', 8) + P('M1090 920L1120 830L1160 850L1220 780V920Z', '#7d62b5', 8) + L('M150 700C140 560 190 520 160 400M156 560L90 500M160 520L230 450M162 450L120 390M166 430L206 380', K, 18) + L('M620 790l-10-50M640 792l6-40M880 830l-8-40M900 832l10-34', K, 5)
    # the sack on the stick lies behind his shoulder, Pica rides on his back
    o += '<g transform="translate(44 -66)">' + L('M452 545L770 392', K, 16) + L('M452 545L770 392', '#b0672a', 8) + P('M716 420C660 460 676 560 744 566C820 566 836 470 780 420Z', R, 8) + P('M728 420L700 384L748 400L772 372L786 424Z', R, 7) + ''.join(C(x, y, 8, W, 0) for x, y in [(712, 480), (750, 520), (790, 470), (742, 462), (782, 528)]) + '</g>'
    o += f'<g transform="translate(330 176) scale(.92)">{DOCTOR}</g>' + pica(526, 252, .125)
    return (w, h), o + f'<path d="M5 5H1195V895H5Z" fill="none" {s(18)}/><path d="M13 13H1187V887H13Z" fill="none" stroke="{G}" stroke-width="6"/>'
def frame(w, h):
    """A gilded frame with a curl in every corner, as on the lid of an old book."""
    q = P('M0 0H150C132 8 128 24 108 26C92 28 88 16 96 10C70 12 54 26 44 44C26 54 12 70 10 96C16 88 28 92 26 108C24 128 8 132 0 150Z', G, 5) + L('M22 60C40 30 60 22 84 20', '#8a5a00', 5) + C(34, 34, 11, R, 5)
    c = ''.join(f'<g transform="translate({x} {y}) scale({a} {b})">{q}</g>' for x, y, a, b in [(12, 12, 1, 1), (w - 12, 12, -1, 1), (12, h - 12, 1, -1), (w - 12, h - 12, -1, -1)])
    r = lambda i, c, s: f'<rect x="{i}" y="{i}" width="{w - 2 * i}" height="{h - 2 * i}" fill="none" stroke="{c}" stroke-width="{s}"/>'
    return r(12, K, 26) + r(14, G, 12) + r(14, '#8a5a00', 3) + r(30, K, 5) + c
def leather():
    """The table of a bookbinder: dark hide, stamped with diamonds and little magpie feet."""
    o = '<path d="M0 0H1920V1080H0Z" fill="#3a1a0c"/>'; foot = L('M0 14V-12M0 0L-10-12M0 0L10-12', '#7a3f1a', 4)
    for j in range(-1, 10):
        for i in range(-1, 14):
            x, y = i * 160 + (j % 2) * 80, j * 120; o += L(f'M{x} {y - 120}L{x + 80} {y}L{x} {y + 120}L{x - 80} {y}Z', '#241007', 7) + L(f'M{x} {y - 106}L{x + 70} {y}', '#6b3416', 3) + f'<g transform="translate({x} {y}) rotate({(i * 37 + j * 53) % 50 - 25})">{foot}</g>'
    return (1920, 1080), o
def heavens():
    """The doctor's own star signs: the Bottle, the Fork and the Magpie."""
    r = random.Random(8); o = '<path d="M0 0H1920V1080H0Z" fill="#0d1026"/>' + ''.join(f'<circle cx="{r.randint(0, 1920)}" cy="{r.randint(0, 1080)}" r="{r.choice([1.5, 2, 2.5, 3.5])}" fill="{r.choice(["#fff", "#cfd8ff", "#ffe9b0"])}"/>' for _ in range(230))
    signs = [([(70, 250), (150, 250), (150, 330), (215, 430), (170, 520), (50, 520), (5, 430), (70, 330), (70, 250)], 'the Bottle', 110, 580), ([(60, 700), (60, 800), (120, 850), (180, 800), (180, 690), (120, 690), (120, 850), (120, 1000)], 'the Fork', 112, 1056), ([(1690, 330), (1740, 270), (1810, 290), (1880, 320), (1815, 340), (1820, 430), (1770, 510), (1700, 640), (1705, 480), (1690, 330)], 'the Magpie', 1830, 700), ([(1720, 860), (1780, 800), (1850, 860), (1850, 930), (1720, 930), (1720, 860)], 'the Leaking Hut', 1818, 990)]
    for p, n, x, y in signs:
        if x > 960: p = [(a + 32, b) for a, b in p]
        o += L('M' + 'L'.join(f'{a} {b}' for a, b in p), '#b98a1e', 3, 'stroke-dasharray="10 9"') + ''.join(f'<path d="M{a} {b - 13}L{a + 4} {b - 4}L{a + 13} {b}L{a + 4} {b + 4}L{a} {b + 13}L{a - 4} {b + 4}L{a - 13} {b}L{a - 4} {b - 4}Z" fill="#ffd21f"/>' for a, b in p) + f'<text x="{x}" y="{y}" text-anchor="middle" font-family="B" font-size="30" fill="#d9a520">{n}</text>'
    return (1920, 1080), o
def cover():
    """The same cover for an upright phone."""
    o = f'<path d="M0 0H750V1200H0Z" fill="{N}"/>' + C(400, 560, 215, G, 10) + ''.join(C(x, y, q, '#e39300', 0) for x, y, q in [(300, 470, 22), (500, 660, 32), (520, 460, 14)]) + stars([(60, 60), (690, 90), (640, 40), (60, 420), (700, 400), (110, 540)])
    o += '<g transform="translate(-330 200)">' + slopes(['#3350a8', '#223580']) + '</g>' + P('M-20 1220V960C160 900 330 940 520 910S700 920 770 940V1220Z', '#3d2f7a', 9) + P('M90 1220L130 960L210 930L560 926L640 970L690 1220Z', '#7d62b5', 10) + at(610, 960, .7, hut()) + at(120, 980, 1.2, pine())
    o += f'<g transform="translate(150 380) scale(.86)">{DOCTOR}</g>' + pica(322, 452, .123)
    o += cloud(90, 1130, 1.3) + cloud(330, 1170, 1.4) + cloud(620, 1150, 1.4)
    for x, y, t, z in ((150, 190, 'Pica', 200), (62, 330, 'Grumpica', 160)): o += f'<text x="{x}" y="{y}" font-family="B" font-size="{z}" fill="{G}" stroke="{K}" stroke-width="22" paint-order="stroke">{t}</text>'
    return (750, 1200), o + frame(750, 1200)
def title():
    w, h = 1500, 1070; o = f'<path d="M0 0H1500V1070H0Z" fill="{N}"/>' + C(1060, 380, 250, G, 10) + ''.join(C(x, y, q, '#e39300', 0) for x, y, q in [(950, 280, 26), (1160, 500, 40), (1190, 270, 16), (930, 470, 18), (1080, 210, 12)])
    o += stars([(80, 90), (190, 210), (70, 380), (330, 60), (560, 80), (700, 40), (820, 110), (1380, 80), (1440, 250), (1330, 180), (620, 420), (90, 560)]) + slopes(['#3350a8', '#223580'])
    o += P('M-20 1090V900C160 820 330 880 520 850S900 930 1090 900S1400 850 1520 890V1090Z', '#3d2f7a', 9) + P('M760 1090L790 880L850 850L880 770L960 740L1240 744L1300 800L1330 880L1390 910L1420 1090Z', '#7d62b5', 10) + '<path d="M1240 744L1300 800L1330 880L1390 910L1420 1090H1250L1230 900L1180 820Z" fill="#5b3f96"/>' + L('M850 900l40 24M940 820l30 40M1010 900l50 10M900 990l40 30M1100 980l30 40M1280 880l20 40', K, 6)
    o += at(1290, 838, 1.0, hut()) + at(840, 866, 1.5, pine('#1f7a35')) + at(792, 900, 1.2, pine('#2f9a4a')) + at(1420, 926, 1.5, pine('#1f7a35'))
    o += f'<g transform="translate(790 140) scale(1.05)">{DOCTOR}</g>' + pica(1000, 230, .15)
    o += cloud(120, 960, 1.5) + cloud(420, 1010, 1.7) + cloud(700, 1000, 1.3) + cloud(1450, 1030, 1.4)
    tx = lambda x, y, t, z: f'<text x="{x}" y="{y}" font-family="B" font-size="{z}" fill="{G}" stroke="{K}" stroke-width="26" paint-order="stroke">{t}</text><text x="{x}" y="{y}" font-family="B" font-size="{z}" fill="{G}">{t}</text>'
    o += tx(84, 260, 'Pica', 250) + tx(70, 460, 'Grumpica', 210) + f'<text x="96" y="536" font-family="B" font-size="44" fill="#fff0c8">A Doctor, a Magpie and a Good Deal of Weather</text>'.replace('font-size="44"', 'font-size="36"')
    return (w, h), o + frame(1500, 1070)

# ---------------------------------------------------------------- one creature from the margin for every word, box 150 x 110
snail = lambda c: P('M-52 40C-70 38-72 14-58 8C-50 20-40 24-26 24H52Q64 36 48 42Z', '#ffd9a0', 5) + C(12, 6, 32, c, 5) + L('M12 6c-8-10 10-18 16-6s-8 28-24 20s-10-38 12-38', K, 4) + L('M-62 10L-72-12M-54 8L-54-16', K, 5)
F = {}
F['see'] = P('M-30 46C-34 10-20 0 0 0S34 10 30 46Z', '#b0672a', 5) + C(0, -20, 30, '#ffd9a0', 5) + L('M-30-26Q0-50 30-26', '#b0672a', 10) + C(-14, -18, 17, '#fff', 5) + C(16, -18, 17, '#fff', 5) + C(-14, -18, 7, B, 0) + C(16, -18, 7, B, 0) + L('M-6 4Q2 8 8 3', K, 4) + L('M-31-18L-44-24M33-18L46-24', K, 5)
F['sleep'] = P('M-60 46C-66 10-30-8 6 0C50 0 64 24 60 46Z', '#d9d0c4', 5) + C(-34, 20, 24, '#d9d0c4', 5) + P('M-46 2C-70-20-84-10-70 8ZM-30-2C-34-34-14-38-14-6Z', '#d9d0c4', 5) + L('M-46 20q6 6 12 0M-26 20q6 6 12 0', K, 4) + C(60, 34, 10, '#fff', 4) + P('M-56 6C-52-20-22-26-12-4C6-14 20-2 22 12L10 12C4 4-6 4-12 10Z', B, 4) + C(18, 18, 7, R, 4) + L('M22-26h16l-16 18h16M46-48h14l-14 16h14', K, 5)
F['fly'] = P('M-44 14C-44-16 34-20 44 10C46 34-40 40-44 14Z', '#ff9fb0', 5) + C(44, 4, 19, '#ff9fb0', 5) + P('M54 2h14v14h-14Z', '#ff7f96', 4) + P('M32-14L30-28L44-16Z', '#ff9fb0', 4) + C(44, 0, 3, K, 0) + L('M-26 32v12M-8 34v12M20 32v12M32 28v12', K, 6) + L('M-44 10c-16-4-10-18-20-14', K, 5) + P('M6-2C-20-20-20-50-40-54C-30-46-34-42-46-44C-36-32-38-28-48-28C-34-10-20 0 0 8Z', G, 5)
F['lift'] = P('M-50-20V-54H-38V-44H-26V-54H-12V-44H2V-54H16V-44H28V-54H42V-20Z', '#b8b4c8', 5) + P('M-12-20V-34Q-4-42 4-34V-20Z', '#4a260c', 4) + L('M-34-18L-26 8M26-18L18 8', K, 9) + P('M-22 46C-26 20-20 8-4 8S20 20 16 46Z', R, 5) + C(-4, 4, 16, '#b9b3ad', 5) + P('M-20-4L-28-14L-12-10ZM12-4L20-14L4-10Z', '#e9a5a5', 3) + C(-10, 3, 2.5, K, 0) + C(3, 3, 2.5, K, 0) + L('M12 42C36 44 34 24 54 32', K, 4) + L('M-20 34H14', G, 6)
F['not'] = P('M-34 46V6C-34-18-20-24 0-24S34-18 34 6V46Z', '#ffd9a0', 5) + C(-13, -4, 6, '#fff', 4) + C(13, -4, 6, '#fff', 4) + L('M-10 20Q0 12 10 20', K, 5) + P('M-36 32H36V46H-36Z', B, 5) + L('M-34 2L-56-14M34 2L56-14M-56-14l-10 4M-56-14l-2-10M56-14l10 4M56-14l2-10', K, 7) + L('M-18-50C-18-66 18-66 18-50S-18-34-18-50Z', K, 4, 'stroke-dasharray="5 8"')
F['long'] = P('M-62 46V22C-62 8-30 10 2 12C20 10 14-20 24-44L40-40C32-10 34 20 20 30V46H8V32H-46V46Z', G, 5) + P('M22-40C22-60 42-60 50-50L68-46Q68-34 50-34C36-30 22-32 22-40Z', G, 5) + C(42, -48, 3, K, 0) + P('M26-54L16-40L30-44Z', '#b0672a', 4) + L('M-62 22C-78 20-70 4-76-6', K, 6) + L('M22-20l12 4M20-4l12 4', R, 6)
F['much'] = P('M-26 46C-34 14-14 10 0 10S34 14 26 46Z', '#2fa86a', 5) + ''.join(L(f'M{a} 20Q{b} 0 {c} {d}', K, 17) + L(f'M{a} 20Q{b} 0 {c} {d}', '#2fa86a', 8) + at(c, d, 1, P('M-12 4C-14-14 12-14 12 2L20 6Q12 14-4 12Z', '#2fa86a', 4) + C(2, -4, 3, K, 0), f) for a, b, c, d, f in [(-14, -50, -56, 0, -1), (-8, -36, -34, -34, -1), (0, 4, 2, -46, 1), (8, 40, 38, -32, 1), (14, 52, 58, 2, 1)]) + L('M-14 32Q0 26 14 32', '#ffd21f', 5)
F['backwards'] = '<g transform="translate(2 12) scale(.84)">' + snail('#d98a00') + P('M2-22C0-44 8-50 16-50S32-44 30-22Z', '#b8b4c8', 5) + C(17, -56, 13, '#b8b4c8', 5) + L('M18-56h12', K, 5) + P('M14-68q-10-14-22-6q10 2 14 10Z', R, 4) + L('M30-36L70-44', K, 6) + P('M70-44l-10-8l22 4l-18 10Z', W, 4) + '</g>'
def far(bare=0):
    o = f'<path d="M0 0H1920V1080H0Z" fill="{N}"/>' + ('' if bare else C(1700, 190, 120, G, 9) + ''.join(C(x, y, q, '#e39300', 0) for x, y, q in [(1660, 150, 16), (1740, 230, 24), (1730, 130, 9)])) + stars([(60, 90), (190, 210), (110, 380), (420, 60), (760, 50), (1100, 70), (1450, 60), (1860, 380), (1560, 300), (40, 560)]) + '<g transform="scale(1.28 1)">' + slopes(['#3350a8', '#223580']) + '</g>'
    o += P('M-20 1100V860L60 830L120 880L240 960L300 1100ZM1940 1100V820L1840 850L1760 940L1700 1100Z', '#7d62b5', 9) + ('' if bare else at(1836, 856, .8, hut(0))) + at(60, 846, 1.4, pine()) + at(130, 900, 1.2, pine('#2f9a4a'))
    return (1920, 1080), o
# ---------------------------------------------------------------- the seal of every chapter, printed on the leaf before it opens
def sack(): return L('M-90 96L70-40', K, 17) + L('M-90 96L70-40', '#b0672a', 8) + P('M20-10C-44 30-30 120 44 124C120 124 134 34 84-10Z', R, 8) + P('M30-10L2-46L48-32L74-58L88-6Z', R, 7) + ''.join(C(x, y, 8, W, 0) for x, y in [(16, 50), (54, 90), (92, 44), (48, 34), (88, 84)])
def tome(): return P('M-120-70Q-60-104 0-70Q60-104 120-70V76Q60 44 0 78Q-60 44-120 76Z', W, 9) + L('M0-70V78', K, 7) + L('M-98-48Q-60-68-22-48M-98-22Q-60-42-22-22M-98 4Q-60-16-22 4M-98 30Q-60 10-22 30M22 4Q60-16 98 4M22 30Q60 10 98 30', K, 5) + P('M60-60L68-42L88-40L73-27L78-8L60-18L42-8L47-27L32-40L52-42Z', R, 5) + P('M-14-76H14V-20L0-34L-14-20Z', B, 5)
def kettle(): return L('M-84-28C-84-130 84-130 84-28', K, 9) + P('M-110-34C-120 90-70 112 0 112S120 90 110-34Z', '#3b4a63', 9) + P('M-118-34Q0-66 118-34Q0-4-118-34Z', '#2fa86a', 8) + C(-34, -38, 9, '#9be8b8', 4) + C(20, -34, 12, '#9be8b8', 4) + C(6, -72, 8, '#9be8b8', 4) + L('M-84 0C-86 50-70 76-48 86', '#8fa3c4', 7) + P('M-60 112L-76 140M60 112L76 140', w=11) + P('M-40 142C-56 122-36 112-34 96C-16 108-14 122-4 104C6 118 24 112 28 98C40 116 54 124 38 142Z', '#ff7a1a', 5)
def phial(): return P('M-20-112H20V-40C76-20 92 90 40 108H-40C-92 90-76-20-20-40Z', W, 9) + P('M-68 34Q-34 18 0 34T68 34C74 80 56 100 36 104H-36C-56 100-74 80-68 34Z', R, 6) + P('M-26-134H26V-108H-26Z', BR, 7) + C(-22, 64, 8, G, 4) + C(18, 78, 6, G, 4) + C(26, 50, 9, G, 4) + L('M-46 0C-56 14-60 24-60 34', '#fff', 7)
def lute(): return '<g transform="rotate(32)">' + P('M-13-8V-120H13V-8Z', '#7a3f1a', 7) + P('M-13-118L-34-158L-14-166L13-122Z', '#7a3f1a', 7) + P('M0-46C44-30 74 20 66 64C58 104 28 118 0 118S-58 104-66 64C-74 20-44-30 0-46Z', '#d98a3a', 9) + C(0, 34, 21, K, 0) + C(0, 34, 27, 'none', 4) + L('M-28 90H28', K, 9) + L('M-7-150V88M0-150V88M7-150V88', W, 2.5) + '</g>' + L('M-104-30V-92L-66-104V-44', K, 8) + f'<ellipse cx="-114" cy="-28" rx="13" ry="10" fill="{K}"/><ellipse cx="-76" cy="-42" rx="13" ry="10" fill="{K}"/>'
def sun(): return C(0, 0, 66, G, 9) + L('M-30-12q8-8 18 0M12-12q8-8 18 0M-28 20Q0 44 28 20', K, 7) + P('M0-2L-8 14H8Z', '#e39300', 4)
SEAL = {'map': lambda: at(0, 6, 1.35, rose(0, 0, 1)), 'hut': lambda: at(0, 104, 1.1, hut()), 'catch': lambda: at(-196, -112, .74, fly()), 'thing': lambda: at(18, -4, 1.75, THING['glasses']), 'songs': lambda: at(8, 2, 1.12, lute()), 'books': lambda: at(0, 0, 1.25, tome()), 'pot': lambda: at(0, -4, .98, kettle()), 'drink': lambda: at(0, 10, 1.15, phial()), 'bridge': lambda: at(0, 56, 1.36, bridge()), 'letter': lambda: at(-26, -40, 1.25, sack()), 'how': lambda: at(0, 0, 2.5, F['see']), 'over': lambda: at(0, 0, 1.9, sun())}
def seal(k):
    o = ''.join(P(f'M-13-{r}L0-{e}L13-{r}Z', c, 5, f'transform="rotate({i * 11.25})"') for i in range(32) for r, e, c in [(196, 246 if i % 2 == 0 else 226, G if i % 2 == 0 else R)])
    return (540, 540), f'<g transform="translate(270 270)">{o}{C(0, 0, 200, "#ffe9b0", 9)}{C(0, 0, 184, "none", 4)}{SEAL[k]()}</g>'
SHOTS = {'leather': leather, 'heavens': heavens, 'cover': cover, 'map-swamp': lambda: world(2), 'cloud': lambda: ((260, 130), cloud(126, 78, 1)), 'far': far, 'behind': lambda: far(1), 'title': title, 'road': road_scene, 'map-known': known, 'map-start': world, 'map-open': lambda: world(1)}
for k in F: SHOTS['word-' + k] = lambda k=k: ((160, 120), f'<g transform="translate(80 68)">{F[k]}</g>')
for k in SEAL: SHOTS['seal-' + k] = lambda k=k: seal(k)
EXT = 'webp'
if __name__ == '__main__':
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1520, 'height': 1100})
        for n, f in SHOTS.items():
            if len(sys.argv) > 2 and not any(n.startswith(a) for a in sys.argv[2:]): continue
            (w, h), t = f(); k = 2 if n.startswith('word') else 1
            g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT})}}</style><body style="margin:0;background:none"><b style="font-family:B;position:absolute;left:-99px">x</b>{INK}<svg id="x" viewBox="0 0 {w} {h}" width="{w * k}" height="{h * k}" style="display:block;{"" if n.startswith("word") else "filter:url(#ink)"}" stroke-linejoin="round" stroke-linecap="round">{t}</svg>'); g.evaluate('document.fonts.ready')
            Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))).save(out / f'{n}.{EXT}', quality=88)
        b.close()
