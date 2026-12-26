"""The noise every stolen thing makes, tongues and splashes, and three places: the sea, the swamp, the fair.
python3 things.py   (needs numpy, scipy and ffmpeg; the crowd is made of Pica's own songs, many sizes at once)"""
import subprocess, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
OUT, SR = Path(__file__).parent / '../public/sound', 44100
(OUT / 'thing').mkdir(exist_ok=True); rng = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR
def band(x, lo, hi, n=2): return sosfilt(butter(n, [lo, hi], 'band', fs=SR, output='sos'), x)
def env(x, a=.004, r=.03): k = len(x); i = np.arange(k) / SR; return x * np.minimum(1, i / a) * np.minimum(1, (k / SR - i) / r)
def ping(f, d, parts=((1, 1),), dec=8):
    t = T(d); return env(sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * dec * h ** .5) for h, a in parts), .001)
def hiss(d, lo, hi, dec=0): t = T(d); return env(band(rng.normal(size=t.size), lo, hi) * np.exp(-t * dec), .004)
def knock(f, dec=30, d=.2): return ping(f, d, ((1, 1), (1.78, .6), (2.9, .35), (4.6, .15)), dec) + .5 * np.pad(hiss(.012, 800, 6000), (0, int(SR * d) - int(SR * .012)))
def slide(f0, f1, d, shape=1., rich=.3):
    t = T(d); f = f0 * (f1 / f0) ** ((t / d) ** shape); p = 2 * np.pi * np.cumsum(f) / SR; return env(np.sin(p) + rich * np.sin(2 * p) + rich * .5 * np.sin(3 * p), .008, .04)
def rasp(d, f0, f1, lo=200, hi=1800, torn=.5):
    """Lips, or something like them."""
    t = T(d); f = np.linspace(f0, f1, t.size) * (1 + .12 * np.sin(2 * np.pi * 7 * t)); p = np.cumsum(f) / SR % 1; x = (np.exp(-p * 7) - .14) * (1 + torn * rng.normal(size=t.size) * .6); return env(band(x, lo, hi), .015, .07)
def row(*xs, d=None):
    """(when, sound, loudness) laid one over another"""
    n = max(int(SR * a) + len(x) for a, x, _ in xs); o = np.zeros(max(n, int(SR * (d or 0))))
    for a, x, g in xs: i = int(SR * a); o[i:i + len(x)] += x * g / abs(x).max()
    return o
def read(name):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(OUT / f'{name}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, '<f4').astype(float)
def size(x, k): i = np.arange(0, len(x) - 1, k); return np.interp(i, np.arange(len(x)), x)
def save(name, x, top=.8, rate='96k', whole=False):
    x = x * top / abs(x).max()
    if not whole: x *= min(1, .13 / x.std()); x = np.concatenate([x, np.zeros(1200)])
    with wave.open('/tmp/w.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/w.wav', '-b:a', rate, '-map_metadata', '-1', str(OUT / f'{name}.mp3')], check=True)

GLASS = ((1, 1), (2.76, .5), (5.4, .25)); BELL = ((.5, .6), (1, 1), (1.2, .5), (1.5, .4), (2, .5), (2.7, .3), (4.1, .15)); caw = read('voice/caw-1'); caw = caw[np.argmax(abs(caw) > .02):][:int(SR * .42)]
snore = band(rasp(1.0, 34, 46, 90, 900), 90, 700)
THING = {
  'glasses': row((0, ping(2300, .5, GLASS, 9), .8), (.13, ping(2900, .7, GLASS, 8), 1)),
  'nightcap': row((0, snore, 1), (1.1, slide(900, 1500, .3, 1, .02), .16), (1.4, slide(1500, 620, .6, 1, .02), .16)),
  'candle': row((0, hiss(.5, 300, 1600, 6), 1), (.42, hiss(.5, 3000, 9000, 5), .12)),
  'rope': row((0, hiss(.18, 500, 1500), .15), (.2, ping(330, 2.3, BELL, 1.7), 1)),
  'feather': row(*[(i * .3, env(hiss(.28, 900, 4200), .12, .14), g) for i, g in enumerate((1, .7, .45))]),
  'tooth': row((0, knock(92, 14, .5), 1), (.02, hiss(.35, 200, 1400, 10), .4), (.3, knock(120, 20, .3), .35)),
  'comb': row(*[(i * .045, ping(880 * 2 ** (i / 11), .16, ((1, 1), (3.1, .3)), 26), .6 + .02 * i) for i in range(18)]),
  'boot': row(*[(i * .27, knock(150 if i % 2 else 190, 24, .22), 1 - .12 * i) for i in range(4)]),
  'pipe': row((0, slide(587, 592, .22, 1, .12) + .08 * hiss(.22, 1500, 6000), 1), (.24, slide(784, 790, .2, 1, .12) + .08 * hiss(.2, 1500, 6000), 1), (.46, slide(698, 1180, .4, 2.4, .12), .8)),
  'sock': row((0, slide(420, 1500, .55, 1.6, .35), 1), (.6, ping(1900, .3, ((1, 1), (2, .2)), 14), .5)),
  'slipper': row(*[(i * .34, env(hiss(.2, 250, 1900), .06, .1), .5) for i in range(4)], d=1.4),
  'jar': row((0, ping(1480, .6, GLASS, 8), 1), (.42, ping(1480, .6, GLASS, 8), .85)),
  'knob': row((0, rasp(.75, 38, 120, 500, 2600, .2), .7), (.8, knock(420, 40, .15), 1), (.9, knock(310, 34, .15), .6)),
  'joke': row(*[(i * .17, size(caw, 1.25 + .06 * (i % 2)) [:int(SR * .15)] * np.linspace(1, 0, int(SR * .15)), 1 - .1 * i) for i in range(6)]),
  'ladder': row(*[(i * .17, knock(300 * 2 ** (i / 6), 26, .22), .9) for i in range(4)], (.95, slide(900, 170, .45, 1, .1), .5), (1.42, knock(100, 18, .3), 1)),
  'jack': row(*[(i * .13, knock(900 + 60 * i, 60, .06), .3) for i in range(6)], (.92, env(np.sin(2 * np.pi * np.cumsum(260 * (1 + .55 * np.sin(2 * np.pi * 13 * T(.9)) * np.exp(-T(.9) * 3.5))) / SR) * np.exp(-T(.9) * 3), .003), 1), (.92, knock(200, 30, .2), .6)),
  'hanky': row((0, env(hiss(.3, 700, 3000), .2, .05), .25), (.36, rasp(.55, 120, 175, 250, 2000), 1), (.95, rasp(.25, 170, 240, 300, 2300), .7)),
  'leg': row(*[(t, knock(f, 34, .16), g) for t, f, g in ((0, 260, 1), (.16, 330, .6), (.28, 330, .6), (.42, 260, 1), (.58, 330, .6), (.7, 330, .6), (.84, 200, 1), (1.0, 200, 1))]),
  'clock': row(*[(i * .34, knock(1150 if i % 2 else 820, 70, .07), .6) for i in range(4)], (1.36, ping(780, 1.1, BELL, 4), .8)),
  'gloves': row(*[(t, hiss(.13, 500, 3500, 34), g) for t, g in ((0, 1), (.2, .8), (.4, 1), (.52, .8), (.64, 1))]),
  'toast': row(*[(t, hiss(.06, 1500, 8000, 40), g) for t, g in zip(np.sort(rng.uniform(0, .5, 22)), rng.uniform(.3, 1, 22))]),
  'bellows': row((0, env(hiss(.75, 200, 1100), .4, .3), .7), (.85, env(hiss(.8, 400, 2600), .1, .6), 1), (0, rasp(.7, 22, 30, 300, 1500, .1), .2)),
  'pocket': row((0, rasp(.38, 90, 210, 1200, 7000, .8), .8), (.5, ping(2350, .5, ((1, 1), (1.58, .7), (2.33, .4)), 10), .7), (.62, ping(2560, .5, ((1, 1), (1.58, .7), (2.33, .4)), 10), .5)),
  'spur': row(*[(i * .62 + j * .05, ping(3100 + 400 * j, .4, ((1, 1), (1.5, .5)), 12), .7 - .2 * j) for i in range(3) for j in range(3)]),
}
for n, x in THING.items(): save(f'thing/{n}', x, .72)
save('blep', row((0, slide(300, 900, .1, 1, .3), 1), (.09, env(band(rng.normal(size=int(SR * .06)), 600, 2600), .005, .03), .35), (.12, slide(700, 420, .09, 1, .2), .5)))
save('raspberry', rasp(.8, 62, 44, 160, 1500, .8))
save('plop', row((0, slide(240, 950, .11, 1.8, .05), 1), (.12, hiss(.4, 500, 3000, 9), .22), (.2, slide(420, 1100, .07, 1.5, .05), .4)))
save('ship', row((0, ping(1250, 1.3, BELL, 4), 1), (.3, ping(1250, 1.6, BELL, 4), .9)))

def ring_(n, at, x, g):
    """Lay x over an endless band: what runs over the end begins again at the front."""
    i = (int(at * SR) + np.arange(len(x))) % len(n); np.add.at(n, i, x * g)
def endless(d, lo, hi):
    n = int(SR * d); f = np.fft.rfftfreq(n, 1 / SR); s = rng.normal(size=f.size) + 1j * rng.normal(size=f.size); s *= np.exp(-.5 * (np.log(np.maximum(f, 1) / np.sqrt(lo * hi)) / (np.log(hi / lo) / 2.2)) ** 2); x = np.fft.irfft(s, n); return x / x.std()
# the sea: three slow swells, and far away a gull
D = 24; t = T(D); sea = endless(D, 120, 700) * (.55 + .45 * np.sin(2 * np.pi * 3 * t / D)) + .5 * endless(D, 700, 5000) * np.maximum(0, np.sin(2 * np.pi * 3 * t / D - 1)) ** 2 + .35 * endless(D, 400, 2500) * np.maximum(0, np.sin(2 * np.pi * 5 * t / D + 2)) ** 3
for at_, k in ((7.2, 1), (7.75, .93), (8.2, .9), (18.5, 1.1), (18.95, 1.05)): ring_(sea, at_, slide(1500 * k, 950 * k, .34, .7, .35), .16)
save('sea', sea, .6, whole=True)
# the swamp at night: crickets, and frogs who answer each other
D = 20; m = .16 * endless(D, 150, 600)
for c, f in enumerate((4150, 4620)):
    for i in range(int(D / (.8 + .25 * c))):
        chirp = np.concatenate([env(np.sin(2 * np.pi * f * T(.03)), .008, .012), np.zeros(int(SR * .018))] * 5); ring_(m, i * D / int(D / (.8 + .25 * c)) + .2 * c, chirp, .11)
one, king = read('croak'), read('croak-king')
for i in range(26): ring_(m, rng.uniform(0, D), size(one, rng.uniform(.75, 1.9)), rng.uniform(.12, .5))
for a in (4, 13.5): ring_(m, a, size(king, .92), .45)
save('marsh', m, .7, whole=True)
# the fair: forty people talking at the same time, pots, a laugh, and somebody with a pipe
D = 26; fair = .05 * endless(D, 150, 900); names = 'candle rope comb boot sock jar ladder jack hanky clock bellows spur'.split(); V = [read('voice/song-' + n) for n in names]
for i in range(64):
    v = size(V[i % 12], rng.choice([rng.uniform(.62, .8), rng.uniform(.8, 1.05), rng.uniform(1.05, 1.3)])); a = int(rng.uniform(0, max(1, len(v) - SR * 4))); w = v[a:a + int(SR * rng.uniform(2, 4))].copy(); near = rng.uniform(.12, 1) ** 2
    r = np.minimum(1, np.minimum(np.arange(len(w)), np.arange(len(w))[::-1]) / (SR * .25)); w = sosfilt(butter(2, 1100 + 2600 * near, fs=SR, output='sos'), w * r)
    for e, g in ((0, 1), (.031, .3), (.074, .2), (.13, .12)): ring_(fair, i * D / 64 + e, w, g * (.22 + .6 * near))
ha = row(*[(j * .19, size(V[4][int(SR * .5):int(SR * .62)], .8), 1 - .12 * j) for j in range(5)])
for a, x, g in ((3, THING['jar'], .16), (6.4, THING['comb'], .05), (9.8, ping(2350, .5, GLASS, 9), .1), (12.5, THING['boot'], .16), (16, THING['ladder'][:int(SR * .8)], .12), (19.3, ping(2900, .5, GLASS, 9), .08), (22, caw, .22)): ring_(fair, a, x / abs(x).max(), g)
for i, f in enumerate((587, 659, 740, 784, 880, 784, 740, 587, 659, 587)): ring_(fair, 13.4 + i * .24, slide(f, f * 1.004, .2, 1, .15), .06)
save('fair', fair, .75, '112k', whole=True)
