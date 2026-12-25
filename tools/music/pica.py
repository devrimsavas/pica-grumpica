"""The two tunes of the game, for harp, recorder, violin, celli and frame drum, all of them real recordings (CC0: VCSL, VSCO 2 CE).
The melody is written down from the guitar recordings, note by note: one bar a line, eight steps in each, note and length.
First load.py, then: python3 pica.py OUTDIR"""
import sys, os
import numpy as np
import band
from band import SR, samp, lp, put, harp, drone, finish, rng
NOTE = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
midi = lambda s: NOTE[s[:-1]] + 12 * (int(s[-1]) + 1)
A = '''B3 2 A3 1 G3 1 F#3 2 E3 2
G3 1 E3 1 E3 2 F#3 2 G3 2
B3 2 A3 1 G3 1 F#3 2 E3 2
D3 2 A3 1 B3 1 A3 1 G3 2 F#3 1
E3 1 D3 1 G3 2 B3 2 B3 1 D4 1
C4 2 B3 2 A3 1 G3 1 F#3 1 E3 1
E3 3 G3 1 F#3 2 E3 2
E3 6 - 2'''
B = '''B3 1 G3 1 B3 1 G3 2 A3 1 B3 2
A3 1 B3 1 B3 2 B3 1 B3 1 F#4 2
- 1 B3 1 D4 1 E4 2 B3 1 B3 1 A3 1
G3 1 F#3 1 E3 1 F#3 1 E3 1 G3 1 B3 1 B3 1
G3 1 B3 1 C4 1 C4 1 G3 1 B3 1 G3 2
G3 1 G4 1 B3 2 B3 1 B3 1 D4 1 G3 1
B3 1 B3 1 B3 1 B3 2 B3 1 B3 2
A3 1 G3 1 F#3 2 F#3 1 E3 1 E3 2'''
CHORDS = ['Em Em', 'Em Bm', 'Em D', 'D G', 'Em G', 'C Em', 'Em Bm', 'Em Em', 'G Em', 'G Bm', 'Bm Em', 'Em Em', 'G C', 'G Em', 'Em G', 'D Em']
# from the second recording, after 1:13
C = '''G3 2 F#3 1 G3 1 A3 1 G3 1 A3 2
B3 2 A3 1 G3 1 F#3 1 E3 3
G3 1 A3 1 B3 2 G3 1 F#3 1 E3 2
E3 6 - 2'''
CHORDS += ['Em D', 'G Em', 'G Bm', 'Em Em']
ROOT = {'Em': 40, 'Bm': 47, 'D': 38, 'G': 43, 'C': 36}
AT = {A: 0, B: 8, C: 16}
def notes(text):
    out, t = [], 0
    for line in text.splitlines():
        p = line.split(); assert sum(map(int, p[1::2])) == 8, line
        for n, d in zip(p[::2], map(int, p[1::2])):
            if n != '-': out.append((t, midi(n), d))
            t += d
    return out
def begin(bars, step, lean=.04, skip=0.):
    """`lean`: every phrase of four bars breathes out at its end. `skip`: long and short steps by turns, for dancing."""
    e = np.arange(bars * 8 + 80); pos = e % 32; slow = 1 + lean * np.clip((pos - 26) / 5, 0, 1) + skip * np.where(e % 2, -1, 1)
    band.clock = np.concatenate([[0], np.cumsum(step * slow)]); band.T = lambda x: np.interp(x, np.arange(len(band.clock)), band.clock)
    band.L = int(band.T(bars * 8) * SR); band.N = band.L + 7 * SR; band.bus = {}; band.BARS = bars
def sing(k, bar, tune, v, oct, pan=.2, lpf=7000, xf=.07, skip=.16):
    """Notes melt into each other for two bars, then a breath. A note that comes again is tongued again."""
    al = notes(tune); T = band.T; s = bar * 8
    for i, (t, m, d) in enumerate(al):
        nx = al[i + 1] if i + 1 < len(al) else None; breath = nx is None or (t + d) % 16 == 0 or nx[0] != t + d; again = nx is not None and nx[1] == m
        first = i == 0 or al[i - 1][0] + al[i - 1][2] != t or t % 16 == 0; same = i > 0 and al[i - 1][1] == m
        a, b = T(s + t), T(s + t + d); out = .16 if breath else .05 if again else xf; dur = b - a + (-.07 + out if breath else -.02 if again else xf)
        x = samp(k, m + oct, dur, 0 if first else .05 if same else skip); n = len(x); w = np.ones(n); fi = min(n // 3, int((.06 if first else .03 if same else xf) * SR)); fo = min(n // 2, int(out * SR))
        w[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)); w[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))
        if b - a > .6: w *= 1 + .14 * np.sin(np.linspace(0, np.pi, n))
        put(k, max(0, a + rng.normal(0, .005)), lp(x * w[:, None], lpf) * v * (1.06 if t % 8 == 0 else .95), pan)
def melody(bar, tune, v, oct=12, ring=2.6):
    for t, m, d in notes(tune): harp(band.T(bar * 8 + t), m + oct, v * (1.08 if t % 4 == 0 else .86), ring)
def comp(bar, tune, v, pat=((0, 1), (7, .5), (12, .62), (7, .42)), ring=2.6):
    """Open fifths under everything, the way old harps like it."""
    for b in range(len(tune.splitlines())):
        for h, c in enumerate(CHORDS[AT[tune] + b].split()):
            for k, (iv, q) in enumerate(pat):
                if q: harp(band.T((bar + b) * 8 + h * 4 + k) + .004 * k, ROOT[c] + iv, v * q, ring, .14)
def beat(bar, bars, v, hits):
    S = band.S['drum']
    for b in range(bars):
        for k, q, n in hits: x = S[n]; put('drum', max(0, band.T((bar + b) * 8 + k) + rng.normal(0, .005)), lp(lp(x / np.abs(x).max(), 900), 1700) * v * q * rng.uniform(.86, 1.05), .06)
LOW, LOW2, HI, DULL = 'HDrumL_Hit_v3_rr1_Sum.wav', 'HDrumL_Hit_v3_rr2_Sum.wav', 'HDrumS_Hit_v3_rr2_Sum.wav', 'HDrumS_HitMuted_v3_rr1_Sum.wav'

def theme():
    begin(44, .358)
    melody(0, A, .85); comp(0, A, .5)
    sing('ten', 8, A, .56, 12); comp(8, A, .52); melody(8, A, .2, 0)
    sing('ten', 16, B, .6, 12); comp(16, B, .52); beat(16, 8, .3, ((0, 1, LOW), (6, .45, LOW2)))
    melody(24, C, .8); comp(24, C, .5); sing('alt', 24, C, .18, 24, -.2, 5000)
    sing('cel', 28, A, .52, 0, -.25, 3800, .1, .2); comp(28, A, .45); melody(28, A, .26); beat(28, 8, .34, ((0, 1, LOW), (4, .5, LOW2), (6, .35, HI)))
    sing('ten', 36, B, .62, 12); sing('vln', 36, B, .3, 12, -.3, 5200, .09, .3); comp(36, B, .5); beat(36, 8, .4, ((0, 1, LOW), (4, .55, LOW2), (6, .4, HI)))
    drone(((40, .5, -.35), (47, .4, .35)), ([0, 8, 24, 36, 44], [.35, .55, .5, .8, .4]), 6)
    finish('pica-theme', dict(harp=1, ten=1.75, alt=1.5, vln=1.3, cel=1.2, drone=.32, drum=.42), room=.42)
def dance():
    begin(40, .198, .02, .3); hop = ((0, 1), (0, 0), (12, .5), (7, .6)); step = ((0, 1, LOW), (2, .3, DULL), (3, .4, DULL), (4, .7, LOW2), (6, .4, HI), (7, .35, DULL))
    comp(0, C, .6, hop, 1.4); beat(0, 4, .4, step)
    melody(4, A, .8, 12, 1.5); comp(4, A, .55, hop, 1.4); beat(4, 8, .45, step)
    sing('alt', 12, B, .5, 24 - 12, .25, 6500, .045, .14); comp(12, B, .55, hop, 1.4); beat(12, 8, .5, step); melody(12, B, .25, 12, 1.4)
    sing('ten', 20, A, .55, 12, .15, 6500, .045, .15); melody(20, A, .4, 12, 1.4); comp(20, A, .55, hop, 1.4); beat(20, 8, .55, step)
    sing('vln', 28, B, .55, 12, -.25, 6000, .05, .3); comp(28, B, .55, hop, 1.4); beat(28, 8, .6, step); melody(28, B, .3, 12, 1.4)
    sing('ten', 36, C, .55, 12, .15, 6500, .045, .15); sing('vln', 36, C, .35, 12, -.25, 6000, .05, .3); comp(36, C, .55, hop, 1.4); beat(36, 4, .5, step)
    drone(((40, .5, -.3), (47, .42, .3)), ([0, 12, 28, 40], [.5, .6, .8, .5]), 3.4)
    finish('pica-dance', dict(harp=1, alt=1.5, ten=1.5, vln=1.45, drone=.28, drum=.44), room=.26)
if __name__ == '__main__':
    band.OUT = os.path.join(os.path.abspath(sys.argv[1]), ''); theme(); dance()
