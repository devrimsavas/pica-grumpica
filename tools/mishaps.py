"""What one hears when it goes wrong in the pot, somebody who really sleeps, and a point: python3 mishaps.py"""
from pathlib import Path
src = (Path(__file__).parent / 'things.py').read_text(); exec(src[:src.index("GLASS = ")].replace("caw = ", "_ = "))
BELL = ((.5, .5), (1, 1), (1.5, .4), (2, .6), (3, .3), (4.2, .15))
def swell(x, a, r): return env(x, a, r)
bang = hiss(1.6, 40, 420, 3.4) * 1.0; crack = hiss(.25, 700, 7000, 16)
save('bang', row((0, crack / abs(crack).max(), .8), (0, slide(150, 34, .7, .5, .5) * np.exp(-T(.7) * 3), 1), (.01, bang, .9), (.55, ping(1700, .5, ((1, 1), (2.3, .5)), 9), .12), (.8, ping(1300, .5, ((1, 1), (2.3, .5)), 9), .09), (1.0, knock(300, 30, .15), .12)), .95, whole=True)
save('whoosh', row((0, swell(hiss(1.1, 300, 2600), .7, .3), .8), (.1, slide(260, 1900, 1.0, 1.6, .15), .35), (1.2, ping(2100, .4, ((1, 1), (2, .3)), 9), .12)))
save('puff', row((0, swell(hiss(.5, 200, 2400, 6), .01, .3), 1), (.05, slide(700, 180, .28, 1, .1), .4), (.5, ping(1900, .9, ((1, 1), (2.76, .4)), 5), .1), (.62, ping(2500, .9, ((1, 1), (2.76, .4)), 5), .08)))
save('foam', row(*[(t, slide(f, f * rng.uniform(1.8, 2.6), rng.uniform(.05, .12), 1.6, .05), rng.uniform(.4, 1)) for t, f in zip(np.sort(rng.uniform(0, 1.7, 30)), rng.uniform(140, 520, 30))], (0, swell(hiss(2.0, 700, 5000), 1.0, .6), .22)))
save('patter', row(*[(i * .105 + .1, knock(330 if i % 2 else 410, 34, .1), 1 - .07 * i) for i in range(13)], (0, slide(500, 1200, .12, 1, .2), .5)))
save('stone', row((0, knock(74, 9, .7), 1), (0, hiss(.4, 120, 900, 9), .6), (.42, knock(96, 14, .4), .4)))
inn = band(rasp(1.25, 30, 43, 80, 900, .35) * np.sin(np.linspace(.25, 2.7, int(SR * 1.25))), 80, 1100)
save('snore', row((0, inn / abs(inn).max(), 1), (1.55, swell(hiss(1.2, 500, 2200), .3, .7), .16), (1.6, slide(820, 640, 1.05, 1, .04) * np.sin(np.linspace(0, np.pi, int(SR * 1.05))), .2)), .85)
save('point', row((0, ping(988, .5, BELL, 7), .8), (.09, ping(1319, .9, BELL, 5), 1)))

# ---- what a troll does when he has nothing to do: never the same thing twice running
def lips(f, t, a): return rasp(t, f, f * .8, 60, 900, .5) * np.sin(np.linspace(.1, 3.0, int(SR * t))) * a
save('tongue-1', row((0, lips(26, .75, 1), 1), (.72, slide(420, 160, .09, 1, .03), .5)), .7)
save('tongue-2', row((0, slide(180, 620, .1, 1, .02), .7), (.09, lips(38, .4, 1), 1), (.55, slide(620, 210, .12, 1, .03), .8)), .7)
save('sniff', row((0, swell(hiss(.34, 900, 4200), .28, .05), .7), (.5, swell(hiss(.5, 700, 3800), .42, .06), 1), (1.12, swell(hiss(.4, 260, 1500), .04, .3), .5)), .6)
save('belly', row(*[(t, slide(f, f * q, d, 1.2, .05), a) for t, f, q, d, a in ((0, 70, 1.7, .32, .8), (.28, 120, .6, .3, 1), (.55, 64, 2.1, .4, .9), (.92, 140, .5, .34, 1), (1.2, 80, 1.5, .22, .6), (1.45, 116, .55, .5, .8))]), .8)
save('grunt', row((0, lips(62, .3, 1), 1), (.36, lips(52, .52, 1), .9)), .7)

# ---- out in the country: a bell that laughs, a king who sneezes, and a doctor who comes home
def bell(f, d): return sum(np.sin(2 * np.pi * f * q * np.arange(int(SR * d)) / SR) * np.exp(-np.arange(int(SR * d)) / SR * k) * a for q, k, a in ((.5, 1.2, .5), (1, 1.6, 1), (1.19, 2.2, .5), (2.02, 3, .4), (2.74, 4.5, .25), (4.1, 7, .12)))
save('bell-laugh', row((0, bell(330, 2.6), 1), *[(.75 + i * .2, slide(620 - i * 34, 430 - i * 26, .13, 1, .06), .42 - i * .04) for i in range(6)]), .8)
save('choo', row((0, swell(hiss(.32, 900, 3800), .27, .04), .5), (.62, swell(hiss(.5, 1000, 4600), .44, .05), .8), (1.36, swell(hiss(.75, 300, 7000), .02, .3), 1.6), (1.36, slide(190, 70, .4, 1, .05), 1.2)), .9)
save('tumble', row(*[(t, slide(150 - i * 14, 52, .16, 1.2, .05), a) for i, (t, a) in enumerate(((0, 1), (.24, .8), (.42, .55), (.56, .4)))], (.02, swell(hiss(.2, 200, 2400), .01, .14), .7), (.75, swell(hiss(.4, 2000, 6000), .05, .3), .12)), .8)

# ---- a trap goes shut; something hops; a lid comes off
save('snap', row((0, crack / abs(crack).max(), 1), (0, knock(260, 22, .2), .9), (.03, knock(150, 16, .35), .8), (.16, ping(900, .3, ((1, 1), (2.7, .5)), 12), .2)), .9)
save('hop', row((0, slide(260, 620, .11, 1, .1), 1), (.17, knock(190, 30, .14), .5)), .5)
save('lid', row((0, slide(300, 900, .07, 1, .1), .8), (.05, ping(1500, .5, ((1, 1), (2.76, .5)), 9), .7), (.5, ping(1200, .3, ((1, 1), (2.76, .5)), 12), .3), (.68, ping(1260, .3, ((1, 1), (2.76, .5)), 14), .2)), .7)
