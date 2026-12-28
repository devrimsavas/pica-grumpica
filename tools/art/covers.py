"""The covers of the five books on his shelf: python3 covers.py"""
import io, random
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
from draw import K, W, R, B, G, INK, pica
from scenes import P, L, C, at, FONT
from east import E, rot, SKIN
from stones import eye, word
OUT = Path(__file__).parent / '../../public/art'
t = lambda y, s, z, c=G, x=318, r=0: word(x, y, s, z, c, r)
note = lambda x, y, r=0: rot(x, y, r, L('M0 0V-44L26-52V-10', K, 13) + L('M0 0V-44L26-52V-10', G, 5) + E(-7, 2, 11, 8, G, 5) + E(19, -8, 11, 8, G, 5))
def book(base, dark, inside, brass=G, edge=1):
    """Boards, spine, the pages between them, and brass on the corners."""
    o = P('M58 60H574V772H58Z', '#f8e6b4', 10) + L('M566 74V764M550 78V764M70 764H560', '#c9a86a', 5)
    o += P('M34 30Q34 20 46 20H540Q552 20 552 32V738Q552 750 540 750H46Q34 750 34 738Z', base, 12) + P('M34 30Q34 20 46 20H92V750H46Q34 750 34 738Z', dark, 9) + ''.join(P(f'M28 {y}H98V{y + 26}H28Z', brass, 7) for y in (86, 236, 386, 536, 660))
    if edge: o += L('M128 52H520V718H128Z', K, 13) + L('M128 52H520V718H128Z', brass, 5) + ''.join(P(d, brass, 8) + C(x, y, 7, dark, 5) for d, x, y in (('M552 20V96L476 20Z', 530, 42), ('M552 750V674L476 750Z', 530, 728)))
    return o + inside
S = {}
# she writes from right to left, and has set a cup down on it
S['leonarda'] = book('#c8461a', '#7a230a', t(122, 'The Diaries of', 50) + t(188, 'Leonarda', 78) + t(252, 'Vincinni', 66) + L('M180 296H468V584H180Z', K, 14) + L('M180 296H468V584H180Z', W, 6) + C(324, 444, 158, 'none', 14) + C(324, 444, 158, 'none', 6).replace(K, W) + pica(154, 278, .162) + f'<g transform="translate(648 0) scale(-1 1)">{word(330, 672, "volume nine", 46, W)}</g>' + '<g opacity=".5">' + C(196, 640, 44, 'none', 7).replace(K, '#5a1804') + '</g>')
# a serious work about birds, with one of them on it
S['reteto'] = book('#1b3f9a', '#0c1f5a', t(118, 'On the Fondness of', 42) + t(192, 'Magpies', 84) + t(254, 'for Poetry', 58) + P('M324 604C230 560 170 560 156 584V470C190 440 270 446 324 484C378 446 458 440 492 470V584C478 560 418 560 324 604Z', W, 9) + L('M324 486V600', K, 7) + L('M184 492q50-14 108 18M184 518q50-14 108 18M466 492q-50-14-108 18M466 518q-50-14-108 18', '#8a7a5a', 5) + pica(192, 262, .126) + note(190, 400, -12) + note(440, 360, 10) + note(478, 440, -6) + t(678, 'by Reteto', 44, W))
# to be held up before a prince
S['anura'] = book('#1f8f3c', '#0c5220', t(118, 'Mirror for', 56) + t(182, 'Amphibious', 60) + t(248, 'Princes', 72) + E(324, 452, 152, 176, G, 11) + E(324, 452, 122, 146, '#d8f2fb', 8) + L('M246 372l34-38M236 414l74-84', '#fff', 9)
    + P('M222 520C212 440 256 404 324 404S436 440 426 520C420 566 228 566 222 520Z', '#6fd04a', 9) + C(270, 412, 31, '#6fd04a', 8) + C(378, 412, 31, '#6fd04a', 8) + eye(270, 412, 18) + eye(378, 412, 18) + L('M262 500Q324 536 386 500', K, 8) + C(312, 470, 4, K, 0) + C(336, 470, 4, K, 0) + P('M276 382L264 320L300 346L324 304L348 346L384 320L372 382Z', G, 8) + C(324, 362, 8, R, 5) + P('M300 620H348V654H300Z', G, 8) + t(700, 'bitten by the author’s employer', 25, W))
# there was only ever one half of it
S['halvard'] = '<clipPath id="half"><path d="M0 0H330L300 40L340 92L304 150L346 210L306 268L344 330L302 390L342 452L304 514L346 574L306 634L342 694L310 750L330 810H0Z"/></clipPath><g clip-path="url(#half)">' + book('#ff9a1a', '#a84e00', t(132, 'A Treatise', 58, W) + t(204, 'on Halves', 66, W) + C(324, 430, 134, SKIN, 10) + P('M186 416C176 260 472 260 462 416C420 340 228 340 186 416Z', '#7a3f1a', 9) + eye(270, 420, 19) + eye(378, 420, 19) + P('M312 430C304 474 344 474 336 430Z', '#e0906a', 7) + L('M262 500Q324 546 386 500', K, 9) + P('M200 562Q324 520 448 562V620H200Z', B, 9) + t(690, 'Volume Two', 54, W), '#e8281a') + '</g>' + L('M330 0L300 40L340 92L304 150L346 210L306 268L344 330L302 390L342 452L304 514L346 574L306 634L342 694L310 750L330 790'.replace('M330 0L300 40', 'M314 20L300 40').replace('L330 790', 'L322 772'), K, 12) + L('M430 20V750', '#1d120a66', 6, 'stroke-dasharray="6 26"')
# printed during a consultation
hop = ''.join(word(x, y, c, 74, G, r) for x, y, c, r in ((166, 206, 'H', -8), (222, 184, 'i', 6), (258, 212, 'c', -4), (308, 178, 'c', 10), (356, 208, 'u', -6), (412, 182, 'p', 8), (462, 212, 's', -10)))
S['ottoline'] = book('#7a2fb0', '#43106a', t(118, 'On', 52) + hop + t(276, 'in Large Objects', 44, W) + C(324, 470, 160, '#ffd21f', 10) + P('M188 562C230 520 250 400 284 392Q324 408 364 392C398 400 418 520 460 562C420 640 228 640 188 562Z', '#c2306a', 10) + P('M284 392Q324 372 364 392Q352 420 340 404Q324 430 312 404Q296 418 284 392Z', R, 7) + eye(292, 486, 21) + eye(356, 486, 21) + E(324, 546, 17, 22, '#4a0a22', 7) + ''.join(P(f'M{x} {y}l12-14l18 6l2 20l-20 8Z', R, 7) for x, y in ((236, 366), (384, 342), (306, 326))) + word(424, 402, 'hup', 44, W, 14) + t(694, 'by Dame Ottoline Quill', 32, W))
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 700, 'height': 900})
        for n, x in S.items():
            g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT})}}</style><body style="margin:0;background:none"><b style="font-family:B;position:absolute;left:-99px">x</b>{INK}<svg id="x" viewBox="10 0 580 790" width="580" height="790" style="display:block;filter:url(#ink)" stroke-linejoin="round" stroke-linecap="round">{x}</svg>'); g.evaluate('document.fonts.ready')
            Image.open(io.BytesIO(g.locator('#x').screenshot(omit_background=True))).save(OUT / f'cover-{n}.webp', quality=87, method=5)
        b.close()
