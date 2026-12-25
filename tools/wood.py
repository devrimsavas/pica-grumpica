"""A dull knock on a thick wooden board, three times slightly different: python3 wood.py"""
import subprocess, wave
from pathlib import Path
import numpy as np
OUT, SR = Path(__file__).parent / '../public/sound', 44100
for n, f in enumerate((1, .94, 1.07), 1):
    r = np.random.default_rng(n); t = np.arange(int(SR * .26)) / SR
    x = sum(a * np.sin(2 * np.pi * h * f * t * (1 + .05 * np.exp(-t * 90)) + p) * np.exp(-t * d) for h, a, d, p in [(148, 1, 26, 0), (263, .75, 38, .4), (431, .42, 60, 1), (690, .22, 95, 2), (1180, .1, 150, .7)])
    tap = np.convolve(r.normal(size=t.size), np.ones(14) / 14, 'same') * np.exp(-t * 340) * 1.5
    x = np.tanh((x + tap) * 1.3) * np.minimum(1, t * 2500); x[-800:] *= np.linspace(1, 0, 800); x *= .85 / abs(x).max()
    with wave.open('/tmp/w.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/w.wav', '-b:a', '128k', str(OUT / f'wood-{n}.mp3')], check=True)
