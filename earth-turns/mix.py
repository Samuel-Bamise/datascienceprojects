# Score, foley and voice → out/mix.wav. Reads events.json (from timeline.js via core/render/events.mjs).
# run: $LIB/.venv/bin/python mix.py   (LIB = the Lemo-Opuscar library)
import os, sys, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add, limit, compress, bp, lp, hp, noise, brown, norm, t_, env_exp, ding, whoosh

ev = json.load(open(f'{HERE}/events.json'))
DUR = ev['dur']; EV = ev['ev']; N = int(DUR * SR)
BPM = 72; BEAT = 60 / BPM; BAR = 4 * BEAT
rng = np.random.default_rng(5); S.seed(5)

# ---------------------------------------------------------------- score
M = lambda p: S.midi(p)
CH = {'D': ['D3', 'A3', 'D4', 'F#4', 'A4'], 'Bm': ['B2', 'F#3', 'B3', 'D4', 'F#4'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4'], 'A': ['A2', 'E3', 'A3', 'C#4', 'E4'],
      'Em': ['E3', 'B3', 'E4', 'G4', 'B4'], 'F#m': ['F#2', 'C#3', 'F#3', 'A3', 'C#4']}
PROG = {}
for b in range(36): PROG[b] = ['D', 'Bm', 'G', 'A'][b % 4]
for b in (31, 32): PROG[b] = ['Bm', 'G'][b - 31]
for b in (34, 35): PROG[b] = ['G', 'D'][b - 34]
bt = lambda bar, beat=0: (bar + beat / 4) * BAR

notes = []      # sampled: (t, inst, pitch, dur, vel, pan)
plucks = []     # modelled: (t, preset, pitch, dur, vel, pan)
# kalimba: the opening motif and its return
KMOT = [(0, 'D5', 2), (2, 'A4', 1), (3, 'F#4', 1), (4, 'A4', 2), (6, 'E5', 1), (7, 'F#5', 3)]
for bar0, n in ((0, 6), (2, 6), (34, 6)):
    for b, p, d in KMOT[:n]: plucks.append((bt(bar0, b), 'kalimba', p, d * BEAT * 1.6, .55, -.2))
plucks.append((bt(35, 2), 'kalimba', 'D5', 4.0, .5, -.2)); plucks.append((bt(35, 2.02), 'kalimba', 'A4', 4.0, .4, .2))
# nylon guitar arpeggios in eighths
def arp(b0, b1, vel=.42, pat=(0, 2, 3, 4, 3, 2, 1, 2)):
    for b in range(b0, b1):
        c = CH[PROG[b]]
        for i, k in enumerate(pat): plucks.append((bt(b, i * .5), 'nylon_guitar', c[k], 1.6, vel * (1.1 if i == 0 else .9), .25))
arp(3, 6, .32); arp(6, 20, .4); arp(20, 23, .28, (0, 2, 4, 2, 0, 2, 4, 2)); arp(24, 31, .38)
for b in (31, 32):                      # slowing: half-time strums
    for i in (0, 2): plucks.append((bt(b, i), 'nylon_guitar', CH[PROG[b]][0], 2.4, .45, .2)); [plucks.append((bt(b, i) + .03 * j, 'nylon_guitar', p, 2.4, .32, .2)) for j, p in enumerate(CH[PROG[b]][1:])]
# theme A (flute, then clarinet in the proofs)
THEME = [(0, 'F#5', 1), (1, 'A5', 1), (2, 'B5', 1), (3, 'A5', .5), (3.5, 'F#5', .5), (4, 'E5', 2), (6, 'D5', 1), (7, 'E5', 1),
         (8, 'F#5', 1.5), (9.5, 'E5', .5), (10, 'D5', 1), (11, 'B4', 1), (12, 'A4', 3)]
def theme(bar0, inst, vel, oct=0, pan=-.25):
    for b, p, d in THEME: notes.append((bt(bar0, b), inst, M(p) + 12 * oct, d * BEAT * .95, vel, pan))
theme(6, 'flute', .5); theme(14, 'flute', .55); theme(17, 'flute', .5)
theme(24, 'clarinet', .5, -1); theme(27, 'clarinet', .5, -1)
for b, p, d in [(0, 'D4', 4), (4, 'B3', 4)]: notes.append((bt(31, b), 'flute', M(p) + 12, d * BEAT, .38, -.25))
# glockenspiel: the clock ticks (bars 11–13), and a bell on each speed band
for b in range(11, 14):
    for i in range(4): notes.append((bt(b, i), 'glockenspiel', 'A6' if i else 'D7', .4, .22 if i else .3, .35))
for t0, p in [(47.0, 'D7'), (49.2, 'A6'), (53.3, 'F#6'), (56.6, 'E6'), (60.0, 'D6')]: notes.append((t0, 'glockenspiel', p, 1.2, .3, .3))
notes.append((26.6, 'glockenspiel', 'A6', 2, .32, .3))     # Polaris
# soft string pad under the speed section and the proofs
for b in list(range(14, 22)) + list(range(24, 31)):
    for p in CH[PROG[b]][1:4]: notes.append(dict(t=bt(b), inst='violins', pitch=M(p) + 12, dur=BAR * 1.02, vel=.22, pan=.1, attack=.6))
# low note + first sound after the silence
plucks.append((bt(24), 'nylon_guitar', 'D2', 4.0, .7, 0))

def pluck_render(evs, dur):
    out = np.zeros((int(dur * SR) + SR * 6, 2), np.float32)
    for t0, pre, p, d, v, pan in evs: add(out, P.pluck(pre, p, d, vel=v), t0, 1.0, pan)
    return out[:N]
mus = S.render(notes, dur=DUR, master=False)[:N]
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))
pl = pluck_render(plucks, DUR)
mus = mus + pl * .9
# silences: bar 23 and bar 33 (fade out a beat before, back in on the next bar)
mus = S.room(mus, size=.5, mix=.22)
g = np.ones(N, np.float32); tt = np.arange(N) / SR
for a, b in ((bt(23) - .3, bt(24) - .02), (bt(33) - .3, bt(34) - .02)):
    g[(tt > a) & (tt < b)] = 0
    f = (tt > a - 1.0) & (tt <= a); g[f] *= np.linspace(1, 0, f.sum())
mus = mus * g[:, None]
mus[-int(SR * 1.5):] *= np.linspace(1, 0, int(SR * 1.5))[:, None]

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
def bed(d, kind):
    n = int(d * SR); tt = t_(d)
    if kind == 'dawn': x = lp(brown(d), 900) * .25 + hp(noise(d), 4000) * .01
    elif kind == 'room': x = lp(brown(d), 400) * .12
    elif kind == 'cabin': x = lp(brown(d), 220) * .5 + .05 * np.sin(2 * np.pi * 110 * tt)
    elif kind == 'wind': x = bp(noise(d), 200, 1400) * (.5 + .5 * np.sin(2 * np.pi * .23 * tt) ** 2) * .5
    elif kind == 'sea': x = lp(noise(d), 700) * (.3 + .7 * np.sin(2 * np.pi * .12 * tt) ** 2) * .45
    elif kind == 'night':
        x = np.zeros(n)
        for k in range(int(d * 3)):
            t0 = rng.uniform(0, d - .3); m = int(.18 * SR); s = int(t0 * SR); c = np.sin(2 * np.pi * 4600 * t_(.18)) * (np.sin(2 * np.pi * 30 * t_(.18)) > 0) * env_io(m, .1, .4)
            x[s:s + m] += c * .06
        x += lp(brown(d), 300) * .05
    return (x * env_io(n, .12, .15)).astype(np.float32)
def birds(d):
    n = int(d * SR); x = np.zeros(n)
    for k in range(int(d * 1.3)):
        t0 = rng.uniform(.2, d - .5); L = rng.uniform(.08, .2); f0, f1 = rng.uniform(2600, 4200), rng.uniform(3000, 5500)
        tt = t_(L); ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(tt))) / SR; c = np.sin(ph) * np.sin(np.linspace(0, np.pi, len(tt)))
        s = int(t0 * SR); x[s:s + len(c)] += c * rng.uniform(.03, .07)
    return x * env_io(n, .1, .2)
for e in EV:
    t, k, d = e['t'], e['type'], e.get('d', 1)
    if k == 'brush': add(fx, brush(d), t, .22, e.get('pan', 0))
    elif k == 'pencil': add(fx, pencil(d), t, .12, .2)
    elif k == 'swell': add(fx, swell(d, 200, 1200), t, .25, -.3)
    elif k == 'sweep': add(fx, swell(d, 300, 4000), t, .3, 0)
    elif k == 'bloom': add(fx, swell(d, 500, 3000), t, .22, 0)
    elif k == 'wash': add(fx, swell(d, 600, 3500), t, .2, .1)
    elif k == 'mist': add(fx, hp(swell(d, 1500, 9000), 1500), t, .3, 0)
    elif k == 'chime': add(fx, ding(.5), t, .12, .3)
    elif k == 'clink': add(fx, ding(.6), t, .14, 0)
    elif k == 'tick': c = hp(noise(.03), 3000) * env_exp(.03, .004); add(fx, c, t, .3, .3)
    elif k == 'page': add(fx, whoosh(.6, .8), t, .25, .4); add(fx, brush(.35), t + .3, .35, .2)
    elif k == 'swing': add(fx, swell(1.0, 150, 900), t, .18, 0)
    elif k == 'birds': add(fx, birds(d), t, 1.0, -.3)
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
v = limit(v / (np.abs(v).max() + 1e-9), ceil=min(1, rms_s(v / (np.abs(v).max() + 1e-9)) * 3.55))   # ≈ +11 dB over the speech RMS
v = v[:N] if len(v) >= N else np.pad(v, (0, N - len(v)))
# levels: music RMS (where it plays) as reference; voice 8 dB over; duck music under voice
mref = rms_s(mus.mean(1))
v *= (mref * 10 ** (8 / 20)) / rms_s(v)
act = (np.abs(v) > 1e-3).astype(np.float32)
k = int(.3 * SR); env = np.convolve(act, np.ones(k) / k, 'same'); env = np.clip(env * 3, 0, 1)
duck = 1 - .38 * env
mix = mus * duck[:, None] + fx * (mref / (rms_s(fx.mean(1)) + 1e-9)) * .55 + np.stack([v, v], 1)
mix = S.room(mix, size=.25, mix=.08)
mix = mix / np.abs(mix).max() * .89
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', mix.astype(np.float32), SR)
print('mix', mix.shape[0] / SR, 's  voice/music dB', round(20 * np.log10(rms_s(v) / mref), 1))
