"""All the pictures of the game, drawn as SVG and photographed in a browser: python3 draw.py [name...]"""
import io, os, sys, random, math
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = Path(__file__).parent; OUT = HERE / '../../public/art'
PICA = (HERE / 'pica.svg.txt').read_text(); DOCTOR = (HERE / 'doctor.svg.txt').read_text()
K, W, R, B, G, N, GR, BR = '#1d120a', '#fff4d6', '#c0160e', '#1b3f9a', '#f0ac00', '#14235c', '#2f8a35', '#8a5220'
INK = '<svg width="0" height="0" style="position:absolute"><filter id="ink" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter></svg>'
s = lambda w=6: f'stroke="{K}" stroke-width="{w}"'
at = lambda x, y, k, t, r=0: f'<g transform="translate({x} {y}) rotate({r}) scale({k if isinstance(k, str) else k})">{t}</g>'
pica = lambda x, y, k, f=1: f'<g transform="translate({x} {y}) scale({k * f} {k})">{PICA}</g>'
def rope(p, w=11):
    return f'<path d="{p}" fill="none" {s(w + 9)}/><path d="{p}" fill="none" stroke="{G}" stroke-width="{w}"/><path d="{p}" fill="none" stroke="#8a4a10" stroke-width="{w}" stroke-dasharray="4 11"/>'

# ---------------------------------------------------------------- the eight objects, in a box of 200
T = {}
T['glasses'] = f'<path d="M-6-6C14-26 34-18 44 2" fill="none" {s(10)}/><path d="M-6-6C14-26 34-18 44 2" fill="none" stroke="{G}" stroke-width="4"/><circle cx="-44" cy="8" r="42" fill="#bfe3f2" {s(20)}/><circle cx="-44" cy="8" r="42" fill="none" stroke="{G}" stroke-width="9"/><path d="M-66-8Q-56-22-40-22M-62 24L-26-14" fill="none" stroke="#fff" stroke-width="7"/><path d="M44 2l10-12M44 2l14 4M44 2l4 14" {s(5)}/><path d="M-84-6L-96-26" {s(12)}/>'
T['nightcap'] = f'<path d="M-62 40C-60-20-24-72 22-70C62-68 84-36 80 14C62-10 50-14 40-4C44 16 48 28 46 42Z" fill="{B}" {s(8)}/><path d="M-36-18C-24-2 14-6 36-14M-14-52C4-38 34-40 56-46" fill="none" stroke="{W}" stroke-width="9"/><path d="M-74 34H58V66H-74Z" fill="{W}" {s(8)}/><path d="M-50 38V62M-26 38V62M-2 38V62M22 38V62" {s(4)}/><circle cx="82" cy="28" r="17" fill="{R}" {s(7)}/><path d="M-88-36h16l-16 18h16M-78-70h22l-22 24h22" fill="none" {s(5)}/>'
T['candle'] = f'<path d="M-64 62Q0 100 64 62L50 48H-50Z" fill="{G}" {s(8)}/><path d="M50 56C86 40 90 74 62 74" fill="none" {s(9)}/><path d="M-24 54V-26Q-10-36 0-26Q12-14 24-26V54Z" fill="{W}" {s(8)}/><path d="M-24-4C-34 10-22 22-24 40M14-20V6" fill="none" {s(4)}/><path d="M0-28V-42" {s(7)}/><path d="M0-52C-18-66 20-74 2-90C-6-98 4-104 2-112" fill="none" {s(11)}/><path d="M0-52C-18-66 20-74 2-90C-6-98 4-104 2-112" fill="none" stroke="#c9d2ea" stroke-width="5"/>'
T['rope'] = rope('M-60 70C-100 20-30-30 20-20C80-6 70 60 10 58C-46 56-40-6 10-2C40 2 40 34 14 34', 15) + rope('M20-20C60-40 40-80 86-86', 15) + f'<path d="M-60 70l-14 18M-60 70l-4 22M-60 70l8 20" {s(6)}/>'
T['feather'] = f'<path d="M-66 84C-50 20-20-50 66-92C84-30 50 40-30 52C-44 56-54 66-58 86Z" fill="#ffd21f" {s(8)}/><path d="M-62 86C-40 20 0-30 54-78" fill="none" {s(6)}/><path d="M-26 22L18 26M-6-4L42-4M16-30L58-34M-24 18L-22-20M0-10L2-50" {s(4)}/><path d="M-34 52l22-14M30 26l14-14" stroke="{K}" stroke-width="12"/>'
T['tooth'] = f'<path d="M-58-34C-60-84-18-84 0-66C20-84 60-82 58-34C56 6 44 20 40 58C36 92 14 90 10 58C8 34-8 34-10 58C-16 92-38 90-42 56C-46 18-56 4-58-34Z" fill="{W}" {s(9)}/><path d="M-40-46Q-28-62-12-54" fill="none" {s(5)}/><path d="M38-8C30 6 30 20 26 34M-34 10L-26 34" fill="none" stroke="#b98d3c" stroke-width="6"/><circle cx="22" cy="-34" r="10" fill="{K}"/>'
T['comb'] = f'<path d="M-88-44Q0-84 88-44V-8H-88Z" fill="{BR}" {s(8)}/><path d="M-60-34Q0-58 60-34" fill="none" stroke="{G}" stroke-width="6"/><circle cy="-34" r="9" fill="{R}" {s(4)}/>' + ''.join(f'<path d="M{x}-8V{54 + (7 if i % 3 else -4)}" stroke="{K}" stroke-width="10"/><path d="M{x}-8V{50 + (7 if i % 3 else -4)}" stroke="#c98a3e" stroke-width="4"/>' for i, x in enumerate(range(-82, 84, 11))) + f'<path d="M-20 40C10 60 30 20 60 46M-60 20C-40 36-20 14 0 30" fill="none" stroke="#e8641b" stroke-width="5"/>'
T['boot'] = f'<path d="M-24-84H46V20C50 40 88 34 92 62V74H-64V34C-40 30-24 14-24-20Z" fill="#a0531c" {s(9)}/><path d="M-66 74H94V84H-66Z" fill="{K}" {s(5)}/><path d="M56 62H96V96H56Z" fill="{G}" {s(7)}/><path d="M-24-62H46" {s(6)}/><path d="M-10-34l22 8M-10-14l22 8M-6 6l22 8" stroke="{W}" stroke-width="6"/><path d="M-84 20C-100-10-90-40-66-52M-66-52l-22-2M-66-52l-8 20" fill="none" {s(7)}/>'

# ---------------------------------------------------------------- the song pages: a window of 420 x 320
ARCH = 'M70 330V150C70 60 180 22 280 8C380 22 490 60 490 150V330Z'
def window(inner, solved, sky=N, frame=None):
    c = G if solved else R
    o = f'<clipPath id="c"><path d="{ARCH}"/></clipPath><path d="{ARCH}" fill="{sky}"/><g clip-path="url(#c)">{inner}</g>'
    o += frame or f'<path d="{ARCH}" fill="none" {s(17)}/><path d="{ARCH}" fill="none" stroke="{c}" stroke-width="8"/><path d="M44 334H516" {s(17)}/><path d="M44 334H516" stroke="{c}" stroke-width="8"/>'
    return o
stars = lambda p: ''.join(f'<path d="M{x} {y}v10M{x - 5} {y + 5}h10" stroke="{W}" stroke-width="3"/>' for x, y in p)
moon = lambda x, y, r=27: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{G}" {s(5)}/><circle cx="{x - r * .45}" cy="{y - r * .22}" r="{r * .88}" fill="{N}"/>'
def candle(v):
    o = f'<path d="M70 262H490V340H70Z" fill="#6a3d18"/><path d="M70 262H490M150 262L130 332M250 262L244 332M350 262L360 332M430 262L452 332" {s(4)}/>' + moon(398, 92) + stars([(200, 60), (300, 56), (446, 130), (330, 110), (150, 120)])
    o += f'<path d="M138 292V170Q160 150 184 170V292M416 292V214Q430 204 444 214V292" fill="{BR}" {s()}/><path d="M170 236H430V284H170Z" fill="#b06f2e" {s()}/><path d="M182 238C176 206 204 198 246 204C262 210 262 234 250 240Z" fill="{W}" {s(5)}/>'
    if v:
        o += f'<path d="M232 246C260 226 292 238 320 234C350 230 392 226 424 236V268H226Z" fill="{R}" {s()}/><path d="M262 246Q300 262 344 246M372 244Q388 252 404 246" fill="none" {s(4)}/><path d="M196 214C184 176 212 156 238 162C266 166 272 196 262 214M262 212C300 186 380 184 420 230" fill="none" stroke="{W}" stroke-width="5" stroke-dasharray="4 13"/>'
        o += ''.join(prints(x, y, r) for x, y, r in [(300, 302, 8), (342, 318, -6), (386, 302, 6), (430, 318, -8), (474, 302, 4)])
    else:
        o += f'<path d="M226 246C236 196 350 176 424 230V268H220Z" fill="{R}" {s()}/><path d="M286 214Q300 240 292 264M350 206Q364 236 356 264" fill="none" {s(4)}/><path d="M190 222C176 178 210 154 236 160C270 166 276 204 260 226C240 238 206 238 190 222Z" fill="#e8b98a" {s(5)}/><path d="M188 200C182 172 204 156 222 158C208 170 206 186 204 206Z" fill="#7a4a1c" {s(4)}/><path d="M250 172C262 180 268 192 266 206" fill="none" stroke="#7a4a1c" stroke-width="7"/><path d="M218 190q7 6 14 0M244 190q7 6 13 0M236 194q12 6 2 12M228 214q10 7 20 0" fill="none" {s(4)}/><path d="M284 172h13l-13 15h13M308 146h17l-17 19h17M336 112h22l-22 25h22" fill="none" stroke="{W}" stroke-width="4"/>'
    o += f'<path d="M84 272H136M92 274L86 326M128 274L134 326" {s(8)}/><path d="M90 266Q110 278 130 266Z" fill="{G}" {s(5)}/><path d="M102 264V218Q110 212 118 218V264Z" fill="{W}" {s(5)}/><path d="M110 216V206" {s(5)}/><path d="M110 200C96 184 126 174 110 156C96 140 124 130 112 108" fill="none" stroke="#c9d2ea" stroke-width="5"/>'
    if v: o += f'<circle cx="110" cy="206" r="36" fill="none" stroke="{G}" stroke-width="6" stroke-dasharray="12 9"/>'
    return window(o, v) + (pica(566, 150, .075, -1) if v else pica(398, 150, .075))
prints = lambda x, y, r, k=1, c=W: f'<g transform="translate({x} {y}) rotate({r}) scale({k} 1)"><ellipse rx="11" ry="6" fill="{c}"/><circle cx="16" cy="-4" r="3.500" fill="{c}"/><circle cx="17" cy="3" r="3" fill="{c}"/></g>'
def bellrope(v):
    o = f'<path d="M60 280Q180 230 290 268T500 250V340H60Z" fill="{GR}" {s()}/><path d="M60 306Q200 270 330 300T500 290" fill="none" {s(4)}/>'
    o += f'<path d="M104 300V140H196V300Z" fill="#c9b48a" {s()}/><path d="M92 142L150 62L208 142Z" fill="{R}" {s()}/><path d="M122 226V176Q150 144 178 176V226Z" fill="{N}" {s(5)}/><path d="M134 208C140 200 138 180 150 176C162 180 160 200 166 208Z" fill="{G}" {s(5)}/><circle cx="150" cy="212" r="5" fill="{K}"/><path d="M112 252h20M150 268h24M116 284h18M160 240h22" {s(4)}/>'
    o += f'<path d="M398 290C404 250 392 220 400 180M400 230L432 196M400 214L372 188" fill="none" {s(22)}/><path d="M398 290C404 250 392 220 400 180" fill="none" stroke="{BR}" stroke-width="10"/><circle cx="366" cy="158" r="42" fill="#3fa044" {s()}/><circle cx="436" cy="160" r="40" fill="#3fa044" {s()}/><circle cx="402" cy="118" r="48" fill="#3fa044" {s()}/><path d="M384 120q14-12 28 0M350 160q12-10 24 0M430 166q12-10 22 0" fill="none" {s(4)}/>'
    if v:
        o += rope('M150 212C160 262 230 220 262 262C290 300 330 250 398 262C420 290 380 300 400 340', 8)
        return window(o, 1, '#7cc4e8', rope(ARCH, 13) + rope('M44 334H516', 13)) + pica(200, 178, .068)
    o += f'<path d="M150 212V224" {s(5)}/>'
    return window(o, 0, '#7cc4e8') + pica(216, 168, .07) + rope('M318 206L334 214', 7)
def beard(v):
    face = f'<path d="M222 128C218 66 250 52 280 52C312 52 342 66 338 128C336 156 312 172 280 172C248 172 224 156 222 128Z" fill="#e8b98a" {s()}/><path d="M212 84C220 40 262 34 284 8C300 34 342 44 348 84Q280 62 212 84Z" fill="{R}" {s()}/><path d="M206 86Q280 62 354 86" fill="none" stroke="{K}" stroke-width="18"/><path d="M206 86Q280 62 354 86" fill="none" stroke="{G}" stroke-width="8"/><path d="M280 104C262 118 260 138 280 138S298 118 280 104Z" fill="#e0906a" {s(5)}/><circle cx="254" cy="106" r="5" fill="{K}"/><circle cx="306" cy="106" r="5" fill="{K}"/><path d="M240 94q14-10 26 0M294 94q14-10 26 0" fill="none" {s(6)}/><path d="M264 152Q280 {162 if v else 146} 296 152" fill="none" {s(5)}/>'
    hills = ['M60 252C110 196 180 178 238 190C262 160 300 160 324 190C390 178 452 204 500 246V340H60Z', 'M60 300C130 238 220 236 280 272C340 238 430 240 500 292V340H60Z']
    if v:
        o = face + f'<path d="M226 128C230 176 250 150 280 164C310 150 330 176 334 128C346 170 340 190 324 196L280 214L238 196C220 188 216 166 226 128Z" fill="#e8641b" {s()}/>' + ''.join(f'<path d="{h}" fill="#e8641b" {s()}/>' for h in hills)
        o += ''.join(f'<path d="M{x} {y}q{-10 if x < 280 else 10} 30 {-30 if x < 280 else 30} 56" fill="none" stroke="#8f3208" stroke-width="5"/>' for x, y in [(160, 206), (200, 204), (238, 206), (324, 206), (366, 202), (410, 208), (130, 272), (180, 262), (232, 268), (330, 268), (384, 262), (436, 272), (280, 226), (270, 284), (292, 290)])
        o += f'<g transform="translate(420 244) rotate(24) scale(.42)">{T["comb"]}</g>' + mouse(138, 252) + mouse(170, 262, .62) + f'<path d="M352 292L382 252" {s(8)}/><ellipse cx="388" cy="244" rx="10" ry="14" transform="rotate(38 388 244)" fill="#c9d2ea" {s(5)}/>'
        return window(o, 1, '#7cc4e8') + pica(52, 40, .062)
    trees = ''.join(f'<path d="M{x} {y}v14" {s(6)}/><path d="M{x - 12} {y}L{x} {y - 30}L{x + 12} {y}Z" fill="#1f6b2a" {s(4)}/>' for x, y in [(130, 220), (170, 208), (400, 212), (440, 226), (200, 262), (360, 264), (420, 262)])
    o = face + f'<path d="{hills[0]}" fill="#58b04a" {s()}/><path d="{hills[1]}" fill="{GR}" {s()}/>' + trees + f'<path d="M238 330C250 300 300 300 286 272" fill="none" stroke="#e6cf9c" stroke-width="14"/>' + mouse(300, 318, .8)
    return window(o, 0, '#7cc4e8') + pica(52, 40, .062)
mouse = lambda x, y, k=1: f'<g transform="translate({x} {y}) scale({k})"><path d="M20 4C40 10 34-16 50-10" fill="none" {s(4)}/><path d="M-26 4C-20-14 14-20 22 6Z" fill="#b9b3ad" {s(4)}/><circle cx="-8" cy="-12" r="7" fill="#e9a5a5" {s(3)}/><circle cx="-17" cy="-3" r="2.500" fill="{K}"/></g>'
def dwarf(x, y, k=1, arms=0):
    a = f'<path d="M-20-10C-40-20-44-44-38-60M20-10C40-20 44-44 38-60" fill="none" {s(18)}/><path d="M-20-10C-40-20-44-44-38-60M20-10C40-20 44-44 38-60" fill="none" stroke="{B}" stroke-width="9"/>' if arms else ''
    return f'<g transform="translate({x} {y}) scale({k})">{a}<path d="M-24 40V-8Q0-24 24-8V40Z" fill="{B}" {s(5)}/><path d="M-26 20H26" stroke="{G}" stroke-width="7"/><path d="M-22-22C-24-52 24-52 22-22C26 4 10 22 0 26C-10 22-26 4-22-22Z" fill="#e8641b" {s(5)}/><path d="M-18-26C-18-46 18-46 18-26Q0-14-18-26Z" fill="#e8b98a" {s(4)}/><path d="M-24-34L4-78L24-34Q0-44-24-34Z" fill="{R}" {s(5)}/><circle cx="-7" cy="-31" r="2.500" fill="{K}"/><circle cx="7" cy="-31" r="2.500" fill="{K}"/><circle cy="-22" r="5" fill="#e0906a" {s(3)}/></g>'
def boots(v):
    o = f'<path d="M60 262Q280 232 500 262V340H60Z" fill="#e6e9f2" {s()}/>' + moon(420, 82) + stars([(330, 60), (372, 130), (460, 140), (300, 110), (250, 50)])
    o += f'<path d="M96 276V156H238V276Z" fill="{BR}" {s()}/><path d="M80 160L167 78L254 160Z" fill="{R}" {s()}/><path d="M96 196H238M96 236H238" {s(4)}/><path d="M112 200V162H156V200Z" fill="{G if not v else N}" {s(5)}/>'
    o += f'<path d="M178 276V196Q200 172 222 196V276Z" fill="{"#5a3212" if not v else G}" {s(5)}/>' + ('' if v else f'<circle cx="212" cy="236" r="4" fill="{G}"/><g transform="translate(134 196)"><path d="M-18 4V-8H18V4Z" fill="{W}" {s(3)}/><circle cx="-6" cy="-12" r="9" fill="#e8b98a" {s(3)}/><path d="M-14-16L-26-26L-2-22Z" fill="{R}" {s(3)}/></g>')
    if v: o += dwarf(246, 248, .8, 1)
    for x, y in [(276, 286), (316, 304), (356, 284), (396, 302), (436, 282), (474, 300)]:
        o += f'<g transform="translate({x} {y})"><ellipse rx="13" ry="7" fill="#7d88ad"/><rect x="{-24}" y="-6" width="8" height="12" rx="2" fill="#7d88ad"/></g>'
    if v: o += f'<path d="M476 232C420 200 350 204 296 232M296 232l26-2M296 232l12-20" fill="none" stroke="{G}" stroke-width="8"/>' + at(400, 170, .42, T['boot'])
    return window(o, v) + (pica(556, 60, .062, -1))
SONG = {'candle': candle, 'rope': bellrope, 'comb': beard, 'boot': boots}

# ---------------------------------------------------------------- places
def mountains(sky, far, near): return f'<path d="M-20-20H640V480H-20Z" fill="{sky}"/><path d="M-20 300L80 150L150 240L260 90L380 250L470 140L640 320V480H-20Z" fill="{far}" {s()}/><path d="M232 128L260 90L292 132L272 144L258 126L246 146ZM58 184L80 150L104 180L88 186L78 178Z" fill="{W}" {s(4)}/><path d="M-20 350Q160 290 320 340T640 330V480H-20Z" fill="{near}" {s()}/>'
def hut():
    o = f'<path d="M0 0H600V440H0Z" fill="#7a4a20"/>' + ''.join(f'<path d="M0 {y}H600" {s(4)}/>' for y in range(44, 350, 44)) + ''.join(f'<path d="M{x} {y}v44" {s(4)}/>' for x, y in [(120, 0), (420, 44), (60, 88), (560, 88), (180, 132), (500, 176), (90, 220), (330, 264), (560, 264)])
    o += f'<path d="M0 350H600V440H0Z" fill="#4d2c10"/><path d="M0 350H600" {s(7)}/><path d="M80 350L50 440M210 350L200 440M340 350L350 440M470 350L500 440" {s(4)}/>'
    o += f'<g><clipPath id="w"><path d="M40 240V110Q120 30 200 110V240Z"/></clipPath><g clip-path="url(#w)"><g transform="translate(20 10) scale(.42 .6)">{mountains("#2d4fa8", "#6f7fb5", "#33406f")}</g>' + ''.join(f'<path d="M{x} {y}l-9 26" stroke="#c9d8ff" stroke-width="4"/>' for x, y in [(60, 110), (90, 150), (120, 80), (140, 170), (170, 120), (186, 190), (74, 200), (110, 216), (156, 60)]) + f'</g><path d="M40 240V110Q120 30 200 110V240Z" fill="none" {s(16)}/><path d="M40 240V110Q120 30 200 110V240Z" fill="none" stroke="{G}" stroke-width="7"/><path d="M120 62V240M40 156H200" {s(7)}/><path d="M26 246H214" {s(18)}/><path d="M26 246H214" stroke="{BR}" stroke-width="8"/></g>'
    # the shelf, the leak, the perch
    o += f'<path d="M430 130H580" {s(16)}/><path d="M430 130H580" stroke="{BR}" stroke-width="7"/>' + at(462, 96, .3, T['candle']) + at(520, 98, .3, T['tooth']) + f'<path d="M548 122V92Q556 82 566 92V122Z" fill="{GR}" {s(5)}/><path d="M552 82h10" {s(8)}/>'
    o += f'<path d="M500 420V262M452 262H548M470 424H532" {s(18)}/><path d="M500 420V262M452 262H548M470 424H532" stroke="{BR}" stroke-width="8"/>'
    o += f'<g transform="translate(190 10) scale(.66)">{DOCTOR}</g>'
    o += f'<path d="M66 380C50 420 70 432 104 432S156 420 142 380Z" fill="#3b4a63" {s(7)}/><path d="M58 378H150" {s(12)}/><path d="M104 300V318M104 336v12" stroke="#7fb0ff" stroke-width="7"/>'
    return o
def fly():
    wing = f'<path d="M-6-8C-60-70-150-100-230-76C-216-58-200-52-190-50C-204-44-212-34-214-26C-190-24-176-26-168-28C-176-18-178-8-176 0C-130 10-60 14 6 22Z" fill="{B}" {s(9)}/><path d="M-6-8C-40-50-80-66-120-70C-110-30-60-2 6 16Z" fill="{W}" {s(8)}/><path d="M-196-60L-110-34M-200-30L-104-14M-166-4L-90 0" {s(5)}/>'
    return f'<g transform="translate(262 150)"><path d="M-60 26L-210 86L-190 104L-214 124L-36 56Z" fill="#12a08c" {s(9)}/><g transform="translate(20 6) rotate(14) scale(1 .8)">{wing}</g><path d="M-80 34C-50-14 40-26 90-6C104 30 40 66-10 62C-46 60-70 50-80 34Z" fill="{K}" {s(8)}/><path d="M-40 46C0 66 50 54 80 24C60 60 10 74-40 46Z" fill="{W}" {s(6)}/><g transform="translate(70 0) rotate(-6) scale(.3) translate(-900 -640)">{PICA[PICA.rindex(chr(60) + "path d=" + chr(34) + "M760 660"):]}</g><g transform="translate(0 0) rotate(26)">{wing}</g></g>'
def themap():
    o = f'<path d="M20 34Q150 14 300 30T580 26Q596 200 580 400Q440 424 300 408T22 412Q6 210 20 34Z" fill="#f0dcae" {s(7)}/>'
    hill = lambda x, y, k=1: f'<g transform="translate({x} {y}) scale({k})"><path d="M-40 26L0-34L40 26Z" fill="#c9a25e" {s(6)}/><path d="M-12-16L0-34L13-14L4-8L-3-16Z" fill="{W}" {s(3)}/><path d="M6 0L16 18" {s(4)}/></g>'
    o += ''.join(hill(*a) for a in [(236, 120, .9), (196, 150, .8), (366, 106, .8), (404, 140, .9), (250, 190, .7)])
    o += f'<path d="M420 30C400 90 470 130 446 190C430 230 500 260 480 330C472 370 500 390 506 412" fill="none" {s(26)}/><path d="M420 30C400 90 470 130 446 190C430 230 500 260 480 330C472 370 500 390 506 412" fill="none" stroke="#4f9fe0" stroke-width="16"/>'
    # hut
    o += f'<g transform="translate(300 200)"><path d="M-30 30V-4H30V30Z" fill="{BR}" {s(6)}/><path d="M-42 0L0-40L42 0Z" fill="{R}" {s(6)}/><path d="M-8 30V8H10V30Z" fill="{K}"/><path d="M20-26V-46" {s(9)}/></g>'
    # abbey
    o += f'<g transform="translate(118 312)"><path d="M-52 40V-10H20V40Z" fill="#d9c391" {s(6)}/><path d="M-60-8L-16-40L28-8Z" fill="{B}" {s(6)}/><path d="M20 40V-40H54V40Z" fill="#d9c391" {s(6)}/><path d="M12-38L37-84L62-38Z" fill="{B}" {s(6)}/><path d="M37-84V-104M28-96H46" {s(5)}/><path d="M-30 40V16Q-18 4-6 16V40ZM30-6V-20Q37-28 44-20V-6Z" fill="{K}"/></g>'
    # quarry
    o += f'<g transform="translate(384 320)"><path d="M-56 44L-44-20L-8-44L36-34L58 44Z" fill="#8f8a86" {s(6)}/><path d="M-22 44V6Q0-20 24 6V44Z" fill="{K}"/><path d="M-22 44V6M24 44V6M-28 4H30" {s(14)}/><path d="M-22 44V6M24 44V6M-28 4H30" stroke="{BR}" stroke-width="6"/><path d="M-46 0l12 8M40-8l8 20" {s(4)}/><path d="M44-30L70-62M54-66Q74-70 84-48" fill="none" {s(7)}/></g>'
    # bridge and the unknown
    o += f'<g transform="translate(452 172) rotate(14)"><path d="M-46 14Q0-34 46 14" fill="none" {s(26)}/><path d="M-46 14Q0-34 46 14" fill="none" stroke="#c9b48a" stroke-width="15"/></g>'
    for x, y, k in [(520, 80, 1), (546, 150, .8), (540, 230, .9), (548, 310, .8), (90, 90, 1), (60, 170, .8)]: o += f'<g transform="translate({x} {y}) scale({k})"><path d="M-44 20C-64 0-40-22-24-14C-18-38 18-38 22-14C44-22 60 4 40 20Z" fill="#fff" {s(5)}/><path d="M-16 6q12-12 22 0M10 4q10-8 18 2" fill="none" {s(3)}/></g>'
    return o
def troll(x, y, k):
    return f'<g transform="translate({x} {y}) scale({k})"><path d="M-110 120C-140 20-90-40 0-44C90-40 140 20 110 120Z" fill="#5f8f4a" {s(9)}/><path d="M-70 120C-60 60 60 60 70 120Z" fill="#a9c47c" {s(6)}/><path d="M-60-30C-80-110-40-150 0-150S80-110 60-30C50 10-50 10-60-30Z" fill="#6fa356" {s(9)}/><path d="M-58-90L-110-116L-62-56M58-90L110-116L62-56" fill="#6fa356" {s(8)}/><path d="M-36-146L-52-190L-14-152M36-146L52-190L14-152" fill="{W}" {s(6)}/><path d="M0-92C-26-70-30-44 0-40S26-70 0-92Z" fill="#8dbb6b" {s(6)}/><circle cx="-28" cy="-92" r="15" fill="{W}" {s(6)}/><circle cx="28" cy="-92" r="15" fill="{W}" {s(6)}/><circle cx="-26" cy="-88" r="6" fill="{K}"/><circle cx="26" cy="-88" r="6" fill="{K}"/><path d="M-46-112H-10M10-112H46" {s(9)}/><path d="M-42-74q14 8 28 0M14-74q14 8 28 0" fill="none" stroke="#3b2a66" stroke-width="7"/><path d="M-38-20Q0-34 38-20" fill="none" {s(7)}/><path d="M-26-24V-44L-14-26ZM26-24V-44L14-26Z" fill="{W}" {s(4)}/><path d="M-100 20C-150 40-140 100-96 104M100 20C150 40 140 100 96 104" fill="none" {s(40)}/><path d="M-100 20C-150 40-140 100-96 104M100 20C150 40 140 100 96 104" fill="none" stroke="#5f8f4a" stroke-width="24"/></g>'
def mum(x, y, k):
    t = troll(0, 0, 1).replace('#6fa356', '#8f6fc0').replace('#5f8f4a', '#5b3f96').replace('#a9c47c', '#e8b7d8').replace('#8dbb6b', '#a98ad8')
    scarf = f'<path d="M-72-62C-104-150-50-206 0-206S104-150 72-62C64-110 44-132 0-134S-64-110-72-62Z" fill="{R}" {s(9)}/><path d="M-66-40Q-30 14 0 14T66-40Q40-4 0-2T-66-40Z" fill="{R}" {s(8)}/><path d="M0 8L-34 44L-8 38L0 14L8 38L34 44Z" fill="{R}" {s(7)}/>' + ''.join(f'<circle cx="{a}" cy="{b}" r="8" fill="{W}"/>' for a, b in [(-62, -128), (-36, -168), (0, -182), (36, -168), (62, -128)])
    pin = f'<g transform="translate(112 74) rotate(28)"><path d="M0-128V96" {s(20)}/><path d="M0-128V96" stroke="{W}" stroke-width="9"/><path d="M-20-96H20V54H-20Z" fill="#d99a4e" {s(8)}/></g><circle cx="106" cy="100" r="24" fill="#5b3f96" {s(8)}/>'
    return f'<g transform="translate({x} {y}) scale({k})">{t}{scarf}{pin}</g>'
def bridge(over=0):
    o = mountains('#1d2f7a', '#56649e', '#27345f') if not over else mountains('#e8641b', '#8a3a7a', '#4a1f5e') if over == 2 else mountains('#8fd0f0', '#7e9bd0', '#4fa04a')
    o += moon(90, 70, 30).replace(N, '#1d2f7a') + stars([(180, 40), (330, 50), (540, 60), (420, 90)]) if not over else f'<circle cx="{84 if over == 2 else 500}" cy="86" r="44" fill="{G}" {s(7)}/>'
    o += f'<path d="M150 440Q300 330 450 440Z" fill="#2f6fc0" {s()}/><path d="M220 424q20-10 40 0M320 430q20-10 40 0" fill="none" stroke="{W}" stroke-width="5"/>'
    o += f'<path d="M-20 330C120 330 180 280 300 280S480 330 640 330V460H470C460 380 400 352 300 352S140 380 130 460H-20Z" fill="#b8a27a" {s(8)}/><path d="M-20 318C120 318 180 266 300 266S480 318 640 318" fill="none" {s(24)}/><path d="M-20 318C120 318 180 266 300 266S480 318 640 318" fill="none" stroke="#d9c391" stroke-width="13"/><path d="M160 340l30-14M240 322l34-4M330 318l34 6M420 330l28 14M80 380h40M60 420h44M490 380h40M520 420h40" {s(5)}/>'
    if over == 2: o += mum(300, 192, .84)
    elif over: o += troll(150, 246, .42) + mum(66, 250, .5) + f'<g transform="translate(300 -20) scale(.55)">{DOCTOR}</g>' + at(150, 30, .42, fly())
    else: o += troll(300, 176, .88)
    return o
def reteto():
    return f'<path d="M60 180L40 270H170L150 180Z" fill="{BR}" {s(6)}/><path d="M30 176L108 152L186 176L108 196Z" fill="{W}" {s(6)}/><path d="M108 154V194M52 174l44-12M120 162l44 12" fill="none" {s(4)}/>' + pica(16, 20, .085) + f'<path d="M176 56C200 40 224 40 240 52M182 80C206 70 226 72 240 82" fill="none" {s(4)}/><g transform="translate(300 170)"><path d="M-44 100C-44 20-24-10 0-10S44 20 44 100Z" fill="#7a4a1c" {s(6)}/><circle cy="-34" r="28" fill="#e8b98a" {s(6)}/><path d="M-28-40Q0-22 28-40Q22-66 0-66T-28-40Z" fill="#7a4a1c" {s(5)}/><circle cy="-60" r="11" fill="#e8b98a" {s(4)}/><path d="M-14-30l10 4M14-30l-10 4M-8-14q8-6 16 0" fill="none" {s(4)}/></g>'
def leonarda():
    ln = lambda p, w=5: f'<path d="{p}" fill="none" stroke="#6b2d12" stroke-width="{w}"/>'
    return ln('M150 200V60H270V200ZM150 76H270M210 76V200M200 130v14M220 130v14M140 60L210 36L280 60Z', 6) + ln('M160 200v14M260 200v14', 8) + f'<g transform="translate(210 262) scale(.42)">{T["tooth"]}</g>' + ln('M120 230V120M120 120l-12 22M120 120l12 22M300 230V120M300 120l-12 22M300 120l12 22', 6) + ln('M60 306H360M90 316H330') + ln('M170 236q8-10 16-4M234 236q8-6 16 2') + ln('M36 70q12-10 20 0t20 0M36 90q12-10 20 0t20 0M36 110q12-10 20 0M330 60q12-10 20 0t20 0M330 80q12-10 20 0M44 200q12-10 20 0t20 0M340 180q12-10 20 0t18 0', 4)
SHOTS = {'bridge-mother': ((0, 0, 600, 440), lambda: bridge(2)), 'hut': ((0, 0, 600, 440), hut), 'pica-fly': ((10, -30, 510, 330), fly), 'map': ((0, 0, 600, 430), themap), 'bridge': ((0, 0, 600, 440), bridge), 'bridge-over': ((0, 0, 600, 440), lambda: bridge(1)), 'reteto': ((0, 0, 370, 290), reteto), 'leonarda': ((20, 20, 380, 310), leonarda),
         'pica': ((570, 150, 960, 1790), lambda: PICA)}
for k in T: SHOTS['thing-' + k] = ((-112, -118, 224, 224), lambda k=k: T[k])
for k, f in SONG.items():
    for v in (0, 1): SHOTS[f'song-{k}-{v}'] = ((36, -4, 490, 352), lambda f=f, v=v: f(v))
WIDTH = {'hut': 900, 'map': 900, 'bridge': 900, 'bridge-mother': 900, 'bridge-over': 900, 'pica': 300, 'pica-fly': 460, 'reteto': 560, 'leonarda': 560}
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1300, 'height': 1300}); done = []
        for n, ((x, y, w, h), f) in SHOTS.items():
            if len(sys.argv) > 1 and not any(n.startswith(a) for a in sys.argv[1:]): continue
            pw = WIDTH.get(n, 760 if n.startswith('song') else 300); ph = round(pw * h / w)
            flt = '' if n.startswith('pica') or n.startswith('thing') else 'filter:url(#ink)'
            g.set_content(f'<body style="margin:0;background:none">{INK}<svg id="x" viewBox="{x} {y} {w} {h}" width="{pw}" height="{ph}" style="display:block;{flt}" stroke-linejoin="round" stroke-linecap="round">{f()}</svg>')
            im = Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))); im.save(OUT / f'{n}.webp', quality=86, method=6); done.append((n, im))
        b.close()
    if os.environ.get('SHEET'):
        S = Image.new('RGB', (1600, 1500), (230, 207, 156)); cx = cy = rowh = 0
        for n, im in done:
            im = im.convert('RGBA'); im.thumbnail((315, 290)); 
            if cx + im.width > 1600: cx = 0; cy += rowh + 6; rowh = 0
            S.paste(im, (cx, cy), im); cx += im.width + 8; rowh = max(rowh, im.height)
        S.save(os.environ['SHEET'])
