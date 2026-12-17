// ---------- one timeline: tempo, scene times, voice lines, sound events (read by the page, events.mjs and mix.py) ----------
// Fill VO from voices/dur.json after TTS, then place scene times T around the voice. Keep mix.py's T/TQ in sync.
const BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4;
const DUR = 124; window.DUR = DUR;
const T = {
  tease: 5.9, page1: 11.0, page2: 40.8, quiz: 55.4, count: 58.3, reveal: 61.9, page3: 65.2, page4: 80.4, page5: 91.6,
  hush: 99.7, won: 101.0, page6: 104.4, count2: 107.2, type: 110.2, cta: 116.2,
};
const VO = [
  // [id, start s, duration s (from voices/dur.json), caption text]
  ['v01', 0.5, 2.5, "<Bold claim about the viewer's own world.>"],
];
const CAP = VO.map(([id, s, d, txt], i) => {
  const nxt = i + 1 < VO.length ? VO[i + 1][1] - .2 : DUR;
  return { id, t0: s - .15, t1: Math.min(nxt, Math.max(s + d + .6, s + 1.85)), text: txt };
});
const CHAP = [[T.page1, '01 · <chapter>'], [T.page2, '02 · <chapter>'], [T.quiz, 'quick quiz'], [T.page3, '03 · <chapter>'], [T.page6, '06 · the answer']];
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
