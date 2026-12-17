// ---------- one timeline: tempo, scene times, voice lines, sound events (read by the page, events.mjs and mix.py) ----------
const BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4;
const DUR = 124; window.DUR = DUR;
const T = {
  ghost: 3.3, tease: 5.9, page1: 11.0, piano: 15.6, bars: 18.9, jam: 24.2, shuffle: 27.4, tele: 31.0, y1878: 36.3,
  page2: 40.8, merge: 43.6, burst: 47.0, lock: 50.4, quiz: 55.4, count: 58.3, reveal: 61.9,
  page3: 65.2, studies: 71.3, stew: 75.2, page4: 80.4, qwertz: 85.9, page5: 91.6, hush: 99.7, won: 101.0,
  page6: 104.4, count2: 107.2, type: 110.2, legend: 111.8, cta: 116.2,
};
const VO = [
  ['v01', 0.5, 2.535, "Your keyboard is over 150 years old."],
  ['v02', 3.4, 2.061, "And it was never designed for your fingers."],
  ['v03', 6.0, 4.531, "There’s a 10-letter word you can type using only the top row. Guess it before the end."],
  ['v04', 11.5, 3.967, "In 1868, Christopher Latham Sholes patented a typewriter."],
  ['v05', 15.9, 2.819, "Its keys were in alphabetical order, like a piano."],
  ['v06', 19.2, 3.115, "Press a key, and a metal arm swings up and strikes the paper."],
  ['v07', 22.8, 3.834, "Type two neighbouring letters too fast, and their arms collide and jam."],
  ['v08', 27.6, 2.989, "So the letters were shuffled, pulling common pairs apart."],
  ['v09', 31.1, 4.903, "That’s the popular story. Some historians say telegraph operators shaped the layout too."],
  ['v10', 36.5, 3.789, "By 1878, it looked almost like the keyboard you’re using now."],
  ['v11', 41.3, 5.31, "In 1893, five big typewriter makers merged, and QWERTY became the standard."],
  ['v12', 47.1, 2.896, "Schools taught it. Offices bought it. Everyone learned it."],
  ['v13', 50.5, 4.491, "Economists call this lock-in. Once everyone uses it, switching costs too much."],
  ['v14', 55.6, 2.51, "Quick quiz. Why do F and J have little bumps?"],
  ['v15', 62.1, 2.499, "So your index fingers find home, without looking."],
  ['v16', 65.7, 5.299, "In 1936, August Dvorak patented a rival, with every vowel on the home row."],
  ['v17', 71.4, 3.434, "Was it faster? Studies still disagree. And it never caught on."],
  ['v18', 75.3, 4.512, "Meanwhile on QWERTY, a word like “stewardesses” is typed with the left hand alone."],
  ['v19', 80.9, 4.614, "And not everyone types QWERTY. France and Belgium use AZERTY."],
  ['v20', 86.0, 5.121, "Germany uses QWERTZ, because Z is far more common in German than Y."],
  ['v21', 92.1, 3.305, "Today, nothing can jam. Your phone has no metal arms."],
  ['v22', 95.9, 3.633, "Yet most of us still tap a layout made for a 19th-century machine."],
  ['v23', 101.1, 2.778, "Not the perfect design. Just the one that won first."],
  ['v24', 104.9, 2.101, "So, the 10-letter word on the top row?"],
  ['v25', 110.4, 0.904, "TYPEWRITER."],
  ['v26', 111.9, 3.754, "Legend says salesmen used it to show off. Nobody’s proven it."],
  ['v27', 116.3, 4.372, "Now look down. What are the first 6 letters on your keyboard? Tell me in the comments."],
];
const CAP = VO.map(([id, s, d, txt], i) => {
  const nxt = i + 1 < VO.length ? VO[i + 1][1] - .2 : DUR;
  return { id, t0: s - .15, t1: Math.min(nxt, Math.max(s + d + .6, s + 1.85)), text: txt };
});
const CHAP = [[T.page1, '01 · the machine'], [T.page2, '02 · how it won'], [T.quiz, 'quick quiz'], [T.page3, '03 · the rival'], [T.page4, '04 · around the world'], [T.page5, '05 · today'], [T.page6, '06 · the answer']];
const EV = [];
const ev = (t, type, o = {}) => EV.push(Object.assign({ t: +t.toFixed(3), type }, o));
VO.forEach(([id, s]) => ev(s, 'vo', { id }));
// strokes of the brush as things are painted in
[[.1, .9, -.2], [T.piano, 1.6, .2], [T.bars + .1, .7, 0], [T.shuffle + .2, .6, 0], [T.lock, .8, 0], [T.quiz + .2, .8, .1], [65.6, .8, -.2], [66.8, 1.0, .2],
 [T.stew, .8, 0], [81.0, .8, -.2], [83.4, .8, 0], [86.8, .8, .2], [92.0, .8, 0], [104.7, .8, 0], [T.cta + .3, .8, 0]].forEach(([t, d, pan]) => ev(t, 'brush', { d, pan }));
[12.4, 16.6, 25.0, 30.0, 32.2, 37.1, 42.0, 53.0, 62.5, 69.0, 72.3, 76.0, 82.0, 85.0, 89.0, 94.0, 113.0, T.cta + 2.4].forEach(t => ev(t, 'pencil', { d: .7 }));
for (const t of [11.9, T.jam + .25, T.y1878 + .3, T.merge + 1.3, T.quiz + .3, T.legend + .2]) ev(t, 'stamp');
for (const t of [T.tease + .1, T.page1, T.page2, T.page3, T.page4, T.page5, T.page6]) ev(t, 'page');
ev(T.jam, 'jam'); ev(T.lock + 1.4, 'lock');
ev(T.shuffle + .9, 'whoosh', { d: 2.0 }); ev(T.merge, 'whoosh', { d: 1.4 }); ev(84.3, 'whoosh', { d: .8 }); ev(87.7, 'whoosh', { d: .8 }); ev(T.ghost, 'whoosh', { d: 1.0 });
// the telegraph key: the same Morse pattern the lever draws (period 3 / 2.2 s)
for (let k = 0; k < 8; k++) for (const [a, b] of [[.2, .5], [1.0, 1.8], [2.1, 2.4]]) {
  const t0 = (k * 3 + a) / 2.2; if (t0 > T.tele + .4 && t0 < T.y1878 - .3) ev(t0, 'beep', { d: (b - a) / 2.2 });
}
for (let i = 0; i < 6; i++) ev(49.2 + i * .15, 'pop', { pan: -.6 + i * .24 });
for (let i = 0; i < 4; i++) ev(96.6 + i * .2, 'tap');
// quiz countdowns: nothing but the clock
for (let i = 0; i < 6; i++) ev(T.count + i * BEAT, 'tick', { g: i % 2 ? .7 : 1 });
for (let i = 0; i < 5; i++) ev(T.count2 + i * BEAT, 'tick', { g: i % 2 ? .7 : 1 });
ev(T.reveal, 'answer');
ev(0, 'bed_room', { d: DUR });
window.EV = EV; window.VO = VO; window.CAP = CAP; window.T = T; window.CHAP = CHAP;
