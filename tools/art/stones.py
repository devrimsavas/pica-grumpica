"""The eight stones with their silly signs, and the places they have fallen into: python3 stones.py [name...]"""
import io, math, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import draw, east, more, scenes
from draw import K, W, R, B, G, N, INK, PICA, DOCTOR, s, pica, moon, stars, mouse
from scenes import P, L, C, at, FONT, oak, pine
from east import E, rot, SKIN, WOOD
OUT = Path(__file__).parent / '../../public/art'
S = {}; FULL = (0, 0, 600, 440); ALL = {**draw.T, **east.T, **more.T, **more.J}
SKY, GRASS, DARKG = '#4ab0f0', '#5fc04a', '#2f8a35'
word = lambda x, y, t, z, c=G, r=0: f'<text x="{x}" y="{y}" text-anchor="middle" font-family="B" font-size="{z}" fill="{c}" stroke="{K}" stroke-width="{z // 6}" paint-order="stroke" transform="rotate({r} {x} {y})">{t}</text>'

# ---------------------------------------------------------------- the stones: every one cut differently, and what somebody has scratched into it
CUT = ['M-70-52L-20-88L52-70L88-14L66 58L8 88L-58 66L-88 6Z', 'M-44-80L36-86L84-34L78 38L30 84L-40 80L-86 28L-80-38Z', 'M0-92L62-60L90 4L58 70L-6 90L-66 62L-90-8L-54-66Z', 'M-60-70L14-90L74-54L90 20L44 80L-30 88L-84 44L-88-24Z']
def stone(k, base, light, dark, sign):
    d = CUT[k % 4]; p = [tuple(map(float, q.replace('-', ' -').split())) for q in d[1:-1].split('L')]; m = len(p)
    face = ''.join(P(f'M{p[i][0]} {p[i][1]}L{p[(i + 1) % m][0]} {p[(i + 1) % m][1]}L{p[(i + 1) % m][0] * .74:.0f} {p[(i + 1) % m][1] * .74:.0f}L{p[i][0] * .74:.0f} {p[i][1] * .74:.0f}Z', light if i in (7, 0, 1) else dark if i in (3, 4, 5) else base, 4) for i in range(m))
    return P(d, base, 10) + face + P('M' + 'L'.join(f'{x * .74:.0f} {y * .74:.0f}' for x, y in p) + 'Z', base, 5) + sign
eye = lambda x, y, q=7: C(x, y, q, W, 4) + C(x + 1, y + 1, q * .4, K, 0)
SIGN = {
 # a sheep that has fallen asleep in the middle of the jump
 'bridge': (0, '#3f7ae0', '#8fc0ff', '#1b3f9a', L('M-26 22l-10 22M-8 26l-8 22M14 26l8 22M30 20l12 20', K, 7) + P('M-38 12C-54 4-50-16-36-18C-34-34-12-38-4-28C8-40 28-34 30-20C46-16 46 8 32 14C24 28 4 30-4 20C-14 30-34 28-38 12Z', W, 6) + P('M28-14C44-22 58-8 52 6C44 16 30 10 28-2Z', K, 4) + L('M38-4q5 5 10 0', W, 4) + word(6, -40, 'z', 26, W)),
 # a sausage, and it is laughing
 'abbey': (1, '#ffb91f', '#ffe27a', '#d97a00', P('M-54-4C-50 34 50 34 54-4C56-22 34-26 30-8C20 8-20 8-30-8C-34-26-56-22-54-4Z', R, 7) + L('M-56-14l-12-10M-58-6l-14 2M56-14l12-10M58-6l14 2', K, 6) + L('M-22-2q6-8 12 0M10-2q6-8 12 0', K, 5) + P('M-14 8Q0 14 14 8Q10 24 0 24T-14 8Z', '#fff', 4) + L('M-30-40l-8-12M0-44v-14M30-40l8-12', K, 6)),
 # an egg that is in a hurry
 'mine': (2, '#35b85a', '#8ff0a0', '#177a36', L('M-8 24L-26 40L-34 34M10 24L22 44L36 42', K, 8) + P('M4-52C28-52 40-14 38 4C36 24 20 30 2 30S-32 22-32 2C-32-18-18-52 4-52Z', W, 7) + eye(-4, -10) + eye(18, -10) + L('M-2 10h16', K, 5) + L('M-48-24h-16M-50-6h-20M-46 12h-14', K, 6)),
 # a frog with a zip
 'swamp': (3, '#b04ae0', '#e2a0ff', '#6e1f9a', P('M-46 2C-50-34 50-34 46 2C46 32-46 32-46 2Z', '#6fd04a', 7) + C(-24, -26, 14, '#6fd04a', 6) + C(24, -26, 14, '#6fd04a', 6) + eye(-24, -27, 8) + eye(24, -27, 8) + L('M-34 6H34', K, 9) + L('M-28-1v14M-16-1v14M-4-1v14M8-1v14M20-1v14', K, 4) + P('M30 2h14v18h-10Z', G, 4)),
 # half a cake, and the other half
 'market': (0, '#ff7a2a', '#ffc08a', '#b8420a', P('M-46 24V-8C-46-24-22-30-6-30V24Z', '#ff9fc4', 6) + P('M6 24V-30C22-30 46-24 46-8V24Z', '#ff9fc4', 6) + L('M-46 6H-6M6 6H46', W, 7) + C(-26, -36, 7, R, 4) + C(26, -36, 7, R, 4) + L('M0-52L-6-34L6-16L-6 4L6 22L0 42', K, 5)),
 # a hen, upside down
 'tower': (1, '#21b8b0', '#94f4ea', '#0a746e', '<g transform="rotate(180)">' + P('M-40-8C-30 28 24 34 40-2C44-14 52-30 38-34C30-30 26-16 8-14C-8-12-22-34-34-30C-46-24-44-16-40-8Z', W, 6) + P('M32-36c-4-14 6-14 8-6c4-10 14-6 8 6Z', R, 4) + P('M50-24L64-18L48-12Z', G, 4) + C(40, -24, 3, K, 0) + L('M-6 24v18M-6 42l-10 6M-6 42l10 6M12 22v18M12 40l-10 6M12 40l10 6', K, 6) + L('M-16 0q14 12 26 0', K, 5) + '</g>'),
 # a teapot that has swallowed something
 'fire': (2, '#e8281a', '#ff9a7a', '#96100a', P('M-34-8C-44 38 34 38 28-8Z', '#ffd21f', 7) + P('M26 4C44 0 40-16 56-20L60-10C52 0 48 20 28 20Z', '#ffd21f', 6) + L('M-34 0C-58-6-56 28-32 22', K, 12) + L('M-34 0C-58-6-56 28-32 22', '#ffd21f', 5) + '<g transform="translate(0 -14) rotate(-14)">' + P('M-28-4Q-2-26 22-4Z', '#ffd21f', 6) + C(-3, -20, 6, K, 0) + '</g>' + eye(-14, 6) + eye(8, 6) + C(-2, 22, 5, K, 0)),
 # a fork, and it has dressed for dinner
 'town': (3, '#e8408a', '#ffa8d0', '#a01a56', L('M0 52V-6M-20-50v26q4 18 20 18t20-18v-26M0-50v40', K, 17) + L('M0 52V-6M-20-50v26q4 18 20 18t20-18v-26M0-50v40', '#e6ecff', 7) + P('M0 14L-28 0V30ZM0 14L28 0V30Z', '#1b3f9a', 6) + C(0, 15, 7, G, 4)),
}
STONE = {n: stone(*v) for n, v in SIGN.items()}
for n, t in STONE.items(): S['stone-' + n] = (-104, -104, 208, 208), 340, t
S['socket'] = (-60, -60, 120, 120), 150, C(0, 0, 48, '#8b97b8', 7) + C(0, 0, 34, '#1d120a', 6) + L('M-20 14A26 26 0 0 0 22 12', '#5a6684', 6)
for n, x in (('left', -104), ('right', 0)):
    S['half-' + n] = (x, -104, 104, 208), 170, f'<clipPath id="hf"><path d="{"M-120-120H4L-8-60L8-10L-6 40L4 120H-120Z" if n == "left" else "M120-120H4L-8-60L8-10L-6 40L4 120H120Z"}"/></clipPath><g clip-path="url(#hf)">{STONE["market"]}</g>' + L('M4-86L-8-60L8-10L-6 40L4 88', K, 7)

# ---------------------------------------------------------------- the abbey: the bell laughs, and three men stand in front of it with sticks
def monk(x, y, k, look=0, stick=1, f=1):
    return at(x, y, k, P('M-46 96C-54 20-34-14 0-14S54 20 46 96Z', '#8a4a1c', 7) + L('M-40 46Q0 58 40 46', K, 14) + L('M-40 46Q0 58 40 46', '#f0dba6', 6) + L('M14 52L20 84M8 53L4 78', '#f0dba6', 5) + P('M-32-10C-40-6-20 10 0 10S40-6 32-10L24-26H-24Z', '#6e3812', 6) + C(0, -40, 30, SKIN, 6) + P('M-31-44C-36-78 36-78 31-44C24-54 14-58 0-58S-24-54-31-44Z', '#5a2c0e', 5) + E(0, -68, 17, 7, SKIN, 4) + C(-10 + look, -40, 4, K, 0) + C(11 + look, -40, 4, K, 0) + L('M-20-51l14 5M21-51l-14 5', K, 5) + L('M-10-24q10-6 20 0', K, 5) + (L('M-34 20C-54 30-62 20-64 4', K, 24) + L('M-34 20C-54 30-62 20-64 4', '#8a4a1c', 11) + L('M-66 84V-96', K, 19) + L('M-66 84V-96', WOOD, 8) + C(-66, 6, 11, SKIN, 5) if stick else ''), f)
def abbey(quiet=0):
    o = f'<path d="M0 0H600V440H0Z" fill="{SKY}"/>' + C(74, 70, 36, '#ffd21f', 7) + P('M-10 250Q150 200 320 240T610 220V450H-10Z', GRASS, 7) + at(60, 266, .8, oak()) + at(120, 270, .7, pine()) + at(572, 262, .9, oak())
    # the long house, and the tower with the bell in it
    o += P('M150 330V190H400V330Z', '#f4e2b8', 8) + P('M126 196L170 116H400L420 196Z', B, 8) + L('M150 172H410M176 146H406', '#8fb0ff', 5) + ''.join(P(f'M{x} 292V240Q{x + 17} 214 {x + 34} 240V292Z', '#1d120a', 6) + L(f'M{x + 17} 224V292', '#f4e2b8', 4) for x in (176, 230))
    o += P('M300 330V262Q334 218 368 262V330Z', '#6e3812', 8) + L('M334 240V330', K, 5) + C(322, 294, 5, G, 3)
    o += P('M392 340V96H524V340Z', '#f4e2b8', 9) + P('M376 102L458 6L540 102Z', B, 8) + L('M458 6V-20M446-10H470', K, 7) + P('M412 214V150Q458 92 504 150V214Z', '#14235c', 8) + L('M416 250h26M470 262h30M420 300h30M476 312h26', '#c9a86a', 6)
    bell = P('M-40 40C-26 24-34-36 0-38C34-36 26 24 40 40Z', G, 7) + C(0, 48, 9, '#a86a00', 5) + (L('M-18-6q6-8 12 0M6-6q6-8 12 0', K, 5) + (P('M-16 6H16Q12 26 0 26T-16 6Z', R, 5) + P('M-11 8H11V13H-11Z', '#fff', 0) if not quiet else L('M-10 12q10 6 20 0', K, 5)))
    o += f'<g transform="translate(458 160) rotate({0 if quiet else 13})">{bell}</g>' + ('' if quiet else word(556, 118, 'ha', 40, W, 12) + word(362, 92, 'ha!', 52, G, -12) + word(566, 178, 'ha', 28, W, -6))
    o += P('M-10 340Q200 312 340 334T610 326V450H-10Z', DARKG, 8) + P('M296 340Q340 330 380 340L430 450H240Z', '#f0c878', 7)
    return o + monk(208, 356, .86, 4) + monk(466, 352, .86, -4, f=-1) + monk(334, 372, .98)
S['place-abbey'] = FULL, 900, abbey(); S['place-abbey-won'] = FULL, 900, abbey(1)

# ---------------------------------------------------------------- the mine: seven dwarfs, and something that will not hold still
def mine(won=0):
    o = '<path d="M0 0H600V440H0Z" fill="#7a3f1a"/>' + P('M-10 250C40 200 60 90 150 70S330 30 420 66S560 160 610 210V-10H-10Z', '#4a240c', 7) + L('M60 40l20 26M170 14l10 30M300 6l-8 26M430 20l12 24M540 60l-14 26', '#7a3f1a', 7)
    o += P('M410 262V120Q486 70 560 120V262Z', '#1d120a', 6) + ''.join(L(d, K, 28) + L(d, WOOD, 14) for d in ['M414 266V124', 'M556 266V124', 'M396 116H574']) + C(486, 168, 26, '#ffd21f', 6) + L('M486 122V142', K, 6) + C(486, 168, 11, '#fff', 0)
    o += P('M-10 262Q140 236 300 258T610 250V450H-10Z', '#c98a4a', 8)
    # gold in the walls, so that one sees how little they care about it now
    o += ''.join(P(f'M{x} {y}l14-12l16 8l4 16l-18 8l-16-6Z', '#ffd21f', 5) for x, y in ((70, 180), (250, 110), (340, 180), (150, 150))) + L('M210 210L262 154', K, 13) + L('M210 210L262 154', WOOD, 6) + L('M236 134Q276 144 290 184', K, 14) + L('M236 134Q276 144 290 184', '#aab6da', 6)
    hole = lambda x, y, q=1: E(x, y, 62 * q, 19 * q, '#1d120a', 7) + ''.join(C(x + d * q, y + 17 * q, 9 * q, '#e8a85a', 5) for d in (-54, 48, -20))
    o += hole(110, 326) + hole(404, 312, .8) + hole(300, 408, 1.1) + hole(530, 390, .9)
    o += f'<clipPath id="m1"><path d="M0 0H600V326H0Z"/></clipPath><g clip-path="url(#m1)">{draw.dwarf(110, 316, 1.1, 0 if won else 1)}</g>' + f'<clipPath id="m2"><path d="M0 0H600V312H0Z"/></clipPath><g clip-path="url(#m2)">{draw.dwarf(404, 304, .9)}</g>' + f'<clipPath id="m3"><path d="M0 0H600V390H0Z"/></clipPath><g clip-path="url(#m3)">{draw.dwarf(530, 382, 1.0, 0 if won else 1)}</g>'
    o += draw.dwarf(196, 384, 1.12, 0 if won else 1)
    if not won: o += L('M200 330C216 190 262 190 280 270M280 270C296 160 340 160 356 214', W, 8, 'stroke-dasharray="4 17"') + at(372, 226, .5, L('M-30 78L-46 124L-66 120M26 78L46 122L70 112', K, 16) + STONE['mine'])
    return o
S['place-mine'] = FULL, 900, mine(); S['place-mine-won'] = FULL, 900, mine(1)

# ---------------------------------------------------------------- the market: two brothers, back to back
def seller(x, y, coat, beard, half, f=1, glad=0):
    look = L('M12-54l18 5M-10-58l-4 0', K, 6) if not glad else L('M6-56q10-9 20 0', K, 5)
    t = P('M-50 110C-60 30-34-6 4-6S58 34 50 110Z', coat, 8) + C(6, -44, 36, SKIN, 7) + P('M-30-54C-30-96 38-96 42-62L24-68C4-74-14-66-30-54Z', beard, 6) + C(22, -44, 5, K, 0) + look + P('M38-46C54-42 54-30 38-30Z', '#e0906a', 5) + P('M-20-28C-10-20 20-26 42-24C40 6 14 22-6 12C-22 4-26-14-20-28Z', beard, 6) + (L('M18-12q10 6 18-2', '#fff', 5) if glad else L('M20-10q10-8 18 0', '#fff', 5))
    arm = L('M20 24C48 40 66 36 80 26', K, 26) + L('M20 24C48 40 66 36 80 26', coat, 13)
    return at(x, y, 1, t + at(94, -2, .56, half) + arm + C(84, 24, 11, SKIN, 5), f)
hl = lambda n: S['half-' + n][2].replace('hf', 'hf' + n)
def market(won=0):
    o = '<path d="M0 0H600V440H0Z" fill="#ffc24a"/>' + C(300, 84, 44, '#ff7a1a', 7) + ''.join(P(f'M{x} 280V{y}H{x + w}V280Z', c, 6) + P(f'M{x - 10} {y}L{x + w / 2} {y - 50}L{x + w + 10} {y}Z', d, 6) + P(f'M{x + w / 2 - 9} {y + 26}h18v26h-18Z', '#14235c', 4) for x, y, w, c, d in [(150, 150, 74, '#e05a8a', B), (232, 176, 60, '#5b3aa8', R), (306, 170, 60, '#2fa86a', '#7a3ac0'), (376, 146, 80, '#3f86ff', R)]) + P('M-10 270Q300 250 610 270V450H-10Z', '#e8894a', 8)
    def booth(x, c):
        return P(f'M{x} 330V110H{x + 14}V330ZM{x + 206} 330V110H{x + 220}V330Z', WOOD, 6) + P(f'M{x - 16} 118L{x + 10} 44H{x + 210}L{x + 236} 118Z', W, 8) + ''.join(P(f'M{x - 16 + i * 50.4:.0f} 118L{x + 10 + i * 40} 44H{x + 30 + i * 40}L{x + 9 + i * 50.4:.0f} 118Z', c, 0) for i in range(5)) + P(f'M{x - 16} 118' + 'q21 28 42 0' * 6 + f'L{x + 210} 44H{x + 10}Z', 'none', 8)
    stand = lambda x, c: P(f'M{x - 14} 330H{x + 234}V354H{x - 14}Z', '#ffd9a0', 8) + P(f'M{x} 354H{x + 220}V424H{x}Z', c, 8)
    o += booth(26, R) + booth(354, B)
    a, b = seller(176, 236, '#2fa86a', '#e8641b', hl('left'), 1 if won else -1, won), seller(424, 236, '#7a3ac0', '#e8641b', hl('right'), -1 if won else 1, won)
    o += a + b + stand(26, '#c0562a') + stand(354, '#3a5ab8')
    half = lambda t, x, y, z=.5: f'<clipPath id="q{x}"><path d="M{x - 80} {y - 80}H{x}V{y + 80}H{x - 80}Z"/></clipPath><g clip-path="url(#q{x})">{at(x, y, z, ALL[t])}</g>' + L(f'M{x} {y - 34 * z / .5}V{y + 30 * z / .5}', K, 5)
    o += half('boot', 74, 300) + half('pretzel', 128, 302) + half('cheese', 208, 306) + half('clock', 408, 298) + half('turnip', 474, 300) + half('jar', 550, 302)
    # the line down the middle, in chalk; eleven years old
    return o if won else o + L('M300 274V440', '#fff', 9, 'stroke-dasharray="26 16"') + word(300, 250, '!', 58, R)
S['place-market'] = FULL, 900, market(); S['place-market-won'] = FULL, 900, market(1)

# ---------------------------------------------------------------- the town of forks, and the man with the medal
fork = lambda x, y, k=1, r=0: rot(x, y, r, L('M0 90V-30M-16-70v22q4 18 16 18t16-18v-22M0-70v40', K, 13) + L('M0 90V-30M-16-70v22q4 18 16 18t16-18v-22M0-70v40', '#c9d2ea', 5), k)
def town(won=0):
    o = '<path d="M0 0H600V440H0Z" fill="#ff8a5a"/>' + C(526, 66, 38, '#ffd21f', 7) + ''.join(P(f'M{x} 330V{y}H{x + w}V330Z', c, 7) + P(f'M{x - 12} {y}L{x + w / 2} {y - 70}L{x + w + 12} {y}Z', d, 7) + P(f'M{x + w / 2 - 13} {y + 30}h26v34h-26Z', '#ffe27a', 5) for x, y, w, c, d in [(-20, 150, 100, '#f4e2b8', R), (90, 120, 92, '#ffd9a0', B), (414, 124, 92, '#f4e2b8', '#7a3ac0'), (520, 160, 100, '#ffd9a0', R)]) + P('M-10 310Q300 290 610 310V450H-10Z', '#b8a27a', 8) + L('M40 350h40M120 330h30M470 346h40M540 370h40M60 400h36M500 410h36', '#7a6a4a', 6)
    def man(x, y, c, h, look, f=1): return at(x, y, 1, fork(34, -10) + P('M-28 84C-36 24-18 6 0 6S36 24 28 84Z', c, 6) + C(0, -16, 23, SKIN, 6) + P('M-26-24Q0-54 26-24Z', h, 5) + C(-7 + look, -16, 3, K, 0) + C(9 + look, -16, 3, K, 0) + L('M-13-24l8 3M15-24l-8 3M-6-4h12', K, 4) + L('M22 34L34 26', K, 9), f)
    o += man(60, 300, '#2fa86a', R, 4) + man(134, 318, B, G, 4) + man(540, 302, '#7a3ac0', B, -4, -1) + man(466, 318, R, '#2fa86a', -4, -1)
    # as broad as the town hall, in red, with a chain
    o += P('M170 440C160 300 220 236 300 236S440 300 430 440Z', '#c0160e', 9) + P('M262 240L300 330L338 240Z', W, 7) + P('M210 262C226 300 260 352 300 352S374 300 390 262', 'none', 20) + L('M210 262C226 300 260 352 300 352S374 300 390 262', G, 10)
    o += C(300, 172, 66, SKIN, 8) + P('M232 150C220 80 260 60 300 60S380 80 368 150C350 118 250 118 232 150Z', '#fff', 7) + ''.join(C(x, y, 17, '#fff', 6) for x, y in ((230, 160), (226, 192), (236, 222), (370, 160), (374, 192), (364, 222))) + C(276, 170, 5, K, 0) + C(324, 170, 5, K, 0) + L('M262 152q14-8 26 0M312 152q14-8 26 0', K, 6) + P('M286 178C284 200 316 200 314 178Z', '#e0906a', 6) + L('M276 212Q300 222 324 212', K, 6) + C(254, 196, 9, '#ff9fb0', 0) + C(346, 196, 9, '#ff9fb0', 0) + L('M250 236q50 26 100 0', '#d9a07a', 6)
    if won: o += C(300, 366, 24, '#8a0f08', 6) + L('M288 366h24', '#c0160e', 6)
    else: o += at(300, 380, .42, STONE['town'])
    return o
S['place-town'] = FULL, 900, town(); S['place-town-won'] = FULL, 900, town(1)

# ---------------------------------------------------------------- under the roof
def nest():
    o = '<path d="M0 0H600V440H0Z" fill="#6a3a18"/>' + ''.join(L(f'M0 {y}H600', K, 5) for y in range(50, 440, 62)) + P('M300-10L620 200V-10ZM300-10L-20 200V-10Z', '#3a1e0a', 8) + P('M360 20L440 74L410 104L340 60Z', '#14235c', 7) + stars([(384, 52), (406, 80)]) + P('M-10 330H610V376H-10Z', '#a8652c', 9) + L('M40 346h90M200 356h120M420 344h100', '#6e3812', 5)
    inn = [('spoon', 170, 262, .62, -30), ('key', 420, 262, .62, 20), ('button', 236, 276, .42, 0), ('hanky', 388, 288, .5, 10), ('knob', 132, 300, .4, 0)]
    o += ''.join(rot(x, y, r, ALL[t], k) for t, x, y, k, r in inn) + at(300, 246, .66, STONE['abbey'])
    o += P('M100 290C130 262 180 300 230 288S330 306 380 288S460 268 500 292C500 340 440 356 300 356S100 340 100 290Z', '#8a5220', 9) + ''.join(L(f'M{x} {y}q{a} {b} {c} {d}', col, 6) for x, y, a, b, c, d, col in [(112, 304, 60, 30, 130, 14, '#d9a05a'), (180, 296, 70, 40, 160, 20, '#5a2c0e'), (260, 330, 80, 14, 160, -10, '#d9a05a'), (330, 304, 60, 30, 140, 4, '#5a2c0e'), (130, 326, 60, 24, 120, 14, '#5a2c0e'), (400, 320, 40, 6, 80, -14, '#d9a05a')]) + L('M100 292l-26-14M106 310l-30 6M498 294l28-14M494 312l30 4', K, 7)
    return o + pica(436, 92, .112, -1)
S['nest'] = FULL, 900, nest()

# ---------------------------------------------------------------- out of town: the bag that she carried, and what has become of him
S['bag'] = (-130, -130, 260, 270), 420, P('M-34-54C-116-10-112 104-36 114L-14 92L2 120L20 94L40 112C112 104 116-10 34-54Z', R, 10) + P('M-52-100C-24-80-18-106 0-90C18-106 24-80 52-100L36-52H-36Z', '#e8322a', 9) + L('M-38-54H38', K, 20) + L('M-38-54H38', G, 10) + ''.join(C(x, y, 9, W, 0) for x, y in ((-52, 10), (-18, -14), (22, 6), (60, 26), (-30, 58), (18, 58), (-66, 60), (58, 74))) + P('M-14 92L2 120L20 94C12 84-6 84-14 92Z', '#1d120a', 6)
bruise = '<g fill="none">' + C(234, 206, 34, 'none', 12).replace(K, '#5b2a8a') + '</g>' + L('M212 236q22 16 46 0', '#5b2a8a', 11) + L('M214 206H254', K, 14)
plaster = rot(300, 170, -34, P('M-40-15H40V15H-40Z', '#ffd9b0', 7) + P('M-13-15H13V15H-13Z', '#ffb98a', 4) + ''.join(C(x, y, 2.6, K, 0) for x in (-5, 5) for y in (-6, 6)))
S['doc-hurt'] = more.HEAD, 440, more.bust() + bruise + plaster + ''.join(P(f'M{x} {y - 15}L{x + 5} {y - 5}L{x + 15} {y}L{x + 5} {y + 5}L{x} {y + 15}L{x - 5} {y + 5}L{x - 15} {y}L{x - 5} {y - 5}Z', G, 5) for x, y in ((150, 150), (196, 128), (136, 226)))
ray = ''.join(L(f'M{130 * math.cos(a):.0f} {130 * math.sin(a):.0f}L{(205 if i % 2 else 176) * math.cos(a):.0f} {(205 if i % 2 else 176) * math.sin(a):.0f}', G, 13) for i, a in enumerate(q * math.pi / 8 for q in range(16)))
S['crystal'] = (-215, -215, 430, 430), 560, ray + P('M-52-60L0-132L52-60L64 60L0 124L-64 60Z', '#7ad8ff', 11) + P('M-52-60L-16-46L0-132Z', '#fff', 6) + P('M52-60L16-46L0-132Z', '#ffd0f0', 6) + P('M-16-46H16L20 62L0 124L-20 62Z', '#ffe27a', 6) + P('M-52-60L-16-46L-20 62L-64 60Z', '#c0f0ff', 6) + P('M52-60L16-46L20 62L64 60Z', '#b04ae0', 6) + P('M-64 60L-20 62L0 124Z', '#3f7ae0', 6) + P('M64 60L20 62L0 124Z', '#e8408a', 6)

# ---------------------------------------------------------------- seals for the new chapters, cut like all the others
scenes.SEAL.update({'abbey': lambda: at(0, 18, 1.5, monk(0, 8, 1.1, stick=0)), 'mine': lambda: at(0, 34, 2.1, draw.dwarf(0, 0, 1)), 'market': lambda: at(0, 0, 1.25, ''.join(S['half-' + n][2].replace('hf', 'z' + n).join((f'<g transform="translate({d} 0)">', '</g>')) for n, d in (('left', -18), ('right', 18)))), 'town': lambda: fork(0, -10, 1.6, 10), 'stones': lambda: ''.join(at(74 * math.cos(a), 74 * math.sin(a), .5, STONE[n]) for n, a in zip(STONE, (q * math.pi / 4 for q in range(8)))) + at(0, 0, .4, STONE['abbey']).replace(STONE['abbey'], C(0, 0, 40, G, 12)), 'nest': lambda: at(-26, -120, .125, PICA)})
for n in ('abbey', 'mine', 'market', 'town', 'stones'): S['seal-' + n] = (0, 0, 540, 540), 540, scenes.seal(n)[1]

if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1100, 'height': 1000})
        for n, ((x, y, w, h), pw, t) in S.items():
            if len(sys.argv) > 1 and not any(n.startswith(a) for a in sys.argv[1:]): continue
            g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT})}}</style><body style="margin:0;background:none"><b style="font-family:B;position:absolute;left:-99px">x</b>{INK}<svg id="x" viewBox="{x} {y} {w} {h}" width="{pw}" height="{round(pw * h / w)}" style="display:block;filter:url(#ink)" stroke-linejoin="round" stroke-linecap="round">{t}</svg>'); g.evaluate('document.fonts.ready')
            Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))).save(OUT / f'{n}.webp', quality=87, method=5)
        b.close()
