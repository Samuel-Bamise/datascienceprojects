# TEMPLATE (from the QWERTY Reel): rewrite the score section per film (key, chord changes per chapter, theme), keep T/TQ equal to timeline.js,
# and add foley functions for the subject. The silence gates, voice levelling, ducking and the -14 LUFS chain are the reusable part.
# Score, foley and voice → out/mix.wav. Reads events.json (from timeline.js via core/render/events.mjs).
# run: $LIB/.venv/bin/python mix.py   (LIB = the Lemo-Opuscar library)
import os, sys, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add, limit, compress, bp, lp, hp, noise, brown, t_, env_exp, ding, whoosh, thump, click

ev = json.load(open(f'{HERE}/events.json'))
DUR = ev['dur']; EV = ev['ev']; N = int(DUR * SR)
BPM = 100; BEAT = 60 / BPM; BAR = 4 * BEAT
rng = np.random.default_rng(7); S.seed(7)
T = {'ghost': 3.3, 'jam': 24.2, 'y1878': 36.3, 'merge': 43.6, 'lock': 50.4}   # scene times, as in timeline.js
TQ = {'count': 58.3, 'reveal': 61.9, 'hush': 99.7, 'won': 101.0, 'count2': 107.2, 'type': 110.2}

# ---------------------------------------------------------------- score: C major at 100 bpm, typewriter clacks as the rhythm section
M = lambda p: S.midi(p)
CH = {'C': ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 'Am': ['A2', 'E3', 'A3', 'C4', 'E4', 'A4'],
      'F': ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 'Dm': ['D3', 'A3', 'D4', 'F4', 'A4', 'D5'], 'Em': ['E2', 'B2', 'E3', 'G3', 'B3', 'E4']}
NB = int(DUR / BAR) + 1
PROG = {b: ['C', 'G', 'Am', 'F'][b % 4] for b in range(NB)}
for b in range(27, 34): PROG[b] = ['Am', 'F', 'C', 'G'][b % 4]           # the rival: the same chords, minor first
for b in range(38, 44): PROG[b] = ['F', 'C', 'Dm', 'G'][b % 4]           # today: a gentler turn
bt = lambda bar, beat=0: (bar + beat / 4) * BAR
notes, plucks = [], []
def ost(b0, b1, vel=.32, pan=-.25):
    for b in range(b0, b1):
        c = CH[PROG[b]]
        for i, k in enumerate((3, 4, 5, 4, 3, 4, 5, 4)): plucks.append((bt(b, i * .5), 'kalimba', M(c[k]), .9, vel * (1.15 if i in (0, 4) else .9), pan))
def arp(b0, b1, vel=.34, pat=(0, 2, 3, 4, 5, 4, 3, 2)):
    for b in range(b0, b1):
        c = CH[PROG[b]]
        for i, k in enumerate(pat): plucks.append((bt(b, i * .5), 'nylon_guitar', c[k], 1.4, vel * (1.12 if i == 0 else .88), .25))
def bass(b0, b1, vel=.4):
    for b in range(b0, b1): plucks.append((bt(b), 'nylon_guitar', CH[PROG[b]][0], 2.2, vel, 0)); plucks.append((bt(b, 2.5), 'nylon_guitar', CH[PROG[b]][1], 1.2, vel * .7, 0))
def pad(b0, b1, vel=.2):
    for b in range(b0, b1):
        for p in CH[PROG[b]][2:5]: notes.append(dict(t=bt(b), inst='violins', pitch=M(p) + 12, dur=BAR * 1.02, vel=vel, pan=.1, attack=.5))
def pizz(b0, b1, vel=.4):
    for b in range(b0, b1):
        c = CH[PROG[b]]
        for i in range(8): notes.append((bt(b, i * .5), 'violins_pizz', M(c[(0, 2, 1, 2)[i % 4] + 1]) + 12, .3, vel * (1.15 if i % 2 == 0 else .8), .3))
# the theme spells the top row: a little run that climbs like a line of type
THEME = [(0, 'E5', .5), (.5, 'G5', .5), (1, 'C6', 1), (2, 'B5', .5), (2.5, 'G5', .5), (3, 'A5', 1),
         (4, 'G5', .5), (4.5, 'E5', .5), (5, 'F5', 1), (6, 'D5', 2), (8, 'E5', .5), (8.5, 'G5', .5), (9, 'C6', 1),
         (10, 'D6', .5), (10.5, 'B5', .5), (11, 'C6', 1), (12, 'A5', 1), (13, 'G5', 1), (14, 'C5', 2)]
def theme(bar0, inst, vel, oct=0, pan=-.25):
    for b, p, d in THEME: notes.append((bt(bar0, b), inst, M(p) + 12 * oct, d * BEAT * .95, vel, pan))
glk = lambda t, p, v=.3: notes.append((t, 'glockenspiel', p, 1.4, v, .3))

# hook (bars 0–4): kalimba ostinato from the first frame; glock on "150"
ost(0, 5, .3); bass(2, 5, .3)
glk(1.1, 'G6', .34); glk(1.12, 'C7', .26); glk(T['ghost'], 'E6', .26)
# 01 the machine (bars 4–17): guitar; pizzicato under the typebars; the theme on flute over the shuffle
arp(5, 17, .32); bass(5, 17, .34)
pizz(8, 11, .38)
for t0 in (T['jam'], T['jam'] + .05): notes.append((t0, 'glockenspiel', 'F#6', 1.0, .3, .3))
pad(11, 15, .16); theme(11, 'flute', .46)
glk(T['y1878'] + .3, 'C7', .3)
# 02 how it won (bars 17–23): clarinet theme over strings; the burst on pizzicato
pad(17, 23, .2); ost(17, 23, .22); theme(17, 'clarinet', .48, -1); pizz(19, 21, .34)
glk(T['merge'] + 1.3, 'G6', .32); glk(T['lock'] + 1.4, 'C6', .28)
# quiz (bars 23–27): kalimba alone, then nothing but the clock; a bright chord on the answer
ost(23, 24, .24)
for i, p in enumerate(['C5', 'E5', 'G5', 'C6']): plucks.append((TQ['reveal'] + i * .03, 'kalimba', M(p), 2.4, .5, -.1))
glk(TQ['reveal'], 'C7', .38); glk(TQ['reveal'], 'G6', .3)
arp(26, 27, .28); bass(26, 27, .3)
# 03 the rival (bars 27–33): minor colour, flute low; the typing of "stewardesses" on pizzicato
arp(27, 34, .3); bass(27, 34, .32); pad(27, 31, .16)
for b in range(27, 31, 2): notes.append((bt(b), 'flute', M(CH[PROG[b]][3]) + 12, BAR * 1.9, .32, -.2))
pizz(31, 34, .3)
# 04 around the world (bars 34–38): the theme on flute, glock on each layout
arp(34, 38, .32); ost(34, 38, .22); bass(34, 38, .32); theme(34, 'flute', .44)
for t0, p in [(81.0, 'C7'), (84.3, 'E7'), (87.7, 'G7')]: glk(t0, p, .26)
# 05 today (bars 38–42): soft strings and guitar; the brush lifts; then the line on a low string
pad(38, 42, .2); arp(38, 42, .28); bass(38, 42, .3)
for p in ['C3', 'G3', 'C4', 'E4']: plucks.append((TQ['won'], 'nylon_guitar', p, 3.8, .5, 0))
pad(42, 44, .16)
# 06 the answer (bars 44–52): the countdown in silence, a run on the reveal, the theme to close
ost(44, 45, .22)
RUN = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'A6', 'G6', 'E6', 'C7']
for i, p in enumerate(RUN): notes.append((TQ['type'] + .05 + i * .11, 'glockenspiel', p, .7, .22, -.3 + (i % 5) * .15))
arp(47, 51, .3); ost(47, 51, .24); bass(47, 51, .32); theme(47, 'flute', .44)
for i, p in enumerate(['C3', 'G3', 'C4', 'E4', 'G4']): plucks.append((bt(51) + i * .05, 'nylon_guitar', p, 4.0, .45, .2)); plucks.append((bt(51) + .2 + i * .05, 'kalimba', M(p) + 12, 3.5, .35, -.2))
# the pulse: woodblock on beats 1 and 3, every beat in the hook and the outro
for k in range(int(DUR / BEAT)):
    t = k * BEAT
    if TQ['count'] - .3 < t < TQ['reveal'] or TQ['hush'] - .3 < t < TQ['won'] or TQ['count2'] - .3 < t < TQ['type'] or t > 123: continue
    full = t < 10.2 or 116 < t
    if full or k % 2 == 0: notes.append((t, 'woodblock', 'a' if k % 4 == 0 else 'b', .1, .16 if k % 4 == 0 else .11, .35))

def pluck_render(evs, dur):
    out = np.zeros((int(dur * SR) + SR * 6, 2), np.float32)
    for t0, pre, p, d, v, pan in evs: add(out, P.pluck(pre, p, d, vel=v), t0, 1.0, pan)
    return out[:N]
mus = S.render(notes, dur=DUR, master=False)[:N]
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))
mus = mus + pluck_render(plucks, DUR) * .9
mus = S.room(mus, size=.5, mix=.2)
# silences: the quiz countdown, and the brush lifted before "Governments" (gated after the reverb)
g = np.ones(N, np.float32); tt = np.arange(N) / SR
for a, b in ((TQ['count'], TQ['reveal'] - .02), (TQ['hush'], TQ['won'] - .02), (TQ['count2'], TQ['type'] - .02)):
    g[(tt > a) & (tt < b)] = 0
    f = (tt > a - .8) & (tt <= a); g[f] *= np.linspace(1, 0, f.sum())
mus = mus * g[:, None]
mus[-int(SR * 2.0):] *= np.linspace(1, 0, int(SR * 2.0))[:, None]

# ---------------------------------------------------------------- foley
fx = np.zeros((N + SR * 12, 2), np.float32)
def env_io(n, a=.15, r=.3):
    e = np.ones(n); ia, ir = int(a * n), int(r * n)
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ir: e[-ir:] = np.linspace(1, 0, ir)
    return e
def brush(d):
    x = bp(noise(d), 1400, 6500); tt = t_(d)
    return x * (.7 + .3 * np.sin(2 * np.pi * 9 * tt)) * env_io(len(x), .1, .35) * .5
def pencil(d):
    x = bp(noise(d), 2500, 9000); n = len(x); a = np.repeat(rng.uniform(.2, 1, int(n / 900) + 1), 900)[:n]
    return x * a * env_io(n, .05, .2) * .35
def swell(d, lo=300, hi=3000): x = bp(noise(d), lo, hi); return x * np.sin(np.linspace(0, np.pi, len(x))) ** 2 * .4
def bell(f0, d=4.0, v=1.0):
    tt = t_(d); x = np.zeros(len(tt))
    for r, a, tau in [(.5, .5, 2.6), (1, 1, 1.8), (1.19, .55, 1.2), (1.56, .4, .9), (2.0, .35, .8), (2.66, .25, .5), (3.01, .2, .4), (4.1, .12, .25)]:
        x += a * np.sin(2 * np.pi * f0 * r * tt + rng.uniform(0, 6)) * np.exp(-tt / tau)
    return x * v * .25 * np.minimum(1, tt / .004)
def whistle(d=1.3):
    tt = t_(d); vib = 1 + .006 * np.sin(2 * np.pi * 6 * tt); e = env_io(len(tt), .08, .3)
    x = (np.sin(2 * np.pi * 740 * np.cumsum(vib) / SR) + .7 * np.sin(2 * np.pi * 932 * np.cumsum(vib) / SR) + .4 * np.sin(2 * np.pi * 1110 * np.cumsum(vib) / SR)) * e
    return (x * .18 + bp(noise(d), 600, 2400) * e * .05)
def train(d):
    n = int(d * SR); tt = t_(d); x = lp(brown(d), 160) * .6
    rate = 5.5 + 2 * tt / d; ph = np.cumsum(rate) / SR
    chug = bp(noise(d), 300, 2400) * (np.abs(np.sin(np.pi * ph * 2)) ** 6)
    x = x + chug * .8 + .1 * hp(noise(d), 5000) * (np.sin(2 * np.pi * ph * 4) > .9)
    return x * env_io(n, .25, .35) * .7
def ratchet(d, rate=24):
    n = int(d * SR); x = np.zeros(n)
    for k in range(int(d * rate)): s = int(k / rate * SR); c = click(1.4, .5); x[s:s + len(c)] += c[:max(0, n - s)] * .5
    return x
def wbtick(v=1.0): return (bp(noise(.05), 1800, 4200) * env_exp(.05, .006) * .6 + np.sin(2 * np.pi * 1250 * t_(.05)) * env_exp(.05, .012) * .5) * v
def stampsnd():
    return thump(.9, 85)[:int(.4 * SR)] * .9
def bed(d, kind):
    n = int(d * SR); tt = t_(d)
    if kind == 'room': x = lp(brown(d), 400) * .12
    elif kind == 'wind': x = bp(noise(d), 180, 1200) * (.45 + .55 * np.sin(2 * np.pi * .19 * tt) ** 2) * .45
    elif kind == 'sea': x = lp(noise(d), 700) * (.3 + .7 * np.sin(2 * np.pi * .12 * tt) ** 2) * .4
    elif kind == 'insects':
        x = bp(noise(d), 5200, 7800) * (.5 + .5 * (np.sin(2 * np.pi * 34 * tt) > 0)) * (.6 + .4 * np.sin(2 * np.pi * .7 * tt)) * .06 + lp(brown(d), 300) * .05
    elif kind == 'birds':
        x = lp(brown(d), 600) * .12
        for k in range(int(d * 1.4)):
            t0 = rng.uniform(.2, d - .5); L = rng.uniform(.08, .2); f0, f1 = rng.uniform(2600, 4200), rng.uniform(3000, 5500)
            c_t = t_(L); ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(c_t))) / SR; c = np.sin(ph) * np.sin(np.linspace(0, np.pi, len(c_t)))
            s = int(t0 * SR); x[s:s + len(c)] += c[:max(0, n - s)] * rng.uniform(.03, .07)
    return (x * env_io(n, .12, .15)).astype(np.float32)
def clack(v=1.0):
    """a type slug striking the platen: a sharp click, a hollow body knock, a little ring"""
    d = .14; tt = t_(d)
    x = bp(noise(d), 2000, 7000) * env_exp(d, .004) * .9
    x += np.sin(2 * np.pi * rng.uniform(380, 460) * tt) * env_exp(d, .018) * .5
    x += bp(noise(d), 300, 1200) * env_exp(d, .01) * .5
    x += np.sin(2 * np.pi * 2900 * tt) * env_exp(d, .03) * .06
    return x * v
def tbell():
    tt = t_(2.0); x = sum(a * np.sin(2 * np.pi * 2093 * r * tt) * np.exp(-tt / tau) for r, a, tau in [(1, 1, .9), (2.76, .35, .3), (5.4, .15, .12)])
    return x * .3 * np.minimum(1, tt / .002)
def beep(d):
    tt = t_(d + .02); e = env_io(len(tt), .03, .1)
    return (np.sin(2 * np.pi * 700 * tt) * .5 + bp(noise(d + .02), 600, 900) * .05) * e
def jamsnd():
    x = np.zeros(int(.8 * SR))
    for k in range(3):
        c = clack(.9 - k * .2); s = int(k * .045 * SR); x[s:s + len(c)] += c
    tt = t_(.8); x += sum(np.sin(2 * np.pi * f * tt + rng.uniform(0, 6)) * np.exp(-tt / .25) for f in (1180, 1630, 2410)) * .12
    return x
def locksnd(): return np.concatenate([click(1.0, .7) * .7, np.zeros(int(.07 * SR)), click(1.2, .9)])
def pop(): d = .09; return bp(noise(d), 1500, 5000) * env_exp(d, .01) * .5 + np.sin(2 * np.pi * rng.uniform(600, 900) * t_(d)) * env_exp(d, .02) * .3
def tap(): d = .05; return lp(noise(d), 1800) * env_exp(d, .006) * .7
for e in EV:
    t, k, d = e['t'], e['type'], e.get('d', 1)
    if k == 'brush': add(fx, brush(d), t, .22, e.get('pan', 0))
    elif k == 'pencil': add(fx, pencil(d), t, .12, .2)
    elif k == 'stamp': add(fx, stampsnd(), t + .05, .5, 0); add(fx, bp(noise(.08), 800, 5000) * env_exp(.08, .015), t + .05, .25, 0)
    elif k == 'page': add(fx, whoosh(.6, .8), t, .25, .4); add(fx, brush(.35), t + .35, .35, .2)
    elif k == 'whoosh': add(fx, whoosh(d, .7), t, .3, 0)
    elif k == 'clack': add(fx, clack(e.get('g', 1) * rng.uniform(.8, 1.0)), t + .12, .55, rng.uniform(-.3, .3))
    elif k == 'tbell': add(fx, tbell(), t, .35, .4); add(fx, ratchet(.7, 28), t + .45, .22, .2)
    elif k == 'beep': add(fx, beep(d), t, .22, .3)
    elif k == 'jam': add(fx, jamsnd(), t + .12, .6, 0)
    elif k == 'lock': add(fx, locksnd(), t, .5, 0)
    elif k == 'pop': add(fx, pop(), t, .3, e.get('pan', 0))
    elif k == 'tap': add(fx, tap(), t, .35, .1)
    elif k == 'tick': add(fx, wbtick(e.get('g', 1)), t, .5, .3)
    elif k == 'answer': add(fx, ding(.8), t, .2, .3)
    elif k.startswith('bed_'): add(fx, bed(d, k[4:]), t, .5, 0)
fx = fx[:N]

# ---------------------------------------------------------------- voice
vo = np.zeros((N + SR * 10, 2), np.float32)
for e in EV:
    if e['type'] != 'vo': continue
    x, sr = sf.read(f"{HERE}/voices/{e['id']}.wav", dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR); x = hp(x, 90).astype(np.float32)
    add(vo, x, e['t'], 1.0, 0)
vo = vo[:N]
v = vo[:, 0]
v = compress(v, thr=.12, ratio=3)
rms_s = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3] ** 2))
v = limit(v / (np.abs(v).max() + 1e-9), ceil=min(1, rms_s(v / (np.abs(v).max() + 1e-9)) * 3.55))
v = v[:N] if len(v) >= N else np.pad(v, (0, N - len(v)))
# levels: music RMS as reference; voice 8 dB over; music ducked under the voice
mref = rms_s(mus.mean(1))
v *= (mref * 10 ** (8 / 20)) / rms_s(v)
act = (np.abs(v) > 1e-3).astype(np.float32)
k = int(.3 * SR); env = np.convolve(act, np.ones(k) / k, 'same'); env = np.clip(env * 3, 0, 1)
duck = 1 - .4 * env
mix = mus * duck[:, None] + fx * (mref / (rms_s(fx.mean(1)) + 1e-9)) * .55 + np.stack([v, v], 1)
mix = S.room(mix, size=.25, mix=.08)
mix = mix / np.abs(mix).max() * .89
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', mix.astype(np.float32), SR)
print('mix', mix.shape[0] / SR, 's  voice/music dB', round(20 * np.log10(rms_s(v) / mref), 1))
