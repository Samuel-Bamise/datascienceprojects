// ---------- one timeline: tempo grid, voice lines, sound events (read by the page, events.mjs and mix.py) ----------
const BPM = 72, BEAT = 60 / BPM, BAR = BEAT * 4;           // 0.833 s / 3.333 s
const DUR = 121; window.DUR = DUR;
// id, start, duration, caption (digits on screen; the voice says the words)
const VO = [
  ['v01', 0.8, 1.605, 'The Sun never rises.'],
  ['v02', 3.6, 1.427, 'Not once. Not ever.'],
  ['v03', 8.0, 1.970, 'What rises is the horizon.'],
  ['v04', 11.0, 4.760, 'Every morning, the ground beneath you tips toward the Sun, because the whole Earth is turning.'],
  ['v05', 20.0, 3.731, 'It spins on an axis, an imaginary line from pole to pole,'],
  ['v06', 24.2, 4.969, 'tilted 23.4°, and pointing almost exactly at the North Star.'],
  ['v07', 30.4, 4.144, 'Seen from above the North Pole, it turns counterclockwise, from west to east.'],
  ['v08', 36.9, 3.261, 'One full turn takes 23 hours and 56 minutes.'],
  ['v09', 41.0, 5.222, 'The last 4 minutes of our day are the Earth catching up with the Sun, as it moves along its orbit.'],
  ['v10', 47.2, 5.489, 'At the equator, you are moving at about 1,670 km/h.'],
  ['v11', 53.6, 2.994, 'Halfway to the pole, about 1,180.'],
  ['v12', 57.0, 2.859, 'Further north, about 835.'],
  ['v13', 60.3, 2.673, 'At the pole itself, you would simply turn in place.'],
  ['v14', 67.2, 1.491, 'So why can’t we feel it?'],
  ['v15', 69.6, 5.150, 'Because the speed never changes. The ground, the air, the oceans, and you, all move together.'],
  ['v16', 80.6, 3.750, 'In 1851, Léon Foucault hung a pendulum in Paris.'],
  ['v17', 85.0, 4.329, 'Hour by hour, its swing slowly turned, because the floor beneath it was turning.'],
  ['v18', 90.5, 4.300, 'The spin bends the winds, so hurricanes in the north turn counterclockwise.'],
  ['v19', 97.2, 2.337, 'And at night, the stars wheel around the pole.'],
  ['v20', 103.8, 5.218, 'And the spin is slowing. 400 million years ago, a day lasted about 22 hours.'],
  ['v21', 113.4, 2.425, 'So tomorrow, when the Sun comes up, remember:'],
  ['v22', 116.4, 1.778, 'it’s you, turning to meet it.'],
];
// caption window: from start − .15 to max(start + dur + .6, start + 1.8), never overlapping the next line
const CAP = VO.map(([id, s, d, txt], i) => {
  const nxt = i + 1 < VO.length ? VO[i + 1][1] - .2 : DUR;
  return { id, t0: s - .15, t1: Math.min(nxt, Math.max(s + d + .6, s + 1.85)), text: txt, hide: id === 'v01' };
});
// sections (bars): the score and the picture both read these
const SEC = { hook: 0, pull: 2.4, axis: 6, day: 11, speed: 14, why: 20, hush: 23, proof: 24, slow: 31, lift: 33, end: 34 };
const bt = b => b * BAR;
// sound events: t, type, extra (dur, pan, gain)
const EV = [];
const ev = (t, type, o = {}) => EV.push(Object.assign({ t: +t.toFixed(3), type }, o));
VO.forEach(([id, s]) => ev(s, 'vo', { id }));
// foley and ambience (seconds; d = duration)
[[1.2, 2], [2.2, 2], [3.2, 2.2], [4.2, 2.4], [5.0, 1.4], [20.3, 2.3], [24.8, .8], [31.6, 1.4], [41.0, .8], [47.4, 1.1], [53.5, 1.1], [56.9, 1.1], [60.3, .6],
 [66.9, 1.9], [69.8, 1.6], [80.4, 1.8], [82.2, 1.2], [90.2, 1.8], [92.4, 1.2], [96.6, 1.2], [103.8, 2.6], [110.6, 2.2], [118.0, 1.1]].forEach(([t, d], i) => ev(t, 'brush', { d, pan: (i % 3 - 1) * .35 }));
[[.9, 1.4], [15.5, 1], [22.0, .5], [25.2, .5], [25.0, 1], [27.3, 1], [32.4, 1], [33.2, 1], [37.0, .8], [42.0, 1], [43.8, .4], [44.8, .4], [47.6, 1], [61.2, 1], [70.9, 1],
 [81.0, 1], [85.9, 1], [90.2, 1], [93.0, 1.2], [96.9, 1], [98.7, .8], [104.0, 1.2], [104.4, 1], [105.7, 1], [106.6, 1.2], [115.3, 1]].forEach(([t, d]) => ev(t, 'pencil', { d }));
ev(0.6, 'swell', { d: 2 }); ev(8.0, 'sweep', { d: 9.5 }); ev(14.0, 'bloom', { d: 2.5 });
ev(26.6, 'chime'); ev(71.3, 'clink');
for (let b = 0; b < 4 * 3; b++) ev(37.5 + b * BEAT / 2 * .7, 'tick');        // the clock races through a day
for (const [a, b] of [[47.0, 48.8], [49.2, 51.0], [53.3, 54.8], [56.6, 57.9], [60.0, 61.2]]) ev(a, 'wash', { d: b - a });
for (const t of [64.4, 76.0, 102.4, 109.2]) ev(t, 'mist', { d: 2.2 });
ev(79.5, 'page');
for (let t = 81.4; t < 91; t += 1.25) ev(t, 'swing');
ev(0, 'bed_dawn', { d: 11 }); ev(109.6, 'bed_dawn', { d: 11.4 });
ev(0.5, 'birds', { d: 8 }); ev(109.6, 'birds', { d: 11.4 });
ev(12, 'bed_room', { d: 54.5 }); ev(66.6, 'bed_cabin', { d: 11.8 });
ev(89.9, 'bed_wind', { d: 9.5 }); ev(96.6, 'bed_night', { d: 7 }); ev(103.4, 'bed_sea', { d: 6.6 });
window.EV = EV; window.VO = VO; window.CAP = CAP;
