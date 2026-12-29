"""Music for the places, all of it made from Pica's own tune (pica.py): four real recorders, a Renaissance organ,
harp, celli, frame drum and tambourine (CC0: VCSL, VSCO 2 CE). The recorders blow straight, without trembling.
The harmony and the inner voices are found by rule: no hollow parallels, small steps, everybody in his own range.
First load.py, then: python3 consort.py OUTDIR [names…]"""
import itertools, os, pickle, re, subprocess, sys
import numpy as np
import band, pica
from band import SR, S, samp, lp, put, harp, rng
from pica import A, B, C, notes, begin, beat, LOW, LOW2, HI, DULL
LIB = '/tmp/t/music/lib/VCSL'; EXTRA = '/tmp/t/music/consort.pkl'
WIND, TAMB = 'Aerophones/Edge-blown Aerophones/', 'Idiophones/Struck Idiophones/'
SETS = {f'{k}{a}': f'{WIND}Baroque {n} Recorder/{d}/' for k, n in dict(s='Soprano', a='Alto', t='Tenor', b='Bass').items() for a, d in (('', 'Sustain'), ('.', 'Staccato'))} | {'o8': f"{WIND}Renaissance Organ/8'/", 'o4': f"{WIND}Renaissance Organ/4'/"}
def extra():
    if not os.path.exists(EXTRA):
        src = open('/tmp/t/music/load.py').read(); ns = {}; exec(src[:src.index('S={}')], ns); X = {}
        tree = subprocess.run(['git', '-c', 'core.quotepath=off', 'ls-tree', '-r', '--name-only', 'HEAD'], cwd=LIB, capture_output=True, text=True).stdout.splitlines()
        def fetch(p):
            q = '/tmp/t/music/x.wav'; open(q, 'wb').write(subprocess.run(['git', 'show', 'HEAD:' + p], cwd=LIB, capture_output=True, check=True).stdout); return ns['rd'](q)
        for k, d in SETS.items():
            X[k] = []
            for p in (p for p in tree if p.startswith(d) and p.endswith('.wav')):
                n = re.search(r'_([A-G])(#?)(-?\d)[_.]', os.path.basename(p)); x = fetch(p); e = np.abs(x).max(1); x = x[max(0, np.argmax(e > e.max() * .04) - 120):]
                m = ns['pitch'](x, (ns['PC'][n[1]] + (n[2] == '#')) % 12); mid = x[int(.02 * SR):int(.2 * SR)] if k[-1] == '.' else x[int(.3 * SR):int(1.3 * SR)]; X[k].append((m, x, np.sqrt((mid ** 2).mean()) + 1e-9))
            print(k, [round(m, 1) for m, *_ in sorted(X[k], key=lambda s: s[0])], round(float(np.median([len(x) for _, x, _ in X[k]])) / SR, 1), 's')
        X['tamb'] = [fetch(p) for p in tree if p.startswith(TAMB + 'Tambourine 2/Tamb2_') and ('Hit' in p or 'Shake' in p)]
        pickle.dump(X, open(EXTRA, 'wb'))
    S.update(pickle.load(open(EXTRA, 'rb')))

# ---- the tune in other lights
MINOR = [4, 6, 7, 9, 11, 0, 2]                                         # E F# G A B C D
def lift(tune, by):
    """The same tune some steps higher in the same scale: two steps, and E minor turns into G major."""
    out = []
    for t, m, d in tune: i = MINOR.index(m % 12) if m % 12 in MINOR else 5; o = (m - 4) // 12; i += by; out.append((t, 4 + 12 * (o + i // 7) + (MINOR[i % 7] - 4) % 12, d))
    return out
dorian = lambda tune: [(t, m + (m % 12 == 0), d) for t, m, d in tune]    # C becomes C sharp
TRIAD = dict(G=(7, 11, 2), D=(2, 6, 9), C=(0, 4, 7), Em=(4, 7, 11), Am=(9, 0, 4), Bm=(11, 2, 6), A=(9, 1, 4))
def chords(tune, bars, among, home, half):
    """One chord for every half bar: it should hold the notes of the tune, and walk by fourths and steps."""
    cost = []
    for h in range(bars * 2):
        c = {}
        for k in among:
            c[k] = 0
            for t, m, d in tune:
                a, b = max(t, h * 4), min(t + d, h * 4 + 4)
                if b > a: c[k] += (b - a) * (1.7 if a == h * 4 else 1) * (0 if m % 12 in TRIAD[k] else 1)
            if h == bars * 2 - 1 or h == bars * 2 - 2: c[k] += 0 if k == home else 9
            if h == bars - 1: c[k] += 0 if k == half else 2
        cost.append(c)
    def step(a, b):
        if a == b: return .9
        d = (TRIAD[b][0] - TRIAD[a][0]) % 12; return {5: 0, 7: .3, 2: .4, 10: .5, 9: .5, 3: .7, 8: .8, 4: 1.}.get(d, 1.6)
    best = {k: (v, [k]) for k, v in cost[0].items()}
    for c in cost[1:]: best = {k: min(((w + step(p[-1], k) + v, p + [k]) for w, p in best.values()), key=lambda z: z[0]) for k, v in c.items()}
    return min(best.values(), key=lambda z: z[0])[1]
def voices(tune, ch, top, ranges=((64, 81), (60, 74), (50, 65))):
    """Alto, tenor and bass under a tune whose notes sound `top` higher than written."""
    at = lambda s: next((m + top for t, m, d in tune if t <= s < t + d), None); rows = []
    for h, k in enumerate(ch):
        R = TRIAD[k]; m = at(h * 4) or 84; o = []
        for b in range(ranges[2][0], ranges[2][1] + 1):
            if b % 12 not in R[:2]: continue
            for t in range(max(b + 3, ranges[1][0]), ranges[1][1] + 1):
                if t % 12 not in R: continue
                for a in range(max(t + 2, ranges[0][0]), min(ranges[0][1], m) + 1):
                    if a % 12 not in R: continue
                    full = len({x % 12 for x in (a, t, b, m)} & set(R)); o.append(((m, a, t, b), (3 - full) * 2.2 + (1.6 if b % 12 == R[1] else 0) + (1.2 if R[1] in (b % 12,) and R[1] in (a % 12, t % 12) else 0) + max(0, a - t - 9) * .4 + (1 if a == m else 0)))
        rows.append(o)
    def move(p, q):
        c = sum(abs(x - y) * w for x, y, w in zip(p[1:], q[1:], (.3, .3, .13))) + sum(1.5 for x, y in zip(p[1:3], q[1:3]) if abs(x - y) > 5)
        for i, j in itertools.combinations(range(4), 2):
            if p[i] != q[i] and (p[i] - p[j]) % 12 == (q[i] - q[j]) % 12 in (0, 7) and p[j] != q[j]: c += 6
        return c + (.7 if p[1:] == q[1:] else 0)
    best = [(c, [v]) for v, c in rows[0]]
    for o in rows[1:]: best = [min(((w + move(p[-1], v) + c, p + [v]) for w, p in best), key=lambda z: z[0]) for v, c in o]
    path = min(best, key=lambda z: z[0])[1]; out = []
    for i in (1, 2, 3):
        z = []
        for h, v in enumerate(path):
            n = path[h + 1][i] if h + 1 < len(path) else None
            if n is not None and abs(n - v[i]) in (3, 4) and (h + i) % 3:            # walk through the note between
                mid = next(x for x in range(min(n, v[i]) + 1, max(n, v[i])) if x % 12 in SCALE); z += [(h * 4, v[i], 2), (h * 4 + 2, mid, 2)]
            elif z and z[-1][1] == v[i] and z[-1][2] == 4 and h % 2: z[-1] = (z[-1][0], v[i], 8)
            else: z.append((h * 4, v[i], 4))
        out.append(z)
    return out

# ---- playing
def blow(k, bar, tune, v, up=0, pan=0., lpf=6500, xf=.05, breath=16):
    """One player: straight tone, notes bound together, air at the end of every second bar."""
    T, s = band.T, bar * 8
    for i, (t, m, d) in enumerate(tune):
        nx = tune[i + 1] if i + 1 < len(tune) else None; prev = tune[i - 1] if i else None
        end = nx is None or nx[0] != t + d or (t + d) % breath == 0; new = prev is None or prev[0] + prev[2] != t or t % breath == 0 or prev[1] == m
        a, b = T(s + t), T(s + t + d); fade = .13 if end else xf; x = samp(k, m + up, b - a + (-.03 if end else xf), 0 if new else .09); n = len(x); w = np.ones(n); fi, fo = min(n // 3, int((.022 if new else xf) * SR)), min(n // 2, int(fade * SR))
        w[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)); w[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))
        put(k, max(0, a + rng.normal(0, .006)), lp(x * w[:, None], lpf) * v * (1.07 if t % 8 == 0 else .95), pan)
def tap(k, bar, tune, v, up=0, pan=0., who=lambda h: True, lpf=7500):
    """Short notes, tongued one by one. `who`: in which half bars this player plays."""
    for t, m, d in tune:
        if not who((bar * 8 + t) // 4): continue
        a = max(0, band.T(bar * 8 + t) + rng.normal(0, .006)); long = d > 2; dur = band.T(bar * 8 + t + d) - band.T(bar * 8 + t); x = samp(k if long else k + '.', m + up, dur * .82 if long else min(.32, dur * 1.1)); n = len(x); f = min(n // 2, int(.05 * SR)); w = np.ones(n); w[-f:] = np.cos(np.linspace(0, np.pi / 2, f)); put(k, a, lp(x * w[:, None], lpf) * v * (1.12 if t % 4 == 0 else .9), pan)
def organ(k, bar, tune, v, up=0, pan=0., lpf=5000):
    for t, m, d in tune:
        a, b = band.T(bar * 8 + t), band.T(bar * 8 + t + d); x = samp(k, m + up, b - a + .03); n = len(x); w = np.ones(n); f, g = min(n // 3, int(.03 * SR)), min(n // 2, int(.07 * SR)); w[:f] = np.linspace(0, 1, f); w[-g:] *= np.linspace(1, 0, g); put(k, max(0, a), lp(x * w[:, None], lpf) * v, pan)
def pluck(bar, tune, v, up=0, ring=2.2):
    for t, m, d in tune: harp(band.T(bar * 8 + t), m + up, v * (1.08 if t % 4 == 0 else .88), ring)
def lute(bar, ch, low, v, pat, ring=2.):
    """Broken chords: the bass first, then what lies above it."""
    for h, k in enumerate(ch):
        r = low + (TRIAD[k][0] - low) % 12; third = (TRIAD[k][1] - TRIAD[k][0]) % 12; N = (0, 7, 12, 12 + third, 19)
        for s, i, q in pat: harp(band.T((bar * 2 + h) * 4 + s) + .006 * i, r + N[i], v * q, ring, .12)
def jingle(bar, bars, v, hits):
    J = S['tamb']
    for b in range(bars):
        for k, q, i in hits: x = J[i % len(J)]; x = x[:int(.5 * SR)] / np.abs(x).max(); put('tamb', max(0, band.T((bar + b) * 8 + k) + rng.normal(0, .005)), lp(x, 7000) * v * q * rng.uniform(.85, 1.05), .3)

SCALE = set(MINOR)
def road():
    """The map: the tune in G major, for somebody with a long way to go and good weather."""
    global SCALE
    SCALE = set(MINOR); begin(48, .285, .05); G = 'G D C Em Am Bm'.split()
    a, b, c = (lift(notes(x), 2) for x in (A, B, C)); ca, cb, cc = chords(a, 8, G, 'G', 'D'), chords(b, 8, G, 'G', 'D'), chords(c, 4, G, 'G', 'D')
    m = notes(A); cm = chords(m, 8, 'Em D C G Am Bm'.split(), 'Em', 'Bm'); print('A', *ca, '| B', *cb, '| C', *cc, '| minor', *cm)
    walk = ((0, 0, 1), (1, 1, .45), (2, 2, .6), (3, 3, .42)); slow = ((0, 0, .9), (2, 2, .5))
    pluck(0, c, .74, 12); lute(0, cc, 40, .42, slow)
    blow('a', 4, a, .62, 0 + 12, .18); lute(4, ca, 40, .5, walk); blow('b', 4, voices(a, ca, 12)[2], .4, 0, -.2, 3500)
    va = voices(b, cb, 12); blow('a', 12, b, .6, 12, .22); blow('t', 12, va[0], .4, 0, -.28); blow('t', 12, va[1], .36, 0, .05, 4500); blow('b', 12, va[2], .46, 0, -.1, 3500); lute(12, cb, 40, .3, slow)
    # over the hill: the old tune, low and in the shade
    vm = voices(m, cm, 12, ((60, 76), (55, 70), (50, 62))); blow('t', 20, m, .6, 12, .1, 5500); blow('b', 20, vm[2], .46, 0, -.2, 3500); organ('o8', 20, vm[1], .16, 0, -.1, 2600); lute(20, cm, 40, .42, walk)
    v2 = voices(a, ca, 12); pluck(28, a, .7, 12); organ('o8', 28, v2[0], .17, 0, .25, 3200); organ('o8', 28, v2[1], .17, 0, -.25, 2800); blow('b', 28, v2[2], .44, 0, 0, 3500); beat(28, 8, .16, ((0, 1, LOW), (6, .4, LOW2)))
    blow('s', 36, b, .3, 24, .3, 7000); blow('a', 36, b, .5, 12, .1); blow('t', 36, va[0], .42, 0, -.3); blow('t', 36, va[1], .38, 0, -.05, 4500); blow('b', 36, va[2], .5, 0, 0, 3500); lute(36, cb, 40, .36, walk); beat(36, 8, .2, ((0, 1, LOW), (4, .4, LOW2), (6, .4, HI)))
    blow('a', 44, c, .5, 12, .15); lute(44, cc, 40, .42, slow); blow('b', 44, voices(c, cc, 12)[2], .38, 0, -.2, 3500)
    band.finish('pica-road', dict(harp=1, s=1.1, a=1.35, t=1.35, b=1.5, o8=2.4, drum=.36), room=.34, wrap=False, rate='112k')
def fair():
    """The Market of Halves: nobody has the whole tune. One recorder plays half of it, another one the other half."""
    global SCALE
    SCALE = {4, 6, 7, 9, 11, 1, 2}; begin(60, .152, .015); E = 'Em D G A Bm'.split()
    a, b, c = (dorian(notes(x)) for x in (A, B, C)); ca, cb, cc = chords(a, 8, E, 'Em', 'Bm'), chords(b, 8, E, 'Em', 'A'), chords(c, 4, E, 'Em', 'D'); print('A', *ca, '| B', *cb, '| C', *cc)
    hop = ((0, 0, 1), (2, 2, .6), (3, 1, .4)); step = ((0, 1, LOW), (2, .35, DULL), (3, .35, DULL), (4, .75, LOW2), (6, .5, HI)); ring = ((2, .5, 0), (6, .6, 1)); more = ((0, .35, 0), (2, .55, 1), (4, .3, 0), (6, .6, 1), (7, .35, 0))
    LOWER = ((60, 78), (55, 71), (50, 62)); va, vb = voices(a, ca, 12, LOWER), voices(b, cb, 12, LOWER); bass = lambda ch: [(h * 4 + s, 52 + (TRIAD[k][0] - 52) % 12 + u, 2) for h, k in enumerate(ch) for s, u in ((0, 0), (2, 7 if 52 + (TRIAD[k][0] - 52) % 12 < 57 else 0))]
    tap('b', 0, bass(cc), .55, 0, -.15, lpf=4000); beat(0, 4, .34, step); jingle(2, 2, .2, ring)
    odd, even = (lambda h: h % 2 == 1), (lambda h: h % 2 == 0)
    tap('a', 4, a, .72, 12, -.6, even); tap('s', 4, a, .5, 24, .6, odd); tap('b', 4, bass(ca), .5, 0, 0, lpf=4000); lute(4, ca, 40, .4, hop, 1.1); beat(4, 8, .34, step); jingle(4, 8, .2, ring)
    tap('s', 12, a, .42, 24, .2); tap('a', 12, a, .5, 12, .05); tap('t', 12, va[0], .42, 0, -.35); tap('t', 12, va[1], .38, 0, .35); tap('b', 12, va[2], .55, 0, 0, lpf=4000); beat(12, 8, .4, step); jingle(12, 8, .24, more)
    blow('t', 20, b, .62, 12, -.1, 5500, .035); lute(20, cb, 40, .46, hop, 1.1); beat(20, 8, .3, step); jingle(20, 8, .14, ring)
    organ('o4', 28, b, .2, 0, .3, 5200); tap('a', 28, b, .5, 12, -.2); tap('t', 28, vb[0], .42, 0, .3); tap('b', 28, vb[2], .55, 0, 0, lpf=4000); beat(28, 8, .4, step); jingle(28, 8, .24, more)
    # half a phrase is sold; a pause; somebody finds the rest of it at another stall
    h1, h2 = [n for n in c if n[0] < 14], [(t - 16, m, d) for t, m, d in c if t >= 16]
    tap('s', 36, h1, .55, 24, .5); tap('b', 36, [n for n in bass(cc) if n[0] < 14], .5, 0, 0, lpf=4000); beat(36, 1, .34, step); jingle(38, 1, .3, ((0, 1, 2), (4, .6, 3)))
    organ('o8', 39, h2, .26, 0, -.5, 4200); lute(39, cc[4:], 40, .4, hop, 1.1); beat(41, 1, .4, ((0, 1, LOW), (2, 1, LOW), (4, 1, LOW2), (6, 1, HI)))
    tap('s', 42, b, .5, 24, .6, even); tap('a', 42, b, .72, 12, -.6, odd); tap('b', 42, bass(cb), .5, 0, 0, lpf=4000); lute(42, cb, 40, .42, hop, 1.1); beat(42, 8, .36, step); jingle(42, 8, .2, ring)
    tap('s', 50, a, .46, 24, .2); tap('a', 50, a, .52, 12, .05); organ('o4', 50, va[0], .15, 0, .4, 5000); tap('t', 50, va[0], .42, 0, -.35); tap('t', 50, va[1], .4, 0, .35); tap('b', 50, va[2], .58, 0, 0, lpf=4000); lute(50, ca, 40, .36, hop, 1.1); beat(50, 8, .44, step); jingle(50, 8, .26, more)
    tap('b', 58, [n for n in bass(ca) if n[0] < 16], .5, 0, 0, lpf=4000); beat(58, 2, .34, step)
    band.finish('pica-fair', dict(harp=1, s=1.15, a=1.3, t=1.3, b=1.6, o4=3.2, o8=4.2, drum=.24, tamb=.8), room=.2, wrap=False, rate='112k')
LOWER = ((60, 78), (55, 71), (50, 62))
def pulse(bars, step, shape, lean=.03):
    """Like begin(), but four steps share their time unevenly: (2, 1, 1, 2) makes three beats out of them."""
    begin(bars, step, lean); d = np.diff(band.clock); w = np.array(shape, float); w *= 4 / w.sum(); d *= w[np.arange(len(d)) % 4]
    band.clock = np.concatenate([[0], np.cumsum(d)]); band.L = int(band.T(bars * 8) * SR); band.N = band.L + 7 * SR; band.bus = {}
def bow(bar, tune, v, up=0, pan=-.15): sing_('cel', bar, tune, v, up, pan)
def sing_(k, bar, tune, v, up, pan):
    for t, m, d in tune:
        a, b = band.T(bar * 8 + t), band.T(bar * 8 + t + d); x = samp(k, m + up, b - a + .06, .06); n = len(x); w = np.ones(n); f, g = min(n // 3, int(.05 * SR)), min(n // 2, int(.12 * SR)); w[:f] = np.sin(np.linspace(0, np.pi / 2, f)); w[-g:] *= np.cos(np.linspace(0, np.pi / 2, g)); put(k, max(0, a), lp(x * w[:, None], 3600) * v, pan)
def roots(ch, low, steps): return [(h * 4 + s, low + (TRIAD[k][0] - low) % 12 + u, d) for h, k in enumerate(ch) for s, u, d in steps]

def pot():
    """The cauldron: on tiptoe. Something bubbles, and nobody knows yet what it is."""
    global SCALE
    SCALE = {4, 6, 7, 9, 11, 0, 2}; begin(40, .215, .02); E = 'Em Am C D G Bm'.split(); a, b, c = notes(A), notes(B), notes(C); ca, cb, cc = chords(a, 8, E, 'Em', 'Bm'), chords(b, 8, E, 'Em', 'Bm'), chords(c, 4, E, 'Em', 'Em')
    creep = [(t + 8 * i, m, 1) for i in range(4) for t, m in ((0, 52), (2, 55), (3, 54), (4, 59), (6, 55), (7, 54))]; drip = lambda ch: [(h * 4 + 2, 76 + (TRIAD[k][1] - 76) % 12, 1) for h, k in enumerate(ch) if h % 3 != 1]
    tick = ((0, .8, LOW2), (3, .4, DULL), (6, .5, DULL))
    pluck(0, creep, .62, -12, .5); tap('b', 0, creep, .3, 0, -.2, lpf=3000); beat(2, 2, .2, tick)
    tap('t', 4, a, .6, 12, .15, lpf=5000); pluck(4, roots(ca, 40, ((0, 0, 1), (2, 7, 1))), .5, 0, .6); beat(4, 8, .22, tick)
    tap('b', 12, b, .62, 12, -.2, lpf=4000); pluck(12, drip(cb), .4, 0, .9); pluck(12, roots(cb, 40, ((0, 0, 1), (3, 12, 1))), .46, 0, .6); beat(12, 8, .22, tick)
    organ('o8', 20, [(h * 4, m, 4) for h, m in enumerate(40 + (TRIAD[k][0] - 40) % 12 for k in cc)], .16, 0, 0, 1800); tap('a', 20, c, .5, 12, .3); pluck(20, creep, .5, -12, .5)
    va = voices(a, ca, 12, LOWER); tap('t', 24, a, .55, 12, .1); tap('t', 24, va[1], .34, 0, -.35); tap('b', 24, va[2], .5, 0, -.1, lpf=3500); pluck(24, drip(ca), .42, 0, .9); beat(24, 8, .28, tick)
    tap('a', 32, b, .5, 12, .4, lambda h: h % 2 == 0); tap('b', 32, b, .62, 12, -.4, lambda h: h % 2); pluck(32, roots(cb, 40, ((0, 0, 1), (2, 7, 1), (3, 12, 1))), .46, 0, .6); beat(32, 8, .24, tick)
    band.finish('pica-pot', dict(harp=1.15, a=1.3, t=1.35, b=1.6, o8=3, drum=.3), room=.3, wrap=False, rate='112k')
def troll():
    """On the bridge: somebody comes on tiptoe, and then more of them, and then all of them, and they run.
    In the manner of Grieg's mountain king, who has been dead long enough; the tune is our own, and climbs in zigzag."""
    global SCALE
    SCALE = set(MINOR); BARS_ = 46; begin(BARS_, .3, 0)
    u = np.arange(len(band.clock) - 1) / (40 * 8); step = np.where(u < .2, .315 - .02 * u / .2, .295 * (.118 / .295) ** np.clip((u - .2) / .8, 0, 1.0)); step[41 * 8:] = .15; band.clock = np.concatenate([[0], np.cumsum(step)]); band.L = int(band.T(BARS_ * 8) * SR); band.N = band.L + 7 * SR; band.bus = {}
    line_ = lambda s, at_: [(at_ + i, m, d) for i, m, d in s]
    one = [(0, 52, 1), (1, 55, 1), (2, 54, 1), (3, 57, 1), (4, 59, 2), (6, 58, 2), (8, 59, 1), (9, 55, 1), (10, 58, 1), (11, 54, 1), (12, 55, 2), (14, 52, 2), (16, 52, 1), (17, 55, 1), (18, 54, 1), (19, 57, 1), (20, 59, 2), (22, 60, 2), (24, 59, 1), (25, 57, 1), (26, 55, 1), (27, 54, 1), (28, 52, 2), (30, 47, 2)]
    five = [(t, m + 7 - (m == 60), d) for t, m, d in one[:-2]] + [(28, 59, 2)]; tune = one + line_(five, 32)
    # the feet: root and fifth, and the chord behind the beat
    root = [40, 40, 40, 40, 40, 40, 40, 35, 47, 47, 47, 47, 47, 47, 47, 47]; feet = [(h * 4 + s, m + a, 1) for h, m in enumerate(root) for s, a in ((0, 0), (2, 7))]; clap = lambda at_: [(h * 4 + s, m + at_ + a, 1) for h, m in enumerate(root) for s in (1, 3) for a in (0, 3)]
    tip = ((0, .5, DULL), (4, .4, DULL)); walk = ((0, .8, LOW2), (2, .3, DULL), (4, .7, LOW2), (6, .3, DULL)); run = ((0, 1, LOW), (2, .45, DULL), (3, .3, DULL), (4, .95, LOW2), (6, .5, HI), (7, .35, DULL)); ring = ((2, .5, 0), (6, .6, 1)); shake = ((0, .5, 0), (1, .3, 1), (2, .5, 0), (3, .3, 1), (4, .6, 1), (5, .3, 0), (6, .6, 1), (7, .3, 0))
    # nobody but one, and he holds his breath
    pluck(0, tune, .42, -12, .5); tap('b', 0, tune, .26, 0, -.3, lpf=2600)
    # somebody behind him
    tap('b', 8, tune, .46, 0, -.3, lpf=3200); pluck(8, tune, .4, 0, .5); pluck(8, feet, .34, 0, .5); beat(8, 8, .14, tip)
    # and behind them
    tap('t', 16, tune, .52, 12, .3, lpf=4600); tap('b', 16, feet, .5, 12, -.2, lpf=3400); pluck(16, tune, .46, 12, .5); pluck(16, clap(12), .2, 12, .4); beat(16, 8, .26, walk); jingle(20, 4, .12, ring)
    # they have stopped being quiet
    tap('a', 24, tune, .56, 12, .3); tap('t', 24, tune, .42, 0, -.4, lpf=5000); bow(24, [(t, m - 4 if m > 44 else m, .9) for t, m, d in feet], .4); tap('b', 24, feet, .6, 12, 0, lpf=3800); pluck(24, clap(12), .34, 12, .4); beat(24, 8, .42, walk); jingle(24, 8, .2, ring)
    # everybody, and the bridge as well
    tap('s', 32, tune, .4, 24, .4); tap('a', 32, tune, .6, 12, .1); organ('o4', 32, tune, .2, 0, -.2); organ('o8', 32, tune, .22, 12, 0, 5000); tap('t', 32, tune, .44, 0, -.4); bow(32, [(t, m - 4 if m > 44 else m, .9) for t, m, d in feet], .5); tap('b', 32, feet, .66, 12, 0, lpf=4200); pluck(32, clap(12), .4, 12, .4); beat(32, 8, .6, run); jingle(32, 8, .3, shake)
    # they have seen him: bang, bang, and away
    hits = [(0, 1), (4, 1), (8, 1), (10, 1), (12, 1), (24, 1.2)]
    for t, q in hits:
        for k, m, v, p in (('a', 76, .6, .2), ('t', 71, .5, -.3), ('t', 67, .46, .3), ('b', 64, .66, 0), ('s', 88, .34, .4)): tap(k, 40, [(t, m, 2)], v * q, 0, p)
        organ('o8', 40, [(t, 52, 1.6), (t, 59, 1.6), (t, 64, 1.6)], .2 * q); bow(40, [(t, 40, 1.4)], .6 * q); beat(40, 1, .9 * q, ((t, 1, LOW),)); jingle(40, 1, .3, ((t, 1, 2),))
    pluck(42, [(i * .5, m, .5) for i, m in enumerate([76, 79, 78, 81, 83, 81, 79, 78, 76, 74, 71, 69, 67, 66, 64, 59])], .6, 0, .7)
    band.finish('pica-troll', dict(harp=1.2, cel=1.2, s=1.1, a=1.3, t=1.3, b=1.7, o4=2.6, o8=2.6, drum=.3, tamb=.8), room=.3, wrap=False, rate='112k')
def king():
    """The Frog King's court dance, in three. The court has short legs."""
    global SCALE
    SCALE = set(MINOR); pulse(44, .205, (2, 1, 1, 2), .03); G = 'G D C Em Am Bm'.split(); a, b, c = (lift(notes(x), 2) for x in (A, B, C)); ca, cb, cc = chords(a, 8, G, 'G', 'D'), chords(b, 8, G, 'G', 'D'), chords(c, 4, G, 'G', 'D')
    hop = lambda ch, low=52: roots(ch, low, ((0, 0, 1),)) ; legs = lambda ch: [(h * 4 + s, 64 + (TRIAD[k][i] - 64) % 12, 1) for h, k in enumerate(ch) for s in (1, 3) for i in (1, 2)]; pomp = ((0, 1, LOW2), (3, .4, DULL)); va, vb = voices(a, ca, 12), voices(b, cb, 12)
    tap('b', 0, hop(cc), .7, 0, 0, lpf=3500); pluck(0, legs(cc), .34, 0, .6); beat(2, 2, .24, pomp)
    organ('o4', 4, a, .3, 0, .1, 5200); organ('o8', 4, a, .26, 0, .1, 4200); tap('b', 4, hop(ca), .7, 0, -.1, lpf=3500); pluck(4, legs(ca), .34, 0, .6); beat(4, 8, .24, pomp)
    tap('a', 12, b, .6, 12, .25); tap('t', 12, vb[1], .36, 0, -.3); tap('b', 12, hop(cb), .7, 0, -.1, lpf=3500); pluck(12, legs(cb), .34, 0, .6); beat(12, 8, .24, pomp)
    # a very small frog has the tune; the King does not like it, and takes it back
    tap('s', 20, c, .5, 24, .5); pluck(20, legs(cc), .3, 0, .6)
    organ('o4', 24, a, .32, 0, 0, 5200); organ('o8', 24, a, .28, 0, 0, 4200); organ('o8', 24, va[1], .18, 0, -.2, 3000); blow('b', 24, va[2], .5, 0, 0, 3500); tap('a', 24, a, .4, 12, .3); pluck(24, legs(ca), .34, 0, .6); beat(24, 8, .34, ((0, 1, LOW), (1, .3, DULL), (3, .5, LOW2)))
    blow('a', 32, b, .5, 12, .2); blow('t', 32, vb[0], .38, 0, -.3); blow('t', 32, vb[1], .34, 0, 0, 4500); blow('b', 32, vb[2], .5, 0, 0, 3500); organ('o4', 32, b, .16, 0, .1); beat(32, 8, .3, pomp)
    organ('o8', 40, c, .3, 0, 0, 4200); organ('o4', 40, c, .26); tap('b', 40, hop(cc), .7, 0, -.1, lpf=3500); pluck(40, legs(cc), .34, 0, .6)
    band.finish('pica-king', dict(harp=1, s=1.1, a=1.3, t=1.3, b=1.7, o4=2.6, o8=2.4, drum=.3), room=.36, wrap=False, rate='112k')
def tower():
    """The Collector of Names. He takes a note away each time, and in the end nobody knows how it went."""
    global SCALE
    SCALE = set(MINOR); begin(36, .335, .05); a, c = notes(A), notes(C); E = 'Em Am C D G Bm'.split(); ca = chords(a, 8, E, 'Em', 'Bm'); r = np.random.default_rng(5); order = r.permutation(len(a)); left = lambda n: [x for i, x in enumerate(a) if i in set(order[:n]) or i == len(a) - 1]
    low = lambda ch: [(h * 8, m, 8) for h, m in enumerate(40 + (TRIAD[k][0] - 40) % 12 for k in ch[::2])]; far = lambda tune: [(t + 3, m, d) for t, m, d in tune if t % 8 == 0]
    for i, n in enumerate((len(a), round(len(a) * .7), round(len(a) * .42), round(len(a) * .2))):
        z = left(n); pluck(i * 8, z, .7, 24, 2.8); pluck(i * 8, far(z), .2, 24, 2.8); organ('o8', i * 8, low(ca), .2 - .02 * i, 0, -.2, 1600)
        if i in (1, 2): blow('b', i * 8, [(t, m, d) for t, m, d in voices(a, ca, 12, LOWER)[1] if t % 16 < 8], .3, 0, .35, 2800)
    pluck(32, [(0, 76, 6), (16, 71, 6)], .5, 0, 3); organ('o8', 32, [(0, 40, 16), (16, 40, 14)], .16, 0, -.2, 1400)
    band.finish('pica-tower', dict(harp=1.1, b=1.4, o8=2.6), room=.75, wrap=False, rate='112k')
def mountain():
    """Mount Hiccup: as heavy as the troll, and just when it gets going, hup."""
    global SCALE
    SCALE = {4, 6, 7, 9, 11, 0, 2}; begin(28, .33, .04); E = 'Em Am C D G Bm'.split(); a, b, c = notes(A), notes(B), notes(C); ca, cb, cc = chords(a, 8, E, 'Em', 'Bm'), chords(b, 8, E, 'Em', 'Bm'), chords(c, 4, E, 'Em', 'Em')
    gap = lambda tune: [(t, m, min(d, 28 - t % 32) if t % 32 < 28 else d) for t, m, d in tune if t % 32 < 28]; roll = ((0, 1, LOW), (3, .4, LOW2), (6, .5, LOW2))
    def hup(bar): tap('b', bar, [(4, 52, 1)], .8, 0, 0, lpf=3500); tap('a', bar, [(5, 76, 1)], .8, 0, .1); tap('s', bar, [(5, 88, 1)], .3, 0, .3); beat(bar, 1, .7, ((5, 1, LOW),))
    bow(0, gap(roots(cc, 36, ((0, 0, 4),))), .5); beat(0, 3, .3, roll); hup(3)
    bow(4, gap(a), .75, 0, -.1); bow(4, gap(roots(ca, 36, ((0, 0, 4),))), .45, 0, .2); organ('o8', 4, gap([(t, m, d) for t, m, d in voices(a, ca, 12, LOWER)[1]]), .14, 0, .2, 2200)
    blow('t', 12, gap(b), .5, 12, .2, 5000); bow(12, gap(roots(cb, 36, ((0, 0, 4),))), .5); lute(12, cb, 40, .3, ((0, 0, .9), (1, 1, .5), (2, 2, .6)))
    bow(20, gap(a), .75, 0, -.1); blow('t', 20, gap(voices(a, ca, 12, LOWER)[0]), .36, 0, .3, 4500); bow(20, gap(roots(ca, 36, ((0, 0, 4),))), .5, 0, .15)
    for i in range(4, 28, 4): beat(i, 3, .32, roll); hup(i + 3)
    band.finish('pica-mountain', dict(cel=1.25, harp=1, s=1, a=1.2, t=1.3, b=1.6, o8=2.6, drum=.34), room=.4, wrap=False, rate='112k')
def lullaby():
    """Nobody says hup."""
    global SCALE
    SCALE = set(MINOR); begin(28, .37, .06); G = 'G D C Em Am Bm'.split(); a, c = lift(notes(A), 2), lift(notes(C), 2); ca, cc = chords(a, 8, G, 'G', 'D'), chords(c, 4, G, 'G', 'D'); rock = ((0, 0, 1), (1, 2, .4), (2, 3, .5), (3, 2, .36)); va = voices(a, ca, 12)
    pluck(0, c, .6, 12, 3); lute(0, cc, 40, .36, rock, 2.8); blow('t', 4, a, .44, 0, .1, 4200); lute(4, ca, 40, .4, rock, 2.8)
    pluck(12, a, .56, 12, 3); organ('o8', 12, va[1], .13, 0, -.2, 2200); blow('b', 12, va[2], .36, 0, .1, 3000); lute(12, ca, 40, .32, rock, 2.8)
    blow('a', 20, c, .4, 12, .15, 5000); lute(20, cc, 40, .38, rock, 2.8); blow('b', 20, voices(c, cc, 12)[2], .34, 0, -.15, 3000); pluck(24, c, .5, 12, 3); lute(24, cc, 40, .32, rock, 2.8)
    band.finish('pica-lullaby', dict(harp=1.1, a=1.2, t=1.3, b=1.5, o8=2.4), room=.5, wrap=False, rate='112k')
def feast():
    """Forks, with cake on them. Everybody plays, also those who cannot."""
    global SCALE
    SCALE = set(MINOR); begin(60, .172, .015, .16); G = 'G D C Em Am Bm'.split(); a, b, c = (lift(notes(x), 2) for x in (A, B, C)); ca, cb, cc = chords(a, 8, G, 'G', 'D'), chords(b, 8, G, 'G', 'D'), chords(c, 4, G, 'G', 'D'); va, vb = voices(a, ca, 12), voices(b, cb, 12)
    hop = ((0, 0, 1), (2, 2, .6), (3, 3, .5)); step = ((0, 1, LOW), (2, .35, DULL), (3, .4, DULL), (4, .8, LOW2), (6, .5, HI), (7, .3, DULL)); shake = ((0, .4, 0), (2, .55, 1), (4, .35, 0), (6, .65, 1), (7, .4, 0)); low = lambda ch: roots(ch, 52, ((0, 0, 2), (2, 7, 2)))
    lute(0, cc, 40, .5, hop, 1.2); beat(0, 4, .36, step); jingle(2, 2, .22, shake)
    pluck(4, a, .72, 12, 1.4); lute(4, ca, 40, .44, hop, 1.2); tap('b', 4, low(ca), .5, 0, 0, lpf=4000); beat(4, 8, .38, step); jingle(4, 8, .2, shake)
    blow('t', 12, b, .6, 12, .1, 5500, .035); tap('b', 12, low(cb), .5, 0, 0, lpf=4000); lute(12, cb, 40, .44, hop, 1.2); beat(12, 8, .4, step); jingle(12, 8, .22, shake)
    def all_(bar, tune, ch, v, k=1.): tap('s', bar, tune, .36 * k, 24 - 12 * (max(m for _, m, _ in tune) > 72), .35); blow('a', bar, tune, .5 * k, 12, .1, 6500, .03); tap('t', bar, v[0], .4, 0, -.35); tap('t', bar, v[1], .38, 0, .4); tap('b', bar, v[2], .58, 0, 0, lpf=4000); organ('o4', bar, tune, .15 * k, 0, -.1); lute(bar, ch, 40, .4, hop, 1.2); beat(bar, 8, .46, step); jingle(bar, 8, .28, shake)
    all_(20, a, ca, va); all_(28, b, cb, vb)
    organ('o8', 36, c, .3, 0, 0, 4200); bow(36, roots(cc, 36, ((0, 0, 4),)), .4); pluck(36, c, .5, 12)                         # somebody makes a speech
    tap('s', 40, b, .5, 24 - 12, .6, lambda h: h % 2 == 0); tap('a', 40, b, .7, 12, -.6, lambda h: h % 2); bow(40, roots(cb, 36, ((0, 0, 1.6), (2, 7, 1.6))), .5); lute(40, cb, 40, .4, hop, 1.2); beat(40, 8, .42, step); jingle(40, 8, .24, shake)
    all_(48, a, ca, va, 1.1); bow(48, roots(ca, 36, ((0, 0, 4),)), .46); blow('t', 48, a, .4, 0, .2)
    tap('a', 56, c, .6, 12, .1); tap('b', 56, low(cc), .55, 0, 0, lpf=4000); lute(56, cc, 40, .46, hop, 1.2); beat(56, 4, .42, step); jingle(56, 4, .26, shake)
    band.finish('pica-feast', dict(harp=1.05, s=1.1, a=1.35, t=1.35, b=1.6, o4=2.8, o8=2.6, cel=1, drum=.27, tamb=.8), room=.24, wrap=False, rate='112k')
def _cut(name, secs):
    """A small sound needs no echo of three seconds."""
    f = band.OUT + name; os.replace(f + '.mp3', '/tmp/c.mp3'); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/c.mp3', '-af', f'afade=t=out:st={secs - .9}:d=0.9', '-t', str(secs), '-b:a', '112k', '-map_metadata', '-1', f + '.mp3'], check=True)
CALL = [(0, 79, 1), (1, 79, 1), (2, 79, 1), (3, 83, 3), (6, 79, 1), (7, 83, 1), (8, 86, 7)]
UNDER = [(0, 74, 1), (1, 74, 1), (2, 74, 1), (3, 79, 3), (6, 74, 1), (7, 79, 1), (8, 83, 7)]
GROUND = [(0, 55, 3), (3, 59, 3), (6, 62, 2), (8, 55, 7)]
MIX = dict(harp=1, s=1.1, a=1.35, t=1.4, b=1.7, o4=2.4, o8=2.4, drum=.3, tamb=.8)
def cured():
    """Somebody is well again."""
    begin(2, .118, .0); tap('s', 0, CALL, .5, 0, .3); tap('a', 0, UNDER, .6, 0, -.2); tap('b', 0, GROUND, .7, 0, 0, lpf=4500); pluck(0, [(8, 67, 8), (8, 71, 8), (8, 74, 8), (8, 79, 8)], .5); beat(0, 1, .4, ((0, 1, LOW), (3, 1, LOW), (6, .6, DULL))); beat(1, 1, .5, ((0, 1, LOW),)); jingle(0, 1, .3, ((0, .6, 0), (3, .8, 1), (6, .5, 0))); jingle(1, 1, .4, ((0, 1, 1), (2, .5, 0), (4, .4, 1)))
    band.finish('fanfare', {k: v for k, v in MIX.items() if k in band.bus}, room=.3, wrap=False); _cut('fanfare', 3.2)
def nearly():
    """He is half well, and the players notice it in the middle of the bar."""
    begin(2, .118, .0); tap('s', 0, CALL[:4], .5, 0, .3); tap('a', 0, UNDER[:4], .6, 0, -.2); tap('b', 0, GROUND[:2], .7, 0, 0, lpf=4500); tap('s', 0, [(6, 78, 1), (7, 82, 1)], .4, 0, .3); tap('t', 0, [(9, 61, 2), (11, 60, 4)], .6, 0, -.1); beat(0, 1, .4, ((0, 1, LOW), (3, 1, LOW)))
    band.finish('fanfare-half', {k: v for k, v in MIX.items() if k in band.bus}, room=.3, wrap=False); _cut('fanfare-half', 2.7)
def triumph():
    """One of the eight."""
    begin(5, .118, .02); a2 = [(t, m + 5, d) for t, m, d in CALL[:6]] + [(8, 88, 3), (11, 86, 1), (12, 84, 1), (13, 83, 1), (14, 81, 2)]; b2 = [(t, m + 5, d) for t, m, d in UNDER[:6]] + [(8, 84, 3), (11, 83, 1), (12, 81, 1), (13, 79, 1), (14, 78, 2)]
    for bar, up, lo, g in ((0, CALL, UNDER, GROUND), (2, a2, b2, [(0, 60, 3), (3, 64, 3), (6, 67, 2), (8, 60, 4), (12, 57, 2), (14, 62, 2)])):
        tap('s', bar, up, .5, 0, .35); tap('a', bar, up, .5, 0, .1); tap('t', bar, lo, .5, -12, -.3); tap('b', bar, g, .7, 0, 0, lpf=4500); beat(bar, 1, .45, ((0, 1, LOW), (3, 1, LOW), (6, .6, DULL))); beat(bar + 1, 1, .5, ((0, 1, LOW), (4, .7, LOW2), (6, .7, LOW2))); jingle(bar, 2, .34, ((0, .6, 0), (3, .8, 1), (6, .5, 0)))
    for k, m in (('s', 91), ('a', 83), ('a', 79), ('t', 74), ('t', 67), ('b', 55)): blow(k, 4, [(0, m, 8)], .5)
    organ('o8', 4, [(0, 55, 8), (0, 62, 8), (0, 67, 8)], .2); organ('o4', 4, [(0, 71, 8), (0, 79, 8)], .16); pluck(4, [(i * .5, m, 6) for i, m in enumerate((55, 59, 62, 67, 71, 74, 79, 83, 86, 91))], .6); beat(4, 1, .6, ((0, 1, LOW),)); jingle(4, 1, .45, ((0, 1, 1), (1, .5, 0), (2, .6, 1), (3, .5, 0), (4, .5, 1)))
    band.finish('triumph', {k: v for k, v in MIX.items() if k in band.bus}, room=.34, wrap=False); _cut('triumph', 6.6)
if __name__ == '__main__':
    band.OUT = os.path.join(os.path.abspath(sys.argv[1]), ''); extra()
    for f in (road, fair, pot, troll, king, tower, mountain, lullaby, feast, cured, nearly, triumph):
        if len(sys.argv) < 3 or f.__name__ in sys.argv[2:]: band.cache.clear(); f()
