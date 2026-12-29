"""Pica's voice: cuts two long recordings into songs, grumbles and caws, and makes them small and beaky.
python3 voice.py poems.wav talks.wav
python3 voice.py nonsense.wav        (only the songs about nothing)
python3 voice.py more.wav more       (only the last twelve songs)
A smaller bird: throat and pitch go up together, but she takes her time, and breathes between the lines.
"""
import subprocess, sys, wave
from pathlib import Path
import numpy as np
OUT = Path(__file__).parent / '../public/sound/voice'; OUT.mkdir(exist_ok=True)
SIZE, TEMPO, BREATH = 1.2, .72, .3
SONGS = dict(candle=(2.24, 14.15), rope=(16.5, 30.12), comb=(33.72, 46.0), boot=(49.72, 62.85), sock=(66.0, 80.05), jar=(82.95, 95.75), ladder=(98.35, 113.0), jack=(115.62, 128.75), hanky=(132.02, 143.7), clock=(146.05, 158.15), bellows=(160.42, 176.2), spur=(182.32, 196.0))
NONSENSE = dict(turnip=(0, 14.45), fishbone=(16.30, 31.95), spoon=(33.83, 50.05), button=(52.08, 65.5), onion=(67.38, 81.65), egg=(83.60, 98.15), horseshoe=(100.05, 113.95), mousetrap=(115.66, 129.60), key=(131.51, 142.95), moustache=(144.66, 157.5), cheese=(159.03, 177.1), pretzel=(178.87, 194.66))
MORE = dict(glasses=(0, 14.45), nightcap=(17.05, 29.2), feather=(30.70, 45.25), tooth=(47.31, 62.3), pipe=(64.13, 77.46), slipper=(79.60, 92.4), knob=(94.24, 107.2), joke=(109.44, 121.8), leg=(123.65, 136.3), gloves=(138.11, 152.5), toast=(154.44, 168.9), pocket=(172.39, 187.97))
TALKS = {'hungry': (.72, 2.3), 'thank': (8.36, 10.2), 'meeting': (13.3, 16.05), 'told': (19.78, 23.85), 'soup': (28.08, 31.35), 'hum': (35.88, 39.25), 'forget': (43.6, 47.05), 'cloud': (52.28, 54.98)}
CAWS = {'caw-1': (48.2, 49.05), 'caw-2': (64.38, 65.15), 'caw-3': (180.5, 181.75)}
def breathe(src, a, b, more, gap=13):
    """The piece from a to b, with every pause made longer."""
    with wave.open(src) as w: sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2')[int(a * sr):int(b * sr)]
    h = sr // 100; loud = [abs(x[i:i + h].astype(int)).max() > 250 for i in range(0, len(x) - h, h)]; out = []; last = start = 0
    for i, v in enumerate(loud):
        if v:
            if last and i - last > gap: m = (i + last) // 2 * h; out += [x[start:m], np.zeros(int(sr * more), '<i2')]; start = m
            last = i
    x = np.concatenate([*out, x[start:]])
    with wave.open('/tmp/u.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.tobytes())
    return len(x) / sr
def cut(src, name, a, b, loud, tempo=TEMPO, more=BREATH, gap=13):
    d = breathe(src, a, b, more, gap) / SIZE / tempo
    f = (f'asetrate={24000 * SIZE:.0f},aresample=44100:resampler=soxr,atempo={tempo},highpass=f=230,equalizer=f=420:t=q:w=1:g=-3,equalizer=f=2700:t=q:w=1.1:g=4,'
         # a second, torn voice low under the clean one: the rasp
         'asplit[c][r];[r]highpass=f=900,volume=9dB,asoftclip=type=tanh,lowpass=f=6500,volume=-17dB[r2];[c][r2]amix=inputs=2:normalize=0,'
         # the wooden walls of the hut
         'aecho=.9:.9:31|67|113:.13|.08|.045,'
         f'afade=t=in:d=0.02,afade=t=out:st={max(0, d - .06):.3f}:d=0.06,apad=pad_dur=0.12,loudnorm=I={loud}:TP=-1.5:LRA=11,aresample=44100')
    ff = ['ffmpeg', '-y', '-loglevel', 'error']
    subprocess.run([*ff, '-i', '/tmp/u.wav', '-filter_complex', f, '-ac', '1', '-c:a', 'pcm_s16le', '/tmp/v.wav'], check=True)
    subprocess.run([*ff, '-i', '/tmp/v.wav', '-b:a', '80k', '-map_metadata', '-1', str(OUT / f'{name}.mp3')], check=True)
if len(sys.argv) == 2 or sys.argv[2] == 'more':
    # these were read with longer rests already, so only the rests between lines grow
    for n, (a, b) in (MORE if len(sys.argv) > 2 else NONSENSE).items(): cut(sys.argv[1], 'song-' + n, a, b, -17, gap=26)
    sys.exit()
poems, talks = sys.argv[1:3]
for n, (a, b) in SONGS.items(): cut(poems, 'song-' + n, a, b, -17)
for n, (a, b) in TALKS.items(): cut(talks, n, a, b, -17)
for n, (a, b) in CAWS.items(): cut(poems, n, a, b, -19, .93, 0)
