"""Croaks for the Frog King, a hiccup for the mountain, coins for the stall: python3 swamp.py"""
import subprocess, wave
from pathlib import Path
import numpy as np
OUT, SR = Path(__file__).parent / '../public/sound', 44100

def save(name, x, top=.85):
    x = x * top / abs(x).max(); x[-900:] *= np.linspace(1, 0, 900)
    with wave.open('/tmp/w.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/w.wav', '-b:a', '128k', str(OUT / f'{name}.mp3')], check=True)

def ring(x, f, q):
    """A hollow throat: one resonance."""
    w = np.exp(-np.pi * f / q / SR); c, r2 = 2 * w * np.cos(2 * np.pi * f / SR), w * w; y = np.zeros_like(x); a = b = 0.
    for i, v in enumerate(x): a, b = v + c * a - r2 * b, a; y[i] = a
    return y / abs(y).max()

def croak(len_, rate, lo, hi, throat, seed=1):
    """A row of clicks, slow at first and then faster, through a throat that opens."""
    r = np.random.default_rng(seed); n = int(SR * len_); t = np.arange(n) / n
    ph = np.cumsum(rate * (.75 + .5 * t) / SR); x = np.zeros(n); k = np.nonzero(np.diff(np.floor(ph)))[0]; x[k] = 1 + .25 * r.normal(size=k.size)
    x = np.convolve(x, np.hanning(26), 'same')
    y = ring(x, lo * throat, 5) * (1 - t) + ring(x, lo * 1.35 * throat, 5) * t + .55 * ring(x, hi * throat, 9)
    return y * np.minimum(1, t * 14) * np.minimum(1, (1 - t) * 7)

gap = lambda s: np.zeros(int(SR * s))
rib = lambda k=1, s=1: np.concatenate([croak(.17, 62 * k, 420, 1250, k, s), gap(.035), 1.25 * croak(.27, 88 * k, 560, 1700, k, s + 1)])
save('croak-king', np.concatenate([croak(.5, 46, 300, 900, .8), gap(.12), 1.2 * croak(.75, 58, 380, 1050, .8, 4)]))
# the whole swamp joins in, each from his own leaf
x = np.zeros(int(SR * 2.9))
for i, (at, k, g) in enumerate([(0, 1, 1), (.42, 1.3, .6), (.7, .85, .8), (1.05, 1.5, .45), (1.3, 1, .9), (1.62, 1.22, .6), (1.95, .8, .9), (2.2, 1.6, .4)]):
    c = rib(k, i * 3 + 1) * g; a = int(at * SR); x[a:a + c.size] += c[:x.size - a]
save('croak-all', x)
save('croak', rib())
# hup: a rising gulp, a stop, and the ground rumbles
t = np.arange(int(SR * .2)) / SR; f = 130 + 260 * (t / .2) ** 1.6; g = np.sin(2 * np.pi * np.cumsum(f) / SR); gulp = np.tanh(2.2 * g + .7 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.minimum(1, t * 40) * np.minimum(1, (.2 - t) * 90)
n = int(SR * 1.3); t = np.arange(n) / SR; q = np.random.default_rng(3).normal(size=n); low = np.convolve(np.convolve(q, np.ones(300) / 300, 'same'), np.ones(180) / 180, 'same'); low /= abs(low).max()
save('hup', np.concatenate([gulp, .75 * (low + .5 * np.sin(2 * np.pi * 58 * t)) * np.exp(-t * 3.4) * np.minimum(1, t * 90)]))
# three coins on the counter
x = np.zeros(int(SR * .95))
for at, k in [(0, 1), (.11, 1.09), (.2, .95)]:
    t = np.arange(int(SR * .7)) / SR; c = sum(a * np.sin(2 * np.pi * h * k * t) * np.exp(-t * d) for h, a, d in [(2350, 1, 9), (3720, .7, 12), (5480, .45, 17), (7900, .25, 26)]) * np.minimum(1, t * 4000); a = int(at * SR); x[a:a + c.size] += c
save('coins', x, .6)
