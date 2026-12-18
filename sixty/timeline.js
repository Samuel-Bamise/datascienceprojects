// ---------- one timeline: tempo, scene times, voice lines, sound events (read by the page, events.mjs and mix.py) ----------
// Fill VO from voices/dur.json after TTS, then place scene times T around the voice. Keep mix.py's T/TQ in sync.
const BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4;
const DUR = 151; window.DUR = DUR;
const T = {tease: 7.6,  page1: 13.2,  wedges: 21.7,  why: 29.7,  hand: 32.3,  split: 39.8,  hundred: 46.8,  quiz: 51.9,  count: 55.5,  reveal: 59.1,  page2: 61.6,  decans: 64.5,  sundial: 69.3,  seasons: 73.7,  page3: 79.3,  greek: 85.1,  zoom: 88.6,  page4: 99.5,  pendulum: 103.3,  page5: 109.3,  decimal: 113.7,  fail: 117.6,  page6: 120.1,  hush: 124.4,  won: 125.7,  page7: 129.4,  count2: 132.5,  type: 135.5,  legend: 137.2,  cta: 143.8};
const VO = [
  ['v01', 0.5, 2.642, "Every hour of your life is split into 60 minutes."],
  ['v02', 3.44, 2.267, "Not 100. Not 10. 60. Why?"],
  ['v03', 6.01, 1.43, "Thank the Babylonians."],
  ['v04', 7.74, 4.923, "And there’s a 3-digit number on every compass that comes from them too. Guess it before the end."],
  ['v05', 13.66, 4.608, "Over 4,000 years ago, in Mesopotamia, the Sumerians counted in 60s."],
  ['v06', 18.47, 3.113, "The Babylonians inherited it, and wrote it in wet clay."],
  ['v07', 21.78, 2.728, "Just two marks: a wedge for 1, and a corner for 10."],
  ['v08', 24.71, 4.798, "59 was the biggest digit. Then you started a new column, like we do after 9."],
  ['v09', 29.81, 2.342, "So why 60? Nobody knows for sure."],
  ['v10', 32.35, 7.293, "One theory: your thumb counts the 12 finger bones on one hand, and the other hand keeps track of each dozen. 5 dozen makes 60."],
  ['v11', 39.94, 3.152, "But the best reason is simple: 60 splits beautifully."],
  ['v12', 43.3, 3.399, "Into halves, thirds, quarters, fifths, sixths, tenths, twelfths…"],
  ['v13', 46.9, 4.52, "Now try splitting 100 into thirds: 33.333… forever."],
  ['v14', 52.22, 3.038, "Quick quiz. How many whole numbers divide 60 exactly?"],
  ['v15', 59.25, 1.893, "12. 100 has only 9."],
  ['v16', 62.15, 2.233, "But the 24 hours came from Egypt."],
  ['v17', 64.58, 4.637, "Egyptians split the night into 12 parts, using stars that rose one after another."],
  ['v18', 69.42, 4.21, "And the daylight into 12, with sundials. 12 plus 12: 24."],
  ['v19', 73.83, 5.009, "But those hours stretched and shrank with the seasons. A summer hour was longer than a winter one."],
  ['v20', 79.84, 5.163, "In the 2nd century BC, the Greek astronomer Hipparchus proposed 24 equal hours."],
  ['v21', 85.2, 3.264, "And Greek astronomers did their maths in Babylonian 60s."],
  ['v22', 88.66, 4.899, "Ptolemy split each degree into 60 small parts, then each of those into 60 again."],
  ['v23', 93.76, 5.213, "In Latin, the first small parts became our minutes. The second small parts became our seconds."],
  ['v24', 99.97, 3.221, "But early clocks couldn’t measure minutes. They had just one hand."],
  ['v26', 103.4, 5.365, "Then in 1656, the pendulum clock made minutes reliable, and the minute hand spread."],
  ['v27', 109.76, 3.883, "In 1793, revolutionary France tried decimal time."],
  ['v28', 113.84, 3.696, "10 hours a day. 100 minutes an hour. 100 seconds a minute."],
  ['v29', 117.74, 1.812, "It lasted less than two years."],
  ['v30', 120.55, 3.631, "So every time you check the time, you’re counting the Babylonian way."],
  ['v31', 125.68, 3.192, "4,000 years later, we still tell time in 60s."],
  ['v32', 129.87, 2.408, "So, the 3-digit number on every compass?"],
  ['v33', 135.48, 1.471, "360."],
  ['v34', 137.25, 6.336, "The degrees in a circle: six 60s, and close to the days in a year. Historians still debate which came first."],
  ['v35', 143.89, 3.962, "Your turn. If you could choose: 60 minutes or 100? Tell me in the comments."],
];
const CAP = VO.map(([id, s, d, txt], i) => {
  const nxt = i + 1 < VO.length ? VO[i + 1][1] - .2 : DUR;
  return { id, t0: s - .15, t1: Math.min(nxt, Math.max(s + d + .6, s + 1.85)), text: txt };
});
const CHAP = [[T.page1, '01 · counting in 60s'], [T.quiz, 'quick quiz'], [T.page2, '02 · twelve and twelve'], [T.page3, '03 · little parts'], [T.page4, '04 · the minute hand'], [T.page5, '05 · the rebellion'], [T.page6, '06 · today'], [T.page7, '07 · the answer']];
const EV = [];
const ev = (t, type, o = {}) => EV.push(Object.assign({ t: +t.toFixed(3), type }, o));
VO.forEach(([id, s]) => ev(s, 'vo', { id }));
// sound events: brush (paint-ins), pencil (hand notes), stamp, page, whoosh, tick (countdowns), answer, bed_room (one bed for the whole film)
for (const t of [T.page1, T.page2, T.page3, T.page4, T.page5, T.page6]) ev(t, 'page');
for (let i = 0; i < 6; i++) ev(T.count + i * BEAT, 'tick', { g: i % 2 ? .7 : 1 });
for (let i = 0; i < 5; i++) ev(T.count2 + i * BEAT, 'tick', { g: i % 2 ? .7 : 1 });
ev(T.reveal, 'answer');
ev(0, 'bed_room', { d: DUR });
window.EV = EV; window.VO = VO; window.CAP = CAP; window.T = T; window.CHAP = CHAP;
