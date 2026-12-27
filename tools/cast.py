"""Everybody except Pica: python3 cast.py frog.wav all.wav
Two voices read for the whole country. SIZE makes a person larger (below 1) or smaller, throat and all;
PACE is how fast he talks compared to the reading; the rest is what kind of throat it is."""
import subprocess, sys, wave
from pathlib import Path
import numpy as np
OUT = Path(__file__).parent / '../public/sound/voice'; SR = 24000
HALL = 'aecho=.9:.85:70|140:.13|.07'; ROOM = 'aecho=.9:.9:31|67:.1|.06'; JAR = 'aecho=.85:.85:17|41|97:.3|.2|.12'; WORLD = 'aecho=.9:.85:210|430:.14|.07'
NOSE = 'highpass=f=220,equalizer=f=1400:t=q:w=1.2:g=5'; CHEST = 'equalizer=f=150:t=q:w=1:g=5,equalizer=f=3000:t=q:w=1:g=2'
# who: size, pace, throat, and the lines (from, to)
CAST = {
  'frog': (.84, .92, 'tremolo=f=27:d=.38,equalizer=f=500:t=q:w=1.5:g=4,' + ROOM, dict(step=(.12, 2.68), want=(3.26, 6.28), prince=(6.9, 10.8), kiss=(11.38, 13.2))),
  'troll': (.76, .88, CHEST + ',' + HALL, dict(rule=(268.22, 272.95), tired=(276.02, 280.4), sheep=(281.32, 289.12), song=(290.28, 294.52), again=(298.02, 300.34))),
  'mother': (1.1, .95, CHEST + ',' + HALL, dict(boy=(16.0, 18.14), straight=(19.26, 21.02), feet=(22.33, 23.2))),
  'guard': (1.06, .95, NOSE + ',' + ROOM, dict(q0=(24.18, 32.05), q1=(33.05, 37.82), q2=(39.82, 45.36), q3=(47.3, 51.6), **{'pass': (53.75, 55.88)})),
  'collector': (.76, .84, 'highpass=f=140,tremolo=f=5.2:d=.22,' + JAR, dict(are=(56.86, 58.94), jars=(59.6, 62.4), keep=(63.77, 67.2), albert=(68.58, 74.22))),
  'mountain': (.72, .86, CHEST + ',' + WORLD, dict(sorry=(75.0, 77.66), achoo=(78.7, 86.56), itself=(88.55, 95.38), hurt=(97.38, 98.48), house=(100.3, 106.08), gone=(108.1, 114.35))),
  'seller-': (.74, 1, NOSE + ',' + HALL, dict(pie=(115.0, 118.72), shoes=(119.48, 122.26), doctor=(123.06, 126.44), goose=(127.12, 128.76))),
  'seller': (1.1, 1, NOSE + ',' + HALL, dict(glove=(129.4, 133.88), ladder=(135.25, 137.58), hat=(139.1, 142.82), refund=(144.72, 148.0))),
  'kite': (1.1, .95, ROOM, dict(high=(258.28, 261.94), bird=(263.2, 266.56))),
}
# the people at the stall, each a different size
BUYERS = dict(watchman=(.74, 148.76, 152.88), sailor=(.68, 153.76, 158.24), coat=(.63, 159.04, 161.95), gravedigger=(.78, 162.85, 166.34), hurry=(.84, 167.06, 169.92), bride=(1.38, 170.43, 175.34), nursemaid=(1.3, 176.4, 181.96), wife=(1.46, 183.4, 189.44), engaged=(1.2, 191.22, 196.3),
  pillar=(.82, 197.12, 203.54), miller=(.66, 204.6, 209.04), innkeeper=(.7, 210.03, 214.02), judge=(.75, 214.93, 220.84), cook=(.8, 221.93, 226.48), choirmaster=(1.0, 227.17, 232.07), tenor=(1.18, 233.5, 236.06), actor=(.9, 237.6, 242.0), dancing=(1.12, 243.3, 247.5), diver=(.86, 248.76, 252.3), boy=(1.1, 253.9, 256.9))
def read(f):
    with wave.open(f) as w: assert w.getframerate() == SR and w.getnchannels() == 1; return np.frombuffer(w.readframes(w.getnframes()), '<i2')
def tighten(x, most=.5):
    """No pause inside a line is longer than half a second."""
    h = SR // 100; loud = [abs(x[i:i + h].astype(int)).max() > 260 for i in range(0, len(x) - h, h)]; out = []; start = 0; last = None
    for i, v in enumerate(loud):
        if v:
            if last is not None and (i - last) / 100 > most: cut = int(most * 50); out.append(x[start:(last + cut) * h]); start = (i - cut) * h
            last = i
    return np.concatenate([*out, x[start:]])
def make(x, name, a, b, size, pace, throat):
    y = tighten(x[int(a * SR):int(b * SR)]).copy(); k = SR // 60; y[:k] = y[:k] * np.linspace(0, 1, k); y[-k:] = y[-k:] * np.linspace(1, 0, k)
    with wave.open('/tmp/u.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.astype('<i2').tobytes())
    f = f'apad=pad_dur=0.35,asetrate={SR * size:.0f},aresample=44100:resampler=soxr,atempo={pace / size:.4f},highpass=f=60,{throat}'; ff = ['ffmpeg', '-y', '-loglevel', 'error', '-i']
    subprocess.run([*ff, '/tmp/u.wav', '-filter_complex', f, '-ac', '1', '-c:a', 'pcm_f32le', '-f', 'f32le', '/tmp/v.raw'], check=True)
    # everybody is equally loud, and nobody is cut off at the top
    v = np.fromfile('/tmp/v.raw', '<f4'); assert np.isfinite(v).all(); e = np.sqrt(np.convolve(v ** 2, np.ones(4410) / 4410, 'same')); v = v * .17 / np.sqrt((v[e > e.max() * .15] ** 2).mean()); v = np.where(abs(v) > .6, np.sign(v) * (.6 + .32 * np.tanh((abs(v) - .6) / .32)), v)
    with wave.open('/tmp/v.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes((v * 32767).astype('<i2').tobytes())
    subprocess.run([*ff, '/tmp/v.wav', '-b:a', '72k', '-map_metadata', '-1', str(OUT / f'{name}.mp3')], check=True)
frog, all_ = map(read, sys.argv[1:3])
for who, (size, pace, throat, lines) in CAST.items():
    for n, (a, b) in lines.items(): make(frog if who == 'frog' else all_, f'{who.strip("-")}-{n}', a, b, size, pace, throat)
for n, (size, a, b) in BUYERS.items(): make(all_, f'buyer-{n}', a, b, size, .95, ROOM)
