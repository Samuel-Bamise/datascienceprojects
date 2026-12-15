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
TQ = {'count': 73.6, 'answer': 77.2, 'hush': 110.3, 'govt': 112.2}

# ---------------------------------------------------------------- score: G major, a clock-tick pulse the music grows out of
M = lambda p: S.midi(p)
CH = {'G': ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 'D': ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 'Em': ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'], 'C': ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'],
      'Am': ['A2', 'E3', 'A3', 'C4', 'E4', 'A4']}
NB = int(DUR / BAR) + 1
PROG = {b: ['G', 'D', 'Em', 'C'][b % 4] for b in range(NB)}
for b in range(37, 46): PROG[b] = ['Em', 'C', 'G', 'D'][b % 4]          # China / India: the same chords, darker order
bt = lambda bar, beat=0: (bar + beat / 4) * BAR
bar_of = lambda t: int(t / BAR)
notes, plucks = [], []

def ost(b0, b1, vel=.32, inst='kalimba', pan=-.25, oct=12):
    """kalimba ostinato in eighths over the chord's upper notes"""
    for b in range(b0, b1):
        c = CH[PROG[b]]
        for i, k in enumerate((3, 4, 5, 4, 3, 4, 5, 4)): plucks.append((bt(b, i * .5), inst, M(c[k]) + oct - 12, .9, vel * (1.15 if i in (0, 4) else .9), pan))
def arp(b0, b1, vel=.36, pat=(0, 2, 3, 4, 5, 4, 3, 2)):
    for b in range(b0, b1):
        c = CH[PROG[b]]
        for i, k in enumerate(pat): plucks.append((bt(b, i * .5), 'nylon_guitar', c[k], 1.4, vel * (1.12 if i == 0 else .88), .25))
def bass(b0, b1, vel=.42):
    for b in range(b0, b1): plucks.append((bt(b), 'nylon_guitar', CH[PROG[b]][0], 2.2, vel, 0)); plucks.append((bt(b, 2.5), 'nylon_guitar', CH[PROG[b]][1], 1.2, vel * .7, 0))
def pad(b0, b1, vel=.2, inst='violins'):
    for b in range(b0, b1):
        for p in CH[PROG[b]][2:5]: notes.append(dict(t=bt(b), inst=inst, pitch=M(p) + 12, dur=BAR * 1.02, vel=vel, pan=.1, attack=.5))
THEME = [(0, 'B4', 1), (1, 'D5', 1), (2, 'G5', 1.5), (3.5, 'F#5', .5), (4, 'E5', 1), (5, 'D5', 1), (6, 'A4', 2),
         (8, 'G4', 1), (9, 'B4', 1), (10, 'E5', 1.5), (11.5, 'D5', .5), (12, 'C5', 1), (13, 'E5', 1), (14, 'G5', 2)]
def theme(bar0, inst, vel, oct=0, pan=-.25, stretch=1):
    for b, p, d in THEME: notes.append((bt(bar0, b * stretch), inst, M(p) + 12 * oct, d * BEAT * stretch * .95, vel, pan))
def pizz(b0, b1, vel=.42):
    for b in range(b0, b1):
        c = CH[PROG[b]]
        for i in range(8): notes.append((bt(b, i * .5), 'violins_pizz', M(c[(0, 2, 1, 2)[i % 4] + 1]) + 12, .3, vel * (1.15 if i % 2 == 0 else .8), .3))

# hook (bars 0–4): kalimba alone, then the pulse; glock on "11" and "1"
ost(0, 4, .3)
notes += [(1.0, 'glockenspiel', 'D7', 1.4, .34, .3), (1.05, 'glockenspiel', 'G6', 1.4, .26, .3), (4.5, 'glockenspiel', 'G6', 1.6, .36, .3)]
# origin (bars 4–11): nylon guitar; the train (bars 8–9) brings pizzicato; railway time
arp(4, 11, .34); bass(5, 11, .36)
pizz(8, 10, .4)
for t0, p in [(13.6, 'B6'), (15.55, 'G6'), (18.75, 'D6')]: notes.append((t0, 'glockenspiel', p, 1.2, .22, .3))
notes.append((24.6, 'glockenspiel', 'G6', 1.4, .3, .3))
# the globe (bars 11–14): pad and a long flute line; chime on Greenwich
pad(11, 14, .2); ost(11, 14, .22)
for t0, p, d in [(bt(11), 'D5', 4), (bt(12), 'E5', 4), (bt(13), 'G5', 4)]: notes.append((t0, 'flute', M(p), d * BEAT, .36, -.25))
notes.append((31.6, 'glockenspiel', 'D7', 2.0, .32, .3)); notes.append((31.62, 'glockenspiel', 'G6', 2.0, .24, .3))
# rules (bars 14–24): theme on flute over guitar; glock on each rule
arp(14, 25, .32); bass(14, 25, .34); pad(16, 24, .15)
theme(16, 'flute', .48); theme(20, 'flute', .5)
for t0, p in [(39.5, 'G6'), (45.3, 'B6'), (49.5, 'D7'), (55.0, 'A6'), (56.8, 'B6')]: notes.append((t0, 'glockenspiel', p, 1.2, .3, .3))
# Russia (bars 25–30): the theme on clarinet with strings; a glock note on each zone, climbing west → east
pad(25, 29, .22); ost(25, 29, .26); bass(25, 29, .36); theme(25, 'clarinet', .5, -1)
SCALE = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6', 'D7', 'E7', 'G7']
for z in range(2, 13): notes.append((59.9 + (z - 2) * .52 + .3, 'glockenspiel', SCALE[z - 2], .8, .2, -.5 + (z - 2) * .1))
ost(29, 31, .2)                                                              # the quiz question: kalimba only, then nothing but the clock
# the answer (bar 32): a ringing G chord, then Australia (bars 33–37): light guitar and kalimba
for i, p in enumerate(['G4', 'B4', 'D5', 'G5']): plucks.append((TQ['answer'] + i * .03, 'kalimba', M(p), 2.4, .5, -.1))
notes += [(TQ['answer'], 'glockenspiel', 'G6', 2.0, .38, .3), (TQ['answer'], 'glockenspiel', 'D7', 2.0, .3, .3)]
arp(33, 38, .3); ost(34, 38, .22); bass(33, 38, .3)
notes.append((86.3, 'glockenspiel', 'E7', 1.2, .26, .3))
# China and India (bars 37–44): pad, low flute; the flood swells
pad(37, 44, .22); bass(38, 44, .3)
for b in range(37, 44, 2): notes.append((bt(b), 'flute', M(CH[PROG[b]][3]) + 12, BAR * 1.9, .34, -.2))
for p in ['G3', 'B3', 'D4', 'G4']: notes.append(dict(t=95.0, inst='violins', pitch=M(p) + 12, dur=3.0, vel=.34, pan=.1, attack=1.2))
# verdict (bars 44–46): soft tutti, then the brush lifts (silence) — a low bell on "Governments"
arp(44, 46, .34); pad(44, 46, .22); ost(44, 46, .24); bass(44, 46, .34)
plucks.append((TQ['govt'], 'nylon_guitar', 'G2', 3.5, .7, 0))
pad(47, 48, .16)
# the answer (bars 47–52): kalimba sparkles on France's dots, resolve on G
ost(48, 51, .3); arp(48, 51, .28); bass(48, 51, .3)
PENT = ['G6', 'A6', 'B6', 'D7', 'E7', 'G7', 'E7', 'D7', 'B6', 'A6', 'G6', 'A6', 'B6', 'D7']
for i, p in enumerate(PENT): notes.append((116.6 + i * .16, 'glockenspiel', p, .7, .22, -.3 + (i % 5) * .15))
notes.append((117.9, 'glockenspiel', 'G6', 2.0, .36, .3))
for i, p in enumerate(['G3', 'D4', 'G4', 'B4', 'D5']): plucks.append((bt(51) + i * .05, 'nylon_guitar', p, 4.0, .45, .2)); plucks.append((bt(51) + .2 + i * .05, 'kalimba', M(p) + 12, 3.5, .35, -.2))
# the pulse: a woodblock on every beat in the hook and the ending, on beats 1 and 3 elsewhere
for k in range(int(DUR / BEAT)):
    t = k * BEAT
    if TQ['count'] - .3 < t < TQ['answer'] or TQ['hush'] - .3 < t < TQ['govt'] or t > 123: continue
    full = t < 10.2 or 114.5 < t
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
for a, b in ((TQ['count'], TQ['answer'] - .02), (TQ['hush'], TQ['govt'] - .02)):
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
for e in EV:
    t, k, d = e['t'], e['type'], e.get('d', 1)
    if k == 'brush': add(fx, brush(d), t, .22, e.get('pan', 0))
    elif k == 'pencil': add(fx, pencil(d), t, .12, .2)
    elif k == 'wash': add(fx, swell(d, 500, 3500), t, .26, .1)
    elif k == 'bloom': add(fx, swell(d, 400, 3000), t, .24, 0)
    elif k == 'stamp': add(fx, stampsnd(), t + .05, .5, 0); add(fx, bp(noise(.08), 800, 5000) * env_exp(.08, .015), t + .05, .25, 0)
    elif k == 'page': add(fx, whoosh(.6, .8), t, .25, .4); add(fx, brush(.35), t + .35, .35, .2)
    elif k == 'bell': add(fx, bell(392, 3.5), t, .3, e.get('pan', 0))
    elif k == 'lowbell': add(fx, bell(98, 5.0), t, .5, 0)
    elif k == 'whistle': add(fx, whistle(1.3), t, .35, .6)
    elif k == 'train':
        x = train(d); h = len(x) // 3
        for i, pan in enumerate((.7, 0, -.7)): add(fx, x[i * h:(i + 1) * h], t + i * h / SR, .55, pan)
    elif k == 'clockset': add(fx, ratchet(.8), t, .3, 0)
    elif k == 'spin': add(fx, ratchet(d, 30), t, .3, .4)
    elif k == 'whoosh': add(fx, whoosh(d, .7), t, .3, 0)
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
