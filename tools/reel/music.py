# Marimba and toy piano for the reel: python3 music.py out.wav (needs numpy). 18 bars of 2 s; every note is made here.
import sys, wave, numpy as np
SR, BAR, S16 = 48000, 2.0, 0.125
N = int(SR * 36); rng = np.random.default_rng(7)
dry, wet = np.zeros((N + SR * 4, 2)), np.zeros((N + SR * 4, 2))
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def hz(n):
    k = STEP[n[0]] + (n[1] == 'b') * -1 + 12 * (int(n[-1]) + 1)
    return 440 * 2 ** ((k - 69) / 12)
def put(t, s, vol, pan, room):
    i = int(max(0, t) * SR); g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * vol
    s = s[:len(dry) - i]; dry[i:i + len(s)] += s[:, None] * g; wet[i:i + len(s)] += s[:, None] * g * room
def bar_of(f, parts, d, click, soft):
    """A struck bar: `parts` = (times the pitch, loudness, share of the ringing time)."""
    t = np.arange(int(SR * min(3.5, d * 6))) / SR; o = np.zeros(len(t))
    for r, a, k in parts:
        if f * r < 15000: o += a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, .4)) * np.exp(-t / (d * k))
    m = np.exp(-t / .004) * rng.normal(size=len(t)); m = np.convolve(m, np.ones(9) / 9, 'same')
    return (o + click * m) * np.minimum(1, t / soft)
def marimba(t, n, v=.5, pan=0., room=.25):
    f = hz(n); d = .55 * (220 / f) ** .55
    put(t + rng.normal(0, .003), bar_of(f, [(1, 1, 1), (3.98, .22 * v + .06, .22), (9.9, .10 * v, .08)], d, .25 * v, .0022), v * rng.uniform(.9, 1.06), pan, room)
def toy(t, n, v=.3, pan=.2, room=.4):
    f = hz(n)
    put(t + rng.normal(0, .003), bar_of(f, [(1, 1, 1), (2.01, .3, .5), (2.76, .22, .5), (5.42, .12, .25)], .5 * (880 / f) ** .4, .12, .0012), v * rng.uniform(.9, 1.06), pan, room)
def shaker(t, v):
    n = int(SR * .07); e = np.arange(n) / SR; s = np.diff(rng.normal(size=n + 1)) * np.minimum(1, e / .012) * np.exp(-e / .018)
    put(t, s, v, -.35, .15)
def block(t, v, f=1250, pan=.4):
    e = np.arange(int(SR * .12)) / SR; put(t, (np.sin(2 * np.pi * f * e) + .5 * np.sin(2 * np.pi * f * 1.52 * e)) * np.exp(-e / .016), v, pan, .3)
def thump(t, v):
    e = np.arange(int(SR * .3)) / SR; put(t, np.sin(2 * np.pi * (58 * e + 1.6 * (1 - np.exp(-e / .03)))) * np.exp(-e / .09) * np.minimum(1, e / .002), v, 0, .05)
at = lambda bar, s=0: (bar - 1) * BAR + s * S16
CH = dict(F=['F2', 'F3', 'A3', 'C4', 'F4'], Dm=['D2', 'D3', 'A3', 'C4', 'F4'], Bb=['Bb2', 'Bb2', 'F3', 'D4', 'F4'], C=['C2', 'C3', 'G3', 'E4', 'G4'], Gm=['G2', 'G2', 'Bb3', 'D4', 'F4'])
def groove(bar, ch, v=.34, busy=True, frm=0, to=16):
    lo, a, b, c, d = CH[ch]
    for s, n, w in [(0, a, 1), (3, b, .7), (6, c, .85), (8, d, .8), (10, c, .6), (12, b, .75), (14, c, .7)] + ([(5, d, .35), (11, d, .35), (15, d, .4)] if busy else []):
        if frm <= s < to: marimba(at(bar, s), n, v * w, -.25 if s % 4 else .1)
    for s, w in [(0, 1), (6, .55), (10, .7)]:
        if frm <= s < to: marimba(at(bar, s), lo, v * 1.35 * w, 0, .15)
def drums(bar, v=1.):
    for s in range(0, 16, 2): shaker(at(bar, s), (.075 if s % 4 == 2 else .035) * v)
    for s, w in [(0, .42), (7, .2), (10, .3)]: thump(at(bar, s), w * v)
def tune(bar, notes, v=.24, play=toy):
    for s, n in notes: play(at(bar, s), n, v * (1.1 if s == 0 else 1))
# one train: wheels over the joints, and one note that knows where it is going
for bar in (1, 2):
    for s in (0, 1, 8, 9): block(at(bar, s), .075 * (1 if s % 2 == 0 else .6) * (.7 if bar == 1 else 1), 620, -.2)
for s, n in [(0, 'F3'), (6, 'C4'), (12, 'F4')]: marimba(at(1, s), n, .3)
for s, n in [(0, 'F3'), (4, 'C4'), (6, 'F4'), (10, 'A4'), (12, 'C5'), (14, 'E5')]: marimba(at(2, s), n, .3 + s * .008)
HOOK = [(0, 'A5'), (3, 'C6'), (6, 'A5'), (10, 'G5'), (12, 'F5')]
# the city
for bar, ch, notes in [(3, 'F', HOOK), (4, 'Dm', [(0, 'A5'), (3, 'D6'), (6, 'C6'), (10, 'A5')]), (5, 'Bb', [(0, 'Bb5'), (3, 'D6'), (6, 'Bb5'), (10, 'A5'), (12, 'F5')]), (6, 'C', [(0, 'G5'), (3, 'C6'), (6, 'E6'), (10, 'D6'), (12, 'C6')])]:
    groove(bar, ch); drums(bar); tune(bar, notes)
# lunch
groove(7, 'F', .36); drums(7); tune(7, [(0, 'F6'), (2, 'C6'), (4, 'A5'), (6, 'F5'), (8, 'A5'), (10, 'C6'), (12, 'F6')]); block(at(7), .16, 1500)
for s, f in [(13, 900), (14, 1100), (15, 1350)]: block(at(7, s), .09, f)
# nightfall: the tune goes down to the marimba, then climbs
groove(8, 'Dm', .3); drums(8, .8); tune(8, [(0, 'A4'), (3, 'D5'), (6, 'F5'), (10, 'E5'), (12, 'D5')], .36, marimba)
groove(9, 'Gm', .3, to=8); groove(9, 'C', .32, frm=8); drums(9, .9); tune(9, [(0, 'D5'), (3, 'Bb4'), (6, 'G4'), (8, 'C5'), (11, 'E5'), (14, 'G5')], .36, marimba); tune(9, [(8, 'C6'), (11, 'E6'), (14, 'G6')], .2)
# rain, fog, snow
for s in range(16):
    if s < 8: toy(at(10, s), rng.choice(['F6', 'D6', 'Bb5', 'C6', 'G6', 'A6']), .10 + .05 * (s % 3 == 0), rng.uniform(-.8, .8), .6)
marimba(at(10), 'Bb2', .42)
for s in np.arange(8, 16, .5): 
    for n in ('Bb2', 'F3', 'D4'): marimba(at(10, s), n, .13 * np.sin(np.pi * (s - 7.5) / 9), 0, .7)
for s, n in [(0, 'C7'), (3, 'G6'), (6, 'A6'), (10, 'E6'), (13, 'G6')]: toy(at(11, s), n, .15, rng.uniform(-.5, .5), .9)
marimba(at(11), 'C3', .32, 0, .5); marimba(at(11, 8), 'G3', .24, 0, .5)
# on the go: up the whole keyboard with the zoom
SCALE = [f'{n}{o}' for o in range(3, 7) for n in ('C', 'D', 'F', 'G', 'A')]; run = [(12, s) for s in range(0, 16, 2)] + [(13, s) for s in range(0, 12)]
for i, (bar, s) in enumerate(run): marimba(at(bar, s), SCALE[min(i, len(SCALE) - 1)], .26 + i * .006, -.5 + i * .05)
for s in (12, 14): toy(at(13, s), 'C7', .2)
for bar in (12, 13): drums(bar, .7); marimba(at(bar), 'F2' if bar == 12 else 'C2', .5, 0, .15); marimba(at(bar, 10), 'F2' if bar == 12 else 'C2', .35, 0, .15)
# over the bay: one marimba, and a foghorn
for bar, notes in [(14, [(0, 'D3'), (0, 'A3'), (4, 'F4'), (7, 'A4'), (10, 'C5')]), (15, [(0, 'Bb2'), (0, 'F3'), (4, 'D4'), (7, 'F4'), (10, 'A4'), (13, 'C5')])]: tune(bar, notes, .36, lambda t, n, v: marimba(t, n, v, 0, .7))
e = np.arange(int(SR * 1.9)) / SR; put(at(14, 2), sum(a * np.sin(2 * np.pi * f * e) for f, a in [(87.3, 1), (174.6, .5), (261.9, .22)]) * np.minimum(1, e / .25) * np.minimum(1, (1.9 - e) / .5), .10, .3, .8)
# the hills, and home
groove(16, 'C', .34); drums(16); tune(16, [(0, 'G5'), (3, 'C6'), (6, 'E6'), (10, 'D6'), (12, 'C6'), (14, 'E6')])
groove(17, 'F', .36); drums(17); tune(17, HOOK, .27); tune(17, [(0, 'A4'), (3, 'C5'), (6, 'A4'), (10, 'G4'), (12, 'F4')], .22, marimba)
for k, n in enumerate(['F2', 'F3', 'C4', 'A4', 'C5', 'F5']): marimba(at(18) + k * .028, n, .42 - k * .02, -.4 + k * .16, .6)
toy(at(18, 6), 'C7', .14, .3, .9); toy(at(18, 8), 'F6', .2, 0, .9)
for s in (10, 11): block(at(18, s), .03, 620, -.2)
# a small wooden room
n = int(SR * 1.3); e = np.arange(n) / SR; out = dry.copy()
for c in (0, 1):
    ir = rng.normal(size=n) * np.exp(-e / .28) * np.minimum(1, e / .008); ir = np.convolve(ir, np.ones(6) / 6, 'same'); ir /= np.sqrt((ir ** 2).sum())
    size = 2 ** int(np.ceil(np.log2(len(wet) + n))); out[:, c] += .75 * np.fft.irfft(np.fft.rfft(wet[:, c], size) * np.fft.rfft(ir, size), size)[:len(wet)]
out = out[:N]; out[-int(SR * .5):] *= np.linspace(1, 0, int(SR * .5))[:, None] ** 1.5
out = np.tanh(out / np.abs(out).max() * 1.3); out *= .84 / np.abs(out).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
