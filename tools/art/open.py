"""The open country (try.html): places without people, and people without places, each of them with open eyes, shut
eyes and eyes that see nothing: python3 open.py ../../public/art [name...]"""
import io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import draw, scenes
from draw import mountains, stars, moon, K, W, R, B, G, N, BR, INK, DOCTOR, s, T as THINGS
from scenes import P, L, C, at, FONT, cloud, abbey, quarry, hut, serpent, ship, world, sheet, waves, market, bridge
from east import E, SKIN, WOOD, GR, rot
S = {}                                                                   # name: (x, y, w, h), picture

# ---------------------------------------------------------------- eyes
def eye(x, y, r, e, skin=SKIN, w=4):
    if e == 'shut': return C(x, y, r, skin, w) + L(f'M{x - r * .8} {y + r * .2}Q{x} {y + r * .9} {x + r * .8} {y + r * .2}', K, w)
    if e == 'blind': return C(x, y, r, W, w) + L(f'M{x} {y}c{r * .4} {-r * .5} {-r * .7} {-r * .5} {-r * .5} {r * .1}s{r * 1.1} {r * .6} {r * 1.1} {-r * .2}', K, max(2.4, w * .7))
    return C(x, y, r, W, w) + C(x + r * .1, y + r * .15, r * .42, K, 0)
eyes = lambda x, y, g, r, e, skin=SKIN, w=4: eye(x - g, y, r, e, skin, w) + eye(x + g, y, r, e, skin, w)
def big(t, e, skin):
    """The trolls have their eyes already: take them out, and put others in."""
    for x in (-28, 28): t = t.replace(f'<circle cx="{x}" cy="-92" r="15" fill="{W}" {s(6)}/>', '')
    for x in (-26, 26): t = t.replace(f'<circle cx="{x}" cy="-88" r="6" fill="{K}"/>', '')
    return t + eyes(0, -92, 28, 15, e, skin, 6)

# ---------------------------------------------------------------- people, standing on 0,0
nose = lambda y, c='#e0906a': C(0, y, 7, c, 4)
def bride(e): return P('M-66 0C-60-60-30-92 0-92S60-60 66 0Q0 14-66 0Z', W, 6) + L('M-40-8C-36-40-24-66-14-80M40-8C36-40 24-66 14-80M0-6V-60', '#c9d2ea', 5) + P('M-46-60C-70-150-40-196 0-196S70-150 46-60L30-90H-30Z', '#eef3ff', 6) + C(0, -132, 33, SKIN, 6) + P('M-33-142C-34-180 34-180 33-142C16-158-16-158-33-142Z', '#e8641b', 5) + eyes(0, -134, 13, 8, e) + nose(-120) + L('M-10-108q10 8 20 0', K, 4) + ''.join(C(x, y, 8, c, 3) for x, y, c in ((-24, -172, R), (-8, -180, G), (9, -180, R), (25, -172, G))) + L('M-26-74L0-52L26-74', K, 14) + L('M-26-74L0-52L26-74', SKIN, 7) + ''.join(C(x, y, 9, c, 4) for x, y, c in ((-10, -54, R), (8, -58, G), (0, -44, '#ff6f91'), (14, -44, R)))
def innkeeper(e): return P('M-34-8V0H-6V-10M34-8V0H6V-10', K, 10) + P('M-66-30C-70-92-34-112 0-112S70-92 66-30Q0 8-66-30Z', '#2fa86a', 6) + P('M-44-20C-46-70-26-86 0-86S46-70 44-20Q0 6-44-20Z', W, 5) + C(0, -140, 36, SKIN, 6) + L('M-34-150q34-22 68 0', K, 5) + eyes(0, -146, 13, 8, e) + nose(-130, '#d8483a') + P('M-28-118Q-14-132 0-122Q14-132 28-118Q12-108 0-114Q-12-108-28-118Z', '#7a3f1a', 4) + L('M56-70L76-96', K, 18) + L('M56-70L76-96', SKIN, 9) + P('M62-142H98V-98H62Z', '#d9a441', 5) + P('M58-150Q66-164 80-156Q96-166 102-148V-138H58Z', W, 4) + L('M98-132q16 4 12 18t-12 8', K, 5)
def watchman(e): return P('M-20-10V0H-4V-12M20-10V0H4V-12', K, 10) + P('M-42-12C-48-80-26-104 0-104S48-80 42-12Q0 4-42-12Z', '#5b3f96', 6) + L('M-30-60H30', G, 7) + C(0, -132, 30, SKIN, 6) + eyes(0, -134, 12, 9, e) + L('M-22-120q10 7 18 1M4-119q8 6 18-1', '#7b5aa0', 4) + nose(-121) + L('M-9-110q9-5 18 0', K, 4) + P('M-46-142Q0-154 46-142L30-150C28-186-28-186-30-150Z', '#8f97b3', 6) + L('M58 0V-196', K, 14) + L('M58 0V-196', BR, 6) + L('M36-66L58-78', K, 15) + L('M36-66L58-78', '#5b3f96', 7) + L('M58-192H84V-178', K, 6) + P('M70-178H98V-140H70Z', '#ffd21f', 5) + L('M84-178V-140', K, 4)
def sailor(e): return P('M-22-10V0H-4V-12M22-10V0H4V-12', K, 10) + P('M-40-12C-44-78-26-102 0-102S44-78 40-12Q0 2-40-12Z', W, 6) + L('M-39-34H39M-38-54H38M-32-74H32', B, 9) + C(0, -132, 31, SKIN, 6) + P('M-32-128C-34-86-10-80 0-80S34-86 32-128Q14-112 0-116T-32-128Z', '#c9d2ea', 5) + eyes(0, -138, 12, 8, e) + nose(-124) + P('M-34-146C-36-184 36-184 34-146Q0-158-34-146Z', B, 6) + C(0, -174, 6, R, 3) + L('M-34-66L-58-44', K, 16) + L('M-34-66L-58-44', W, 8) + P('M-84-36L-54-56L-46-44L-76-24Z', '#c98a1a', 5) + P('M-104-22L-84-36L-76-24L-96-10Z', G, 5)
def miller(e): return P('M-24-10V0H-4V-12M24-10V0H4V-12', K, 10) + P('M-46-12C-50-80-28-104 0-104S50-80 46-12Q0 4-46-12Z', '#e8b04a', 6) + P('M-28-14V-70H28V-14Q0-6-28-14Z', W, 5) + C(0, -132, 32, '#f6e3d0', 6) + eyes(0, -138, 12, 8, e, '#f6e3d0') + nose(-124) + L('M-12-108q12-10 24 0', K, 4) + P('M-36-148H36V-160C40-190-40-190-36-160Z', W, 6) + P('M56 0C44-40 52-62 66-66L58-80H92L84-66C100-62 108-40 96 0Z', '#d9c391', 6) + L('M60-66H90', R, 5)
def creditor(e): return P('M-18-10V0H-2V-12M18-10V0H2V-12', K, 10) + P('M-40-8C-44-80-24-106 0-106S44-80 40-8Q0 4-40-8Z', '#2a2140', 6) + P('M-12-102L0-70L12-102Z', W, 4) + P('M-5-96H5L3-72H-3Z', R, 3) + P('M-24-150C-28-108-8-98 0-98S28-108 24-150Z', '#cfe0b0', 6) + eyes(0, -138, 11, 8, e, '#cfe0b0') + P('M-4-132L14-116L-2-114Z', '#a9c47c', 4) + L('M-10-106H10', K, 4) + P('M-44-152H44M-28-152V-206H28V-152Z', '#2a2140', 7) + L('M-28-164H28', R, 9) + P('M40-92L88-98L94 10Q82 0 74 10T56 10Z', W, 5) + L('M52-78L80-82M54-60L82-64M56-42L84-46M58-24L86-28M60-8L74-10', R, 4)
def debtor(e): return P('M-10 0C-8-66-6-90 20-98C46-90 50-50 50 0Z', '#d8483a', 6) + C(22, -122, 27, SKIN, 6) + eyes(24, -126, 11, 8, e) + C(28, -112, 6, '#e0906a', 4) + L('M16-102q10-6 20 0', K, 4) + P('M-6-132C-8-166 52-166 50-132Q22-144-6-132Z', '#7a3f1a', 5) + P('M-56-8H8V-196H-56Z', '#d9d2bd', 6) + P('M-68 4H20V-14H-68ZM-68-190H20V-210H-68Z', '#f8f0d8', 6) + L('M-40-24V-180M-24-24V-180M-8-24V-180', '#a99f86', 5) + C(8, -76, 9, SKIN, 5) + C(8, -122, 8, SKIN, 5)
def seller(e): return at(0, 0, 1, P('M-22-60C-30-100-14-118 0-118S30-100 22-60Z', G, 6) + C(0, -142, 29, SKIN, 6) + eyes(0, -146, 12, 8, e) + nose(-134) + P('M-14-126Q0-108 14-126Z', '#6e1420', 4) + P('M-34-156Q0-170 34-156L20-160C22-196-6-204-12-190S-24-172-24-160Z', R, 6)) + P('M-92 0V-62H92V0Z', WOOD, 7) + L('M-90-30H90M-30-60V0M34-60V0', K, 4) + P('M-100-62H100V-76H-100Z', '#d99a4e', 6) + P('M-80-78A24 24 0 0 1-32-78Z', '#c9822e', 5) + L('M-66-90l4 10M-54-92v12', K, 3) + P('M-14-78V-116H4L10-92L26-88V-78Z', '#a0531c', 5) + P('M44-78C44-104 56-118 72-118V-78Z', B, 5) + L('M56-96H72', G, 5)
def dwarf(e): return rot(0, 0, 0, P('M-34-6V4H-6V-10M34-6V4H6V-10', K, 12) + P('M-46-10V-74Q0-104 46-74V-10Q0 2-46-10Z', B, 6) + L('M-46-34H46', G, 10) + C(0, -34, 9, R, 4) + P('M-42-98C-46-158 46-158 42-98C52-40 22-14 0-8C-22-14-52-40-42-98Z', '#e8641b', 6) + L('M-20-60q8 14 0 30M0-60q8 16 0 36M20-60q8 14 0 30', '#a83a08', 5) + P('M-34-106C-34-146 34-146 34-106Q0-84-34-106Z', SKIN, 5) + eyes(0, -114, 14, 9, e) + C(0, -98, 10, '#e0906a', 5) + P('M-48-124L8-214L48-124Q0-142-48-124Z', R, 7) + C(8, -212, 10, W, 5) + L('M44-60L66-84', K, 20) + L('M44-60L66-84', B, 10) + L('M66-20V-140', K, 14) + L('M66-20V-140', BR, 6) + L('M38-132Q66-156 96-126', K, 15) + L('M38-132Q66-156 96-126', '#8f97b3', 7))
def abbot(e, cap):
    top = at(-78, -96, .42, THINGS['nightcap']) if cap else L('M-104-86q26-18 52 0', '#7a3f1a', 9)
    return P('M-126 0V-104H-108V-46H112V-74H128V0H112V-14H-108V0Z', '#a8652c', 7) + P('M-108-40Q-104-66-78-64H-40V-40Z', W, 6) + C(-76, -66, 28, SKIN, 6) + eyes(-74, -66, 11, 7, e) + C(-74, -54, 6, '#e0906a', 4) + (L('M-82-46q8 6 16 0', K, 4) if e == 'shut' else C(-74, -44, 5, '#6e1420', 4)) + top + P('M-50-36C-46-92 60-100 112-66V-18H-50Z', R, 7) + L('M-20-70V-20M24-80V-20M68-78V-20', '#7c0d08', 5)
FACES = ('open', 'shut', 'blind')
for n, f, b in (('bride', bride, (-80, -206, 160, 216)), ('innkeeper', innkeeper, (-80, -190, 200, 200)), ('watchman', watchman, (-60, -206, 170, 216)), ('sailor', sailor, (-114, -190, 170, 200)), ('miller', miller, (-60, -196, 176, 206)), ('creditor', creditor, (-56, -216, 160, 232)), ('debtor', debtor, (-78, -222, 140, 232)), ('seller', seller, (-110, -214, 220, 222)), ('dwarf', dwarf, (-66, -230, 176, 242))):
    for e in FACES: S[f'{n}-{e}'] = b, (lambda f=f, e=e: f(e))
for cap in (0, 1):
    for e in FACES: S[f'abbot{"-cap" if cap else ""}-{e}'] = (-136, -150, 276, 158), (lambda e=e, cap=cap: abbot(e, cap))
for e in FACES:
    S[f'troll-{e}'] = (-158, -204, 316, 336), (lambda e=e: big(draw.troll(0, 0, 1), e, '#6fa356')); S[f'mother-{e}'] = (-168, -218, 350, 366), (lambda e=e: big(draw.mum(0, 0, 1), e, '#8f6fc0'))
S['doctor'] = (-20, -8, 416, 704), lambda: DOCTOR

# ---------------------------------------------------------------- what an effect puts on somebody
S['wings'] = (-150, -90, 300, 150), lambda: ''.join(at(0, 0, 1, P('M10 20C40-60 90-86 140-70C136-50 128-40 120-36C126-26 122-16 110-12C112-2 104 8 92 8C70 26 40 34 10 40Z', '#ffd21f', 7) + L('M44 10L104-44M50 20L98-14', K, 5), f) for f in (1, -1))
S['boulder'] = (-90, -100, 180, 116), lambda: P('M-78 0L-84-44L-46-88L20-92L74-56L80-8L40 8H-50Z', '#8f97b3', 8) + L('M-46-88L-30-48L-84-44M-30-48L34-40L74-56M34-40L40 8', '#5a6180', 5)
S['sacks'] = (-80, -120, 160, 132), lambda: at(-32, 0, .9, P('M-40 0C-52-40-44-62-30-66L-38-80H-4L-12-66C4-62 12-40 0 0Z', '#d9c391', 7) + L('M-36-66H-6', R, 5)) + at(56, 0, .9, P('M-40 0C-52-40-44-62-30-66L-38-80H-4L-12-66C4-62 12-40 0 0Z', '#d9c391', 7) + L('M-36-66H-6', B, 5)) + at(20, -52, .8, P('M-40 0C-52-40-44-62-30-66L-38-80H-4L-12-66C4-62 12-40 0 0Z', '#e8d6a8', 7) + L('M-36-66H-6', R, 5))
S['rays'] = (-90, -30, 180, 60), lambda: P('M12-6L88-26V26L12 8Z', '#ffd21f', 5, 'fill-opacity=".85"') + P('M-12-6L-88-26V26L-12 8Z', '#ffd21f', 5, 'fill-opacity=".85"')
S['hole'] = (-90, -24, 180, 48), lambda: E(0, 0, 82, 17, '#2a1608', 7) + L('M-92 2l-14-12M92 2l14-12M-40 18l-10 14M44 18l10 14', K, 6)
S['bag'] = (-60, -70, 120, 130), lambda: P('M-34-20C-60 20-50 54 0 54S60 20 34-20Z', '#a0531c', 7) + P('M-40-20H40L30-44H-30Z', '#7a3f1a', 7) + L('M-30-26H30', G, 7) + C(0, 16, 15, G, 5)
glove = P('M-6 40V-44Q-6-58 6-58T18-44V-8L52 2Q66 8 62 24L52 62V86H4V66L-28 34Q-38 20-26 14T-6 22Z', W, 9) + P('M0 78H56V98H0Z', B, 8)
S['cursor'] = (-44, -66, 116, 172), lambda: glove

# ---------------------------------------------------------------- the places
def river():
    o = mountains('#1d2f7a', '#56649e', '#2f7d3a') + moon(96, 70, 32).replace(N, '#1d2f7a') + stars([(180, 40), (330, 50), (540, 60), (420, 90), (260, 84)])
    return o + P('M130 450C150 400 180 372 240 352H372C430 372 456 400 474 450Z', '#1f74d0', 8) + L('M232 392q18-12 36 0M330 384q16-10 32 0M270 424q22-12 44 0M356 420q18-10 36 0', '#bfe4ff', 5) + at(40, 352, .9, scenes.pine()) + at(566, 350, 1, scenes.pine('#2f9a4a')) + at(76, 366, .7, scenes.oak())
def span(): return P('M-20 330C120 330 180 280 300 280S480 330 640 330V400C560 396 500 392 470 404C450 370 390 342 300 342S150 370 130 404C100 392 40 396-20 400Z', '#c9b083', 8) + L('M-20 318C120 318 180 266 300 266S480 318 640 318', K, 24) + L('M-20 318C120 318 180 266 300 266S480 318 640 318', '#f0dca8', 13) + L('M170 340l26-12M240 318l34-4M330 314l34 6M410 330l26 12M60 370h40M500 370h40', K, 5)
house = lambda x, w, h, c, r, y=262: P(f'M{x} {y}V{y - h}H{x + w}V{y}Z', c, 6) + P(f'M{x - 12} {y - h}L{x + w / 2} {y - h - 52}L{x + w + 12} {y - h}Z', r, 6) + P(f'M{x + w / 2 - 10} {y - h + 20}h20v24h-20Z', '#ffd21f', 5)
def square(): return P('M-20-20H640V300H-20Z', '#56b8f0', 0) + C(520, 60, 34, G, 7) + at(130, 66, .6, cloud(0, 0, 1)) + at(360, 50, .5, cloud(0, 0, 1)) + ''.join(house(*h) for h in ((-10, 92, 96, '#f0c987', R), (96, 74, 70, '#e88fae', B), (190, 90, 104, '#ffd772', '#2f9a4a'), (300, 72, 76, '#b9a2e0', R), (392, 96, 98, '#f0c987', B), (506, 100, 80, '#8fd0a8', R))) + P('M-20 256H640V460H-20Z', '#e8a04a', 7) + L('M40 300h50M150 286h40M260 304h60M400 288h50M520 306h44M90 350h60M300 360h70M470 352h60M60 408h50M220 414h70M420 410h60', '#b86f1e', 5) + L('M0 18Q150 60 300 22T600 20', K, 5) + ''.join(P(f'M{x} {y}h22l-11 26Z', c, 4) for x, y, c in ((40, 30, R), (92, 38, G), (146, 40, B), (204, 34, R), (262, 24, G), (322, 20, B), (384, 28, R), (444, 32, G), (506, 28, B)))
def cell():
    o = P('M0 0H600V440H0Z', '#8f97b3', 0) + ''.join(L(f'M0 {y}H600', '#5a6180', 5) for y in (54, 108, 162, 216, 270)) + ''.join(L(f'M{x} {y}v54', '#5a6180', 5) for x, y in ((60, 0), (180, 0), (460, 0), (120, 54), (540, 54), (40, 108), (440, 108), (520, 162), (90, 162), (30, 216), (200, 216), (480, 216), (570, 216)))
    o += P('M236 226V110Q300 24 364 110V226Z', '#1b2a6b', 12) + stars([(270, 110), (322, 96), (340, 160)]) + C(300, 150, 20, G, 5) + L('M300 70V226M236 160H364', K, 8) + L('M222 232H378', K, 20) + L('M222 232H378', '#d9d2bd', 10)
    return o + P('M0 306H600V440H0Z', '#a8652c', 8) + L('M90 306L50 440M220 306L200 440M380 306L396 440M510 306L548 440', K, 5) + P('M400 300V230H500V300M392 230H508V214H392Z', '#7a4a20', 7)
def pit():
    o = P('M0 0H600V440H0Z', '#3b2f58', 0) + P('M0 0H600V120Q540 90 500 130T400 80T300 120T190 76T90 130T0 90Z', '#241c3a', 7) + P('M0 320Q150 290 300 316T600 304V440H0Z', '#7d6a9c', 8) + L('M60 360h50M190 344h40M330 366h60M470 344h50M120 410h60M400 414h70', '#4a3b6b', 5)
    o += L('M150 330V90M450 330V90M130 92H470', K, 26) + L('M150 330V90M450 330V90M130 92H470', WOOD, 14) + L('M300 100V146', K, 6) + C(300, 170, 44, '#ffd21f55', 0) + P('M282 146H318V192H282Z', '#ffd21f', 6) + ''.join(P(f'M{x} {y}l12-18 14 10 4 16-16 10Z', c, 5) for x, y, c in ((40, 220, '#38d0c8'), (62, 180, '#ff6f91'), (520, 200, '#38d0c8'), (548, 240, G), (500, 158, '#ff6f91')))
    return o + P('M470 330Q520 262 580 306L610 340V360H470Z', '#5a4a7c', 7) + L('M500 330l20-14M540 326l16 8', K, 5)
def chart():
    """The western half of the map, with the fair where one can get at it, and nobody on the bridge."""
    (w, h), t = world(0); sh = sheet(1420, 930, 9); who = at(0, -58, .9, 'X').split('X')[0]; i = bridge().index(who)
    t = t.replace(bridge(), bridge()[:i]); assert who in bridge()
    t = t.replace('<g transform="translate(116 146) scale(', '<g opacity="0" transform="translate(116 146) scale(')
    return t + at(640, 716, .78, market()) + scenes.T(640, 758, 'the Fair', 32)
S['river'] = (0, 0, 600, 440), river; S['span'] = (0, 230, 600, 190), span; S['square'] = (0, 0, 600, 440), square; S['cell'] = (0, 0, 600, 440), cell; S['pit'] = (0, 0, 600, 440), pit; S['chart'] = (56, 140, 873, 640), chart

if __name__ == '__main__':
    out = Path(sys.argv[1]); only = sys.argv[2:]
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1500, 'height': 1300})
        for n, ((x, y, w, h), f) in S.items():
            if only and not any(n.startswith(o) for o in only): continue
            k = 2.1 if n != 'cursor' and n != 'doctor' else .42 if n == 'cursor' else 1; k = 1.9 if w == 873 else k
            g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT})}}</style><body style="margin:0;background:none"><b style="font-family:B;position:absolute;left:-99px">x</b>{INK}<svg id="x" viewBox="{x} {y} {w} {h}" width="{round(w * k)}" height="{round(h * k)}" style="display:block;{"" if n == "cursor" else "filter:url(#ink)"}" stroke-linejoin="round" stroke-linecap="round">{f()}</svg>'); g.evaluate('document.fonts.ready')
            im = Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))); im.save(out / f'open-{n}.{"png" if n == "cursor" else "webp"}', **({} if n == 'cursor' else dict(quality=86, method=5)))
        b.close()
