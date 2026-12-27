"""What nobody needs, what goes wrong in the pot, two heads, and the scribbles in the books: python3 more.py [name...]"""
import io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import draw
from draw import K, W, G, R, B, INK, PICA, s, T
from scenes import P, L, C, at
from east import E
OUT = Path(__file__).parent / '../../public/art'
S = {}; BOX = (-112, -118, 224, 224)
def thing(n, t): S['thing-' + n] = BOX, 300, t
gr = '#3f9a3a'
thing('turnip', P('M-70 0C-70-50 70-50 70 0C70 44 30 60 6 96C-24 60-70 44-70 0Z', '#e9d9f2', 8) + P('M-68-10C-60-52 60-52 68-10C40-24-40-24-68-10Z', '#a04ab0', 7) + P('M0-40C-50-60-56-96-40-104C-20-100-6-70 0-40C-8-84 6-112 20-112C32-96 20-66 0-40C24-76 56-84 66-72C60-54 30-42 0-40Z', gr, 7) + L('M-40 26h22M20 40h20', K, 5))
thing('fishbone', L('M-60 0H60', K, 20) + ''.join(L(f'M{x} {-h}Q{x + 12} 0 {x} {h}', K, 17) for x, h in ((-30, 36), (0, 42), (30, 36))) + L('M-60 0H60', W, 8) + ''.join(L(f'M{x} {-h}Q{x + 12} 0 {x} {h}', W, 6) for x, h in ((-30, 36), (0, 42), (30, 36))) + P('M56-36C96-34 104 0 104 4C96 30 72 38 56 34Q48 0 56-36Z', W, 8) + C(80, -8, 7, K, 0) + P('M-60 0L-102-38L-88 0L-102 38Z', W, 8))
thing('spoon', P('M-74 66L10-12L28 6L-56 84Q-74 90-74 66Z', '#c9d2ea', 8) + P('M4-6C-10-60 50-108 84-84C108-50 60 10 22 6Z', '#c9d2ea', 8) + L('M34-26C36-54 56-70 74-68', '#fff', 8))
thing('button', C(0, 0, 78, '#c0160e', 9) + C(0, 0, 54, '#e0322a', 6) + ''.join(C(x, y, 11, K, 0) for x in (-20, 20) for y in (-20, 20)) + L('M-20-20L20 20M20-20L-20 20', W, 6))
thing('onion', P('M0-60C10-40 78-24 78 26C78 70 40 84 0 84S-78 70-78 26C-78-24-10-40 0-60Z', '#d98a2a', 8) + L('M0-50C-40-14-46 40-18 82M0-50C40-14 46 40 18 82M0-50V82', '#8a4a10', 5) + L('M0-58C-6-84-20-92-26-108M0-58C4-84 10-96 4-112M0-58C10-80 24-88 34-100', K, 8) + L('M-14 84l-8 16M0 84v18M14 84l8 16', K, 5))
thing('egg', P('M0-84C46-84 74-10 74 26C74 68 40 86 0 86S-74 68-74 26C-74-10-46-84 0-84Z', W, 8) + ''.join(C(x, y, r, '#4a9ab0', 0) for x, y, r in ((-30, 10, 10), (20, -34, 8), (34, 30, 12), (-8, 54, 9), (-38, -24, 6), (6, 6, 6))) + L('M-26-40C-16-60-6-64 2-66', '#fff', 8))
thing('horseshoe', P('M-78 84C-110-120 110-120 78 84H36C74-70-74-70-36 84Z', '#8f97b3', 9) + ''.join(P(f'M{x - 6} {y - 7}h12v14h-12Z', K, 0) for x, y in ((-66, 40), (-68, -6), (-44, -48), (0, -66), (44, -48), (68, -6), (66, 40))))
thing('mousetrap', P('M-92-20L60-60L96 36L-56 80Z', '#d9a05a', 8) + L('M-66 4L58-30M-54 40L72 4', '#a86f2c', 5) + L('M-30-30L-54 54L44 28L66-52', K, 14) + L('M-30-30L-54 54L44 28L66-52', '#c9d2ea', 6) + P('M-10 2L30-14L36 14Z', '#ffc81f', 6) + L('M8 26c14-8 22-10 30-4', K, 6))
thing('key', C(-46, -46, 38, G, 9) + C(-46, -46, 16, W, 8) + P('M-26-14L-12-28L80 64L66 78Z', G, 8) + P('M38 50L22 66L36 80L52 64Z', G, 7) + P('M62 74L46 90L60 104L76 88Z', G, 7))
thing('moustache', P('M0-8C-14-40-54-34-66-6C-76 16-94 14-102-2C-108 40-62 58-34 44C-14 34-4 18 0 6C4 18 14 34 34 44C62 58 108 40 102-2C94 14 76 16 66-6C54-34 14-40 0-8Z', '#4a260c', 8) + L('M-24 4C-34 20-54 30-74 28M24 4C34 20 54 30 74 28', '#a86f2c', 5) + L('M-6-14L-60-66M6-14L60-66', '#c0a070', 4))
thing('cheese', P('M-92 24L44-62L92 0V56H-92Z', '#ffc81f', 9) + L('M-92 24L92 0', K, 6) + ''.join(C(x, y, r, '#d98a00', 5) for x, y, r in ((-44, 40, 11), (14, 30, 14), (62, 28, 9), (28, -28, 9))))
thing('pretzel', L('M-8 74C-70 40-104-20-62-54C-20-80 10-30-2 10C-10 40-40 60-64 66M8 74C70 40 104-20 62-54C20-80-10-30 2 10C10 40 40 60 64 66', K, 34) + L('M-8 74C-70 40-104-20-62-54C-20-80 10-30-2 10C-10 40-40 60-64 66M8 74C70 40 104-20 62-54C20-80-10-30 2 10C10 40 40 60 64 66', '#b5651d', 19) + ''.join(C(x, y, 5, W, 0) for x, y in ((-68, -36), (-40, -54), (66, -38), (42, -54), (-72, 4), (72, 6), (-40, 48), (42, 48), (0, 22))))

# ---- the doctor's head is his own: hood, gold rim, bone beak, red eye, taken from the big drawing and inked thicker
import re
_tags = re.findall(r'<[^>]+>', draw.DOCTOR); _head = [x for x in _tags if x.startswith(('<path', '<circle'))]
_from = next(k for k, x in enumerate(_head) if 'M250 262C204 272' in x)
thick = lambda x, q=1.75: re.sub(r'stroke-width="?([\d.]+)"?', lambda m: f'stroke-width="{float(m[1]) * q:.1f}"', x)
bust = lambda q=1.75: ''.join(thick(x, q) for x in _head[_from:])
def recolour(x, **k):
    for a, b in k.items(): x = x.replace('#' + a[1:], b)
    return x
HEAD = (118, 106, 252, 284)
S['doc-head'] = HEAD, 440, bust()
S['doc-soot'] = HEAD, 440, recolour(bust(), c1b3f9a='#26242c', cf0ddb0='#4a4442', ce0a100='#6a6058', cb3130c='#fff', cffd34d='#fff') + C(234, 206, 7, K, 0) + L('M170 150q-16-16 0-30M330 180q18-12 4-28M356 236q16-14 2-28', '#7a7a86', 8)
S['doc-unseen'] = HEAD, 440, '<g fill="none" stroke-dasharray="3 15" opacity=".85">' + re.sub(r'fill="?#[0-9a-f]+"?', 'fill="none"', re.sub(r'stroke="?#[0-9a-f]+"?', f'stroke="{B}"', ''.join(x for x in _head[_from:] if 'circle' not in x and 'M182 206' not in x and 'M190 312' not in x))) + '</g>' + C(234, 206, 20, G, 7) + C(234, 206, 11, R, 5)
# ---- and here he walks, with his bag, and with her: his head, large, on short legs. The legs are a piece of their own
S['walk-body'] = (-150, -196, 300, 330), 330, at(-186, -150, .088, draw.PICA) + P('M-66 0C-84 50-94 84-100 112Q-78 124-58 112Q-36 126-12 114Q14 126 38 112Q60 122 78 108C66 80 58 44 48 0Z', '#1d120a', 8) + P('M-66 0C-84 50-94 84-100 112Q-78 124-58 112L-26 6ZM48 0C58 44 66 80 78 108Q60 122 38 112L14 6Z', B, 7) + P('M-14 4L-26 112Q-12 118-4 116L4 4Z', R, 5) + f'<g transform="translate(168 -262) scale(-.72 .72)">{bust(1.9)}</g>' + P('M44 34C66 40 82 56 88 76L70 86C60 70 50 62 36 58Z', B, 7) + L('M66 82h38M70 82q14-20 30 0', K, 7) + P('M54 84H120V128H54Z', '#a8552a', 7) + P('M80 94h14v12H80Z', G, 5)
S['walk-leg'] = (-30, -8, 76, 84), 90, L('M0 0V44', K, 17) + P('M-16 40H14C16 52 40 50 42 66V72H-16Z', '#7a2d12', 7)

# ---- what goes wrong in the pot
star = lambda n, a, b, c, w, o=.0: P('M' + 'L'.join(f'{(a if i % 2 else b) * __import__("math").sin(i * 3.14159 / n + o):.0f} {-(a if i % 2 else b) * __import__("math").cos(i * 3.14159 / n + o):.0f}' for i in range(2 * n)) + 'Z', c, w)
S['fizz-burst'] = (-160, -160, 320, 320), 480, star(12, 92, 150, '#e8281a', 9) + star(11, 66, 112, '#ff9a1a', 7, .2) + star(9, 34, 70, '#ffe23a', 6, .1)
S['fizz-smoke'] = (-150, -140, 300, 280), 440, ''.join(C(x, y, r, c, 8) for x, y, r, c in ((-70, 40, 54, '#b9bfd6'), (66, 46, 58, '#b9bfd6'), (-54, -36, 58, '#dfe3f0'), (58, -40, 56, '#dfe3f0'), (0, 8, 76, '#fff'), (4, -78, 48, '#fff'))) + L('M-30 0c12-22 44-18 40 6c-4 16-24 12-20 0M36-70c10-10 28-4 24 10', '#8f97b3', 7)
S['fizz-foam'] = (-190, -60, 380, 330), 560, P('M-160-6C-176-50-120-60-96-34C-80-66-30-60-16-34C0-64 52-62 62-32C86-60 150-54 156-8C190 10 178 60 164 90C160 130 150 190 136 230C120 256 100 240 104 204C108 160 96 120 78 96C70 130 66 150 50 150S28 120 24 92C0 120-8 180-22 200C-40 214-54 196-54 160C-56 130-66 110-80 96C-96 130-92 190-108 238C-130 260-146 236-146 196C-150 140-190 60-160-6Z', '#5fd02e', 9) + ''.join(C(x, y, r, '#c9ff7a', 5) for x, y, r in ((-110, 10, 18), (-40, 0, 14), (30, 14, 20), (104, 8, 15), (-116, 120, 12), (122, 130, 12), (-36, 130, 9)))
S['fizz-legs'] = (-62, -6, 124, 96), 180, L('M-20 0C-20 30-34 34-30 62M20 0C20 30 40 30 34 60', K, 11) + P('M-54 78C-52 60-20 58-16 78Z', R, 7) + P('M16 76C18 56 54 58 56 76Z', R, 7)
S['fizz-stone'] = (-90, -100, 180, 116), 300, P('M-78 0L-84-44L-46-88L20-92L74-56L80-8L40 8H-50Z', '#8f97b3', 8) + L('M-46-88L-30-48L-84-44M-30-48L34-40L74-56M34-40L40 8', '#5a6180', 5)
# ---- a hand in a glove
S['cursor'] = (-44, -66, 116, 172), 49, P('M-6 40V-44Q-6-58 6-58T18-44V-8L52 2Q66 8 62 24L52 62V86H4V66L-28 34Q-38 20-26 14T-6 22Z', W, 9) + P('M0 78H56V98H0Z', B, 8)

# ---- scribbles in the margin, in brown ink
q = '#6b2d12'; ln = lambda d, w=6: L(d, q, w); ci = lambda x, y, r, w=6: f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{q}" stroke-width="{w}"/>'
def doodle(n, t, box=(0, 0, 400, 260)): S['doodle-' + n] = box, round(box[2] * 1.5), t
doodle('wings', ln('M200 120C160 40 60 20 14 60C40 66 40 84 30 100C60 90 70 110 66 128C100 112 120 130 124 148C150 128 180 130 200 150C220 130 250 128 276 148C280 130 300 112 334 128C330 110 340 90 370 100C360 84 360 66 386 60C340 20 240 40 200 120') + ln('M200 120L30 62M200 124L68 126M200 130L126 146M200 120L370 62M200 124L332 126M200 130L274 146', 4) + ci(200, 104, 16) + ln('M200 120V190M200 190l-22 44M200 190l22 44M200 150l-30 18M200 150l30 18') + ln('M150 244H250', 4) + ln('M186 210c-30 0-40 20-70 16', 3))
doodle('pecker', ln('M150 230C120 180 130 110 170 90C160 50 200 30 230 50C250 40 262 24 270 30C262 44 256 54 252 64L330 84L250 92C250 130 230 200 200 232') + ci(222, 66, 7) + ln('M170 100C190 130 190 180 176 220M330 84c30 4 40-10 60 4', 4) + ln('M60 20V250M90 20V250M60 80q14 10 30 0M60 150q14 10 30 0', 5) + ln('M330 84c-60 12-120 20-150-10', 3))
doodle('list', ln('M90 24H300L316 40V236H90ZM300 24V40H316', 5) + ''.join(ln(f'M116 {y}h14v14h-14ZM146 {y + 8}q14-10 28 0t28 0t28 0', 4) for y in (56, 92, 128, 164, 200)) + ln('M112 62l10 10l14-22M112 134l10 10l14-22', 6))
doodle('man', ci(200, 130, 116, 5) + ln('M96 40H304V244H96Z', 5) + at(97, 28, .098, PICA) + ln('M200 130L96 84M200 130L304 84M200 130L92 146M200 130L308 146', 4))
doodle('smile', ln('M110 250C110 170 130 160 170 154V130M230 130V154C270 160 290 170 290 250', 6) + ln('M150 80C146 20 254 20 250 80C252 130 230 148 200 148S148 130 150 80Z') + ln('M150 80C120 130 140 180 130 220M250 80C280 130 260 180 270 220', 5) + ln('M174 80q8-8 16 0M212 80q8-8 16 0M200 84v22M182 122q18 8 34-4') + ln('M300 60q30-20 60 0M330 90q20-10 40 0', 4))
doodle('horse', ln('M120 230V150C110 110 160 100 200 110C230 60 260 40 300 40L330 84L316 100L286 88C280 130 280 150 276 230M150 230V170M246 230V176M120 150C90 140 80 180 84 210') + ci(296, 62, 4) + ln('M90 236H310', 8) + ln('M130 240V256H280V240', 5) + ln('M330 180q20-14 40 0M330 200q20-14 40 0', 4))
doodle('onion', ln('M200 60C210 80 280 100 280 160S230 236 200 236S120 220 120 160S190 80 200 60C196 40 180 30 176 16M200 60C204 40 214 34 212 14M200 60C216 42 230 40 240 26') + ln('M200 64C160 100 150 180 184 234M200 64C240 100 250 180 216 234', 4) + ln('M60 90l24 20M50 150h30M340 90l-24 20M350 150h-30') + ln('M320 30l-10 16h20l-12 18', 5))
doodle('tooth', at(150, 160, .62, T['tooth'].replace(W, '#f8e6b4').replace(K, q)) + ln('M250 220V60M250 60l-16 26M250 60l16 26M300 220V100M300 100l-14 22M300 100l14 22') + ln('M60 246H350', 5) + ln('M330 40q14-10 28 0t28 0M330 60q14-10 28 0', 4))
doodle('water', ''.join(ln(f'M{40 + i * 14} {60 + i * 34}c40-40 70 30 110 0s70 30 110-4s50 10 70 0', 5) for i in range(4)) + ln('M290 70c30-30 70 0 50 26c-14 18-40 6-32-10c4-10 18-8 18 2', 5) + ln('M60 30L90 10L120 30', 5))
doodle('boat', ln('M60 170C120 210 280 210 340 170L320 220C260 240 140 240 80 220Z') + ln('M200 176V40M200 48C260 60 290 100 296 150H200M200 60C160 80 130 110 124 150H200', 5) + ln('M30 226q20-14 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0', 4) + ci(230, 110, 12, 4))
doodle('canary', ln('M120 160C110 110 150 80 190 90C200 60 240 60 250 84L276 92L252 104C256 150 220 190 170 184C150 200 120 220 90 226C100 200 110 180 120 160') + ci(232, 84, 5) + ln('M176 186v34M200 180v34M160 222h30M186 216h30M150 130c20-4 40 4 50 24', 5) + ln('M290 60c20-10 30-30 28-46M300 90c26-4 40-14 50-28', 4) + ln('M60 244H330', 7))
doodle('crown', ln('M110 180L90 60L150 120L200 40L250 120L310 60L290 180ZM110 200H290') + ci(200, 150, 10) + ln('M120 230C160 210 240 210 280 230M170 246q30 10 60 0', 5))
doodle('half', ln('M120 20V240M180 20V130M120 50H180M120 90H180M120 130H180M120 170h26M120 210h14') + ln('M250 60h90l-16 60h-20M240 160q14-12 28 0t28 0t28 0M240 190q14-12 28 0t28 0', 5) + ln('M196 10l-10 20l14 16l-12 20l14 20l-12 20l12 18l-10 20', 4))
doodle('bell', ln('M140 190C160 170 150 60 200 56C250 60 240 170 260 190ZM200 56V34') + ci(200, 206, 12) + ln('M100 90c-20 20-20 50 0 70M80 70c-30 30-30 80 0 110M300 90c20 20 20 50 0 70M320 70c30 30 30 80 0 110', 5) + ln('M180 120q8-8 16 0M208 120q8-8 16 0M190 146c4 8 16 8 20 0', 5))
doodle('ear', ln('M150 220C110 200 90 130 120 80C150 30 250 30 260 100C264 140 220 150 214 180C210 220 180 236 150 220M140 110C160 70 220 70 224 110C226 130 190 130 186 150', 6) + ln('M290 90c20 20 20 50 0 70M320 70c30 30 30 80 0 110M350 50c40 40 40 110 0 150', 5))
doodle('mouse', ln('M100 180C90 120 160 90 220 110C250 90 290 110 280 130C310 140 320 160 330 170C300 190 200 200 100 180C60 180 50 220 20 210') + ci(262, 112, 16) + ci(300, 154, 4) + ln('M330 170l24-8M330 172l24 6M150 188v14M240 190v12', 4) + ln('M60 236H350', 5))

# ---- songs about nothing at all: the picture tries very hard to mean something
J = {n[6:]: S[n][2] for n in S if n.startswith('thing-')}
hills = lambda a, b: P('M0 250C90 190 180 200 260 236C340 190 440 190 560 246V360H0Z', a, 6) + P('M0 300C120 262 240 276 330 292C420 270 500 276 560 296V360H0Z', b, 6)
sun = lambda x=390, y=100: C(x, y, 38, G, 7) + ''.join(L(f'M{x + 52 * __import__("math").cos(a):.0f} {y + 52 * __import__("math").sin(a):.0f}L{x + 72 * __import__("math").cos(a):.0f} {y + 72 * __import__("math").sin(a):.0f}', G, 8) for a in [k * .785 for k in range(8)])
DAY, DUSK, NIGHT = '#4ab0f0', '#f07a3a', '#14235c'; night = draw.moon(396, 96) + draw.stars([(200, 60), (290, 50), (446, 140), (330, 120), (150, 130)])
wave = lambda y, c: P(f'M0 {y}' + 'q28-20 56 0' * 10 + 'V360H0Z', c, 6)
face = lambda x, y: C(x - 12, y, 6, W, 3) + C(x + 12, y, 6, W, 3) + C(x - 11, y + 1, 2.5, K, 0) + C(x + 13, y + 1, 2.5, K, 0)
SC = {'turnip': (DAY, sun() + hills('#5fc04a', '#3f9a3a') + at(270, 214, 1.0, J['turnip']) + L('M200 300h140', '#7a4a1c', 12)), 'fishbone': ('#2a86d8', wave(150, '#1f74d0') + wave(230, '#1a5cb0') + at(280, 190, 1.15, J['fishbone']) + ''.join(C(x, y, r, '#bfe4ff', 4) for x, y, r in ((400, 110, 9), (416, 82, 6), (394, 60, 12)))),
  'spoon': (NIGHT, night + hills('#3a4a8a', '#27345f') + at(270, 200, 1.25, J['spoon'])), 'button': (DUSK, sun(280, 170) + hills('#8a3a7a', '#5b2a6e') + at(280, 170, .8, J['button'])),
  'onion': (DAY, hills('#ffd772', '#e8a04a') + at(280, 200, 1.1, J['onion']) + ''.join(P(f'M{x} {y}c-8 14-8 22 0 24c8-2 8-10 0-24Z', '#4ab0f0', 4) for x, y in ((180, 150), (200, 200), (370, 150), (386, 204)))), 'egg': (NIGHT, night + hills('#3a4a8a', '#27345f') + at(270, 200, 1.0, J['egg']) + P('M180 262C210 240 330 240 360 262L330 300H210Z', '#a86f2c', 7) + L('M186 268l150 22M352 266l-140 26M220 250l100 46', K, 4)),
  'horseshoe': (DUSK, hills('#c0562a', '#7a3b1a') + at(280, 150, 1.0, J['horseshoe']) + L('M150 320q20-30 40 0M230 330q20-30 40 0M310 320q20-30 40 0M390 330q20-30 40 0', K, 8)), 'mousetrap': ('#6a3d18', L('M70 90H500M70 170H500M70 250H500', '#4a260c', 6) + at(280, 210, 1.3, J['mousetrap'])),
  'key': (DAY, sun(420, 70) + P('M120 330V120Q180 70 240 120V330Z', '#a8652c', 8) + C(180, 220, 14, K, 0) + L('M180 226V256', K, 12) + at(350, 210, 1.1, J['key'])), 'moustache': (DUSK, hills('#8a3a7a', '#5b2a6e') + C(280, 150, 96, '#ffd9b0', 8) + C(246, 126, 15, W, 6) + C(314, 126, 15, W, 6) + C(250, 128, 6, K, 0) + C(310, 128, 6, K, 0) + C(280, 156, 15, '#e0906a', 5) + at(280, 196, .8, J['moustache'])),
  'cheese': (NIGHT, draw.stars([(200, 60), (290, 50), (446, 140), (150, 130)]) + hills('#3a4a8a', '#27345f') + at(290, 130, 1.0, J['cheese'])), 'pretzel': (DAY, sun() + hills('#5fc04a', '#3f9a3a') + at(270, 190, 1.15, J['pretzel']))}
for n, (sky, inner) in SC.items(): S[f'song-{n}-0'] = (36, -4, 490, 352), 760, draw.window(inner, 0, sky) + draw.pica(398, 150, .075)

# ---- what is only there to be sold
def good(n, d): S['good-' + n] = BOX, 260, d
good('herbs', ''.join(L(f'M0 60C{x // 2} 10 {x} -30 {x * 1.3:.0f} -76', '#2f7a2a', 8) + ''.join(P(f'M{x * k:.0f} {y}c-15-16-13-40 0-56c13 16 15 40 0 56Z', c, 5) for k, y, c in ((.45, 6, '#4fb83f'), (.85, -26, '#6fd04a'), (1.25, -58, '#4fb83f'))) for x in (-52, -18, 18, 52)) + P('M-26 44H26L18 72H-18Z', R, 7) + L('M-14 72l-16 30M0 72v32M14 72l16 30', '#2f7a2a', 8))
good('honey', P('M-62-34C-84 0-84 60-54 92H54C84 60 84 0 62-34Z', '#ffb01f', 9) + P('M-58-30C-40-10-34 26-20 8C-8-8 0 40 14 10C26-10 40 14 58-30Z', '#e07a00', 6) + P('M-70-62H70V-30H-70Z', W, 8) + L('M-42 40H42', W, 26) + L('M-30 40h60', K, 5) + L('M20-60L52-108', '#8a4a10', 12))
good('pepper', P('M-74 88C-96 20-50-20-30-40H30C50-20 96 20 74 88Z', '#c98a4a', 9) + P('M-44-76C-20-60 20-60 44-76L30-40H-30Z', '#e0aa6a', 8) + L('M-34-40H34', R, 11) + ''.join(C(x, y, 7, K, 0) for x, y in ((-34, 40), (-8, 56), (22, 34), (40, 62), (4, 16), (-46, 68), (78, 96), (96, 88), (88, 76))))
good('thimble', P('M-58 78L-42-50C-38-90 38-90 42-50L58 78Z', '#cfd8f2', 9) + P('M-66 66H66V90H-66Z', '#aab6da', 8) + ''.join(C(x, y, 5, '#5a6180', 0) for y in (-46, -20, 6, 32) for x in (-26, -6, 14, 32)) + L('M-32 50L-22-40', '#fff', 8))
good('saffron', P('M-60-20H60L48 90H-48Z', '#7a3ac0', 9) + P('M-68-44H68V-18H-68Z', G, 8) + ''.join(L(f'M{x} -44C{x - 6} -70 {x + 10} -84 {x + 2} -108', c, 8) for x, c in ((-40, '#e8281a'), (-22, '#ff7a1a'), (-4, '#e8281a'), (16, '#ff7a1a'), (36, '#e8281a'))) + P('M-20 20L0 0L20 20L0 44Z', G, 5))
good('pearl', P('M-98 6C-80-50 80-50 98 6C70-12-70-12-98 6Z', '#f07aa8', 9) + P('M-98 10C-90 92 90 92 98 10C70 34-70 34-98 10Z', '#d24f86', 9) + C(0, 0, 44, '#fff', 8) + L('M-18-14q8-14 22-14', '#bfe4ff', 9) + L('M20 18l12 6M24 8l12 0', K, 4))
S['coin'] = (-60, -60, 120, 120), 160, C(0, 0, 50, '#ffc81f', 9) + C(0, 0, 33, '#ffe27a', 5) + L('M-10-16H8q12 0 12 9t-12 9H-6M-10 2H10M-4-16V20', '#b36a00', 7)
S['purse'] = BOX, 260, P('M-40-46C-96-6-104 92-44 96H44C104 92 96-6 40-46Z', '#c0160e', 9) + P('M-58-84C-30-70-20-92 0-78C20-92 30-70 58-84L40-44H-40Z', '#e8322a', 8) + L('M-42-44H42', G, 13) + C(0, 34, 34, '#ffc81f', 8) + C(0, 34, 20, '#ffe27a', 5) + L('M42-44c22 6 24 24 16 40', G, 7)

# ---- songs about what a thing does. The second picture is the same one, once he has understood it
import east
A = lambda x, y, z, n, m=1: at(x, y, z, {**east.T, **T}[n], m); note = lambda x, y, c=W: L(f'M{x} {y}V{y - 34}l20-6V{y - 6}', c, 7) + C(x - 6, y, 8, c, 4) + C(x + 14, y - 6, 8, c, 4)
wall = lambda c, d: P('M0 0H560V360H0Z', c, 0) + L('M0 90H560M0 180H560M0 270H560M120 0V90M300 90V180M160 180V270M420 180V270M380 0V90', d, 5)
glow = lambda x, y, r: f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{G}" stroke-width="9" stroke-dasharray="15 12"/>'
floor = P('M0 290H560V360H0Z', '#a8652c', 6)
DO = {
 'glasses': ('#8f97b3', lambda v: wall('#8f97b3', '#5a6180') + P('M330 90H440V210H330Z', DAY, 8) + L('M385 90V210M330 150H440', K, 7) + A(210, 190, 1.05, 'glasses') + floor + L('M356 126q10-14 20 0q10-14 20 0', K, 7) + (glow(376, 124, 44) if v else '')),
 'nightcap': (NIGHT, lambda v: night + P('M60 360L270 210L480 360Z', '#b3130c', 8) + L('M120 330L420 330M190 280L350 280', K, 5) + A(270, 170, .95, 'nightcap') + (''.join(L(f'M{x} {y}h{z}l-{z} {z}h{z}', W, 7) for x, y, z in ((330, 70, 18), (366, 36, 26), (196, 60, 14))) if v else L('M150 300l-14 40M170 296l6 40', K, 9))),
 'feather': (DAY, lambda v: sun() + hills('#5fc04a', '#3f9a3a') + P('M140 330V170L176 110L212 170V330Z', '#d9d2c2', 8) + L('M176 110V78M162 92H190', K, 7) + (L('M90 300C120 200 150 60 250 90', W, 6) + A(300, 110, .8, 'feather') if v else A(330, 250, .95, 'feather'))),
 'tooth': ('#c98a4a', lambda v: wall('#c98a4a', '#8a5a24') + floor + at(290, 180 if v else 214, 1, P('M-80-110H80V70H-80Z', '#7a3b1a', 8) + L('M0-110V70M-14-20v14M14-20v14', K, 7)) + A(290, 300, .5, 'tooth') + (L('M170 280V200M170 200l-14 20M170 200l14 20M410 280V200M410 200l-14 20M410 200l14 20', G, 9) if v else '')),
 'pipe': ('#2a8a7a', lambda v: P('M0 250q28-20 56 0q28-20 56 0q28-20 56 0q28-20 56 0q28-20 56 0q28-20 56 0q28-20 56 0q28-20 56 0q28-20 56 0q28-20 56 0V360H0Z', '#1f74d0', 6) + L('M90 280V130M112 290V160M440 290V120', '#2f6a20', 9) + A(280, 180, 1.15, 'pipe') + (note(360, 110) + note(410, 160) + note(170, 100) if v else '')),
 'slipper': ('#e05a8a', lambda v: wall('#e05a8a', '#a8306a') + floor + A(250, 210, 1.15, 'slipper') + (note(110, 130) + note(420, 110) + L('M92 80L134 140M402 60L444 120', G, 10) if v else L('M160 300h200', K, 5))),
 'knob': ('#5b3aa8', lambda v: wall('#5b3aa8', '#3a2280') + floor + (P('M190 60H350V290H190Z', '#ffe27a', 9) + P('M350 60L430 96V326L350 290Z', '#a8652c', 9) + A(400, 200, .42, 'knob') if v else L('M190 290V60H350V290', '#8a6ad8', 6) + A(270, 190, 1.0, 'knob'))),
 'joke': (DUSK, lambda v: hills('#8a3a7a', '#5b2a6e') + A(280, 170, 1.1, 'joke') + (L('M120 120q20 30 40 0M110 100h12M158 100h12M390 100q20 30 40 0M380 80h12M428 80h12', K, 9) + L('M100 170l-20 14M180 170l20 14M370 150l-20 14M450 150l20 14', W, 7) if v else '')),
 'gloves': ('#4aa0b0', lambda v: wall('#4aa0b0', '#2a6a7a') + floor + A(280, 180, 1.15, 'gloves') + (''.join(P(f'M{x} {y}C{x - 40} {y - 26} {x - 18} {y - 54} {x} {y - 34}C{x + 18} {y - 54} {x + 40} {y - 26} {x} {y}Z', '#ff4a5a', 6) for x, y in ((130, 130), (430, 150), (150, 250))) if v else '')),
 'leg': ('#b3283a', lambda v: wall('#b3283a', '#7a1626') + floor + (A(230, 180, .9, 'leg') + A(360, 180, .9, 'leg', -1) + note(300, 90) + note(140, 110) + L('M190 300q20-14 40 0M330 300q20-14 40 0', W, 7) if v else P('M120 140H330V166H120Z', '#a8652c', 8) + L('M146 166V290M300 166V290', K, 16) + L('M146 166V290M300 166V290', '#a8652c', 7) + A(420, 200, .9, 'leg'))),
 'toast': ('#c9d2ea', lambda v: wall('#c9d2ea', '#8f97b3') + floor + A(280, 190, 1.1, 'toast') + (''.join(P(f'M{x} {y}C{x - 34} {y - 40} {x} {y - 60} {x - 4} {y - 96}C{x + 40} {y - 60} {x + 36} {y - 30} {x} {y}Z', c, 6) for x, y, c in ((170, 290, '#e8281a'), (230, 300, '#ff9a1a'), (330, 300, '#e8281a'), (390, 290, '#ff9a1a'))) if v else L('M250 80c-12-14 12-22 0-40M300 80c-12-14 12-22 0-40', '#5a6180', 7))),
 'pocket': (NIGHT, lambda v: (P('M0 0H560V360H0Z', '#ffd772', 0) + floor + A(280, 200, 1.1, 'pocket') + draw.stars([(230, 180), (290, 210), (330, 160)]) + ''.join(P(f'M{x} {y - 22}L{x + 7} {y - 7}L{x + 22} {y}L{x + 7} {y + 7}L{x} {y + 22}L{x - 7} {y + 7}L{x - 22} {y}L{x - 7} {y - 7}Z', '#fff', 5) for x, y in ((130, 110), (190, 70), (400, 90), (440, 210), (110, 230))) if v else night + hills('#3a4a8a', '#27345f') + A(280, 200, 1.1, 'pocket')))}
for n, (sky, d) in DO.items():
    for v in (0, 1): S[f'song-{n}-{v}'] = (36, -4, 490, 352), 760, draw.window(d(v), v, sky) + draw.pica(398, 150, .075)

# ---- Pica has shut her eyes, and nobody can make her open them
import re
shut = re.sub(r'<circle cx="1076" cy="500".*?/><circle cx="1108".*?/><circle cx="1120".*?/>', '<circle cx="1076" cy="500" r="82" fill="#33405f" stroke="#1d120a" stroke-width="18"/><path d="M1000 512Q1076 580 1152 512" fill="none" stroke="#fff4d6" stroke-width="20"/>', PICA); assert shut != PICA
S['pica-asleep'] = (570, 150, 960, 1790), 300, shut

if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1100, 'height': 1000})
        S['thing-boot'] = BOX, 300, T['boot']
        for n, ((x, y, w, h), pw, t) in S.items():
            if len(sys.argv) > 1 and not any(n.startswith(a) for a in sys.argv[1:]): continue
            g.set_content(f'<body style="margin:0;background:none">{INK}<svg id="x" viewBox="{x} {y} {w} {h}" width="{pw}" height="{round(pw * h / w)}" style="display:block;{"" if n == "cursor" else "filter:url(#ink)"}" stroke-linejoin="round" stroke-linecap="round">{t}</svg>')
            im = Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))); im.save(OUT / 'cursor.png') if n == 'cursor' else im.save(OUT / f'{n}.webp', quality=87, method=5)
        b.close()
