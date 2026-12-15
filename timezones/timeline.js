// ---------- one timeline: tempo grid, scene times, voice lines, sound events (read by the page, events.mjs and mix.py) ----------
const BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4;          // 0.6 s / 2.4 s
const DUR = 125; window.DUR = DUR;
// scene boundaries (s)
const T = {
  hookTease: 5.9, page1: 10.2, train: 19.6, rail: 23.6, pull: 27.2, rules: 34.6, ruler: 45.0, bend: 49.2, half: 53.8,
  page2: 59.3, quiz: 69.2, count: 73.6, answer: 77.2, page3: 80.6, summer: 86.0, page4: 90.0, flood: 95.2, kashgar: 98.8,
  india: 102.2, page5: 106.8, hush: 110.3, govt: 112.2, page6: 114.5, cta: 120.0,
};
// id, start, duration, caption (digits on screen; the voice says the words)
const VO = [
  ['v01', 0.5, 1.95, "Russia has 11 time zones."],
  ['v02', 2.9, 2.529, "China, wide enough for 5, uses just 1."],
  ['v03', 6.0, 4.037, "And one country has even more than Russia. Guess who: the answer’s at the end."],
  ['v04', 11.0, 3.314, "Until the 1800s, every town kept its own time."],
  ['v05', 14.7, 2.225, "Noon was whenever the Sun stood highest."],
  ['v06', 17.3, 2.267, "So Bristol ran 10 minutes behind London."],
  ['v07', 20.1, 2.23, "Fine, for horses. But a mess for trains."],
  ['v08', 22.9, 4.131, "In 1840, a British railway set every station to London time."],
  ['v09', 27.6, 6.735, "Then in 1884, 25 nations met in Washington, and picked Greenwich as 0°: the prime meridian."],
  ['v10', 35.0, 4.026, "Today, the world runs on UTC: Coordinated Universal Time."],
  ['v11', 39.5, 5.278, "Rule 1. The Earth turns 360° a day, so every 15° is 1 hour."],
  ['v12', 45.3, 3.681, "Rule 2. Clocks run from UTC –12 to +14."],
  ['v13', 49.5, 3.584, "Rule 3. The lines aren’t nature’s. Each country draws its own."],
  ['v14', 53.6, 5.459, "Some even choose half hours. India is +5:30. Nepal, +5:45."],
  ['v15', 60.0, 4.045, "Russia stretches across 170°, nearly half the planet."],
  ['v16', 64.5, 4.437, "So it splits the day into 11 zones, from UTC +2 to +12."],
  ['v17', 69.4, 3.915, "Quick quiz. It’s 9 a.m. in Moscow. What time is it in Vladivostok?"],
  ['v18', 77.4, 2.86, "4 p.m. Seven hours apart, in one country."],
  ['v19', 81.4, 4.459, "Australia spans about 40°. Three zones, and one is half an hour off."],
  ['v20', 86.3, 3.357, "In summer, some states add daylight saving, and it has 5."],
  ['v21', 90.7, 3.502, "Now China. 62° wide. Enough for 5 zones."],
  ['v22', 94.6, 3.984, "But since 1949, the whole country runs on one: Beijing time."],
  ['v23', 99.0, 3.008, "In the far west, the Sun peaks around 3 in the afternoon."],
  ['v24', 102.6, 4.032, "India does the same. One zone, set in the middle, at +5:30."],
  ['v25', 107.3, 2.806, "So width decides how far apart the sunrises are."],
  ['v26', 112.2, 1.993, "Governments decide how many clocks."],
  ['v27', 115.0, 4.542, "So who has the most? France: 12 zones, thanks to islands all around the world."],
  ['v28', 120.0, 2.301, "What’s your UTC? Tell me in the comments."],
];
// caption window: from start − .15 to max(start + dur + .6, start + 1.8), never overlapping the next line
const CAP = VO.map(([id, s, d, txt], i) => {
  const nxt = i + 1 < VO.length ? VO[i + 1][1] - .2 : DUR;
  return { id, t0: s - .15, t1: Math.min(nxt, Math.max(s + d + .6, s + 1.85)), text: txt };
});
// chapters: the tab at the top
const CHAP = [[T.page1, '01 · how it began'], [T.rules, '02 · the rules'], [T.page2, '03 · Russia'], [T.page3, '04 · Australia'], [T.page4, '05 · one clock'], [T.page5, '06 · so why?'], [T.page6, '07 · the answer']];
// sound events: t, type, extra (d = duration, pan, gain)
const EV = [];
const ev = (t, type, o = {}) => EV.push(Object.assign({ t: +t.toFixed(3), type }, o));
VO.forEach(([id, s]) => ev(s, 'vo', { id }));
// paint-ins: a brush rustle for each (pan follows where it is painted)
[[.45, 1.7, -.3], [2.9, 1.0, 0], [10.7, 1.7, -.4], [19.2, .7, 0], [45.3, 1.3, -.2], [49.4, 1.2, .2], [55.0, .8, -.3], [56.8, .8, .3],
 [80.9, 1.7, 0], [86.6, 1.0, .3], [90.4, 2.2, 0], [102.4, 1.4, 0], [114.8, 1.0, -.2], [120.3, 1.2, 0]].forEach(([t, d, pan]) => ev(t, 'brush', { d, pan }));
for (let z = 2; z <= 12; z++) ev(59.9 + (z - 2) * .52, 'brush', { d: .7, pan: -.6 + (z - 2) * .12 });              // Russia, zone by zone, west → east
for (let i = 0; i < 5; i++) ev(107.5 + i * .45, 'brush', { d: .6, pan: .2 });                                          // the chart rows
// pencil: hand-written notes
[1.0, 3.3, 7.0, 12.0, 12.3, 12.6, 17.8, 25.0, 28.8, 31.6, 35.6, 41.0, 46.5, 51.2, 53.9, 66.6, 67.4, 70.0, 92.4, 93.0, 97.0, 100.2, 103.1, 104.6, 107.1, 112.4, 116.2, 121.4]
  .forEach(t => ev(t, 'pencil', { d: .7 }));
// stamps, page turns, flood washes
for (const t of [6.8, 24.6, 29.3, 69.5, 86.3]) ev(t, 'stamp');
for (const t of [5.95, T.page1, T.page2, T.page3, T.page4, T.india, T.page5, T.page6]) ev(t, 'page');
for (const [t, d] of [[4.2, .9], [T.flood, 1.6], [104.1, 1.1], [39.8, 2.8]]) ev(t, 'wash', { d });
ev(27.4, 'bloom', { d: 2.4 }); ev(30.8, 'brush', { d: 1.4, pan: 0 });
// the towns: church bells at each town's noon; the train; railway time
for (const [t, pan] of [[13.6, .5], [15.55, .1], [18.75, -.5]]) ev(t, 'bell', { pan });
ev(19.7, 'whistle'); ev(19.9, 'train', { d: 3.6 });
ev(24.0, 'clockset'); ev(T.pull, 'whoosh', { d: 2.6 }); ev(39.4, 'whoosh', { d: 1.8 });
// the quiz: the countdown is the clock; the answer rings
for (let i = 0; i < 6; i++) ev(T.count + i * BEAT, 'tick', { g: i % 2 ? .7 : 1 });
ev(T.answer, 'answer'); ev(T.answer + .1, 'spin', { d: .9 });
ev(T.govt, 'lowbell');
// beds (J-cuts: the towns' birds and Russia's wind arrive before their page)
ev(0, 'bed_room', { d: 9.8 }); ev(9.6, 'bed_birds', { d: 18.0 }); ev(27.0, 'bed_room', { d: 32.0 });
ev(58.6, 'bed_wind', { d: 22.2 }); ev(80.2, 'bed_insects', { d: 10.0 }); ev(89.8, 'bed_room', { d: 24.6 });
ev(114.0, 'bed_sea', { d: 11.0 });
window.EV = EV; window.VO = VO; window.CAP = CAP; window.T = T; window.CHAP = CHAP;
