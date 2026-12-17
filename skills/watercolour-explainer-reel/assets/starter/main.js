// ======================================================================================
// <FILM TITLE> — every scene is a pure function of t, painted on one sheet
// ======================================================================================
const STRAW = '#e8c98a', SAGE = '#a9b98a', ROSE = '#e6a990';
// ---------- sheet, page turns, chapter tab, big type, stamps (as in the time-zone film) ----------
function paper() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(PAPER_IMG, 0, 0); }
function pageTurn(t, t0, dur, drawNew) {
  const e = eio(seg(t, t0, t0 + dur)); if (e <= 0) return;
  const x = W * (1 - e);
  ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x + 1, H); ctx.clip(); ctx.translate(x * .25, 0); ctx.drawImage(PAPER_IMG, 0, 0); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x + 1, H); ctx.clip(); drawNew(); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (e < 1) {
    const g = ctx.createLinearGradient(x - 60, 0, x, 0); g.addColorStop(0, 'rgba(60,45,30,0)'); g.addColorStop(1, 'rgba(60,45,30,.22)'); ctx.fillStyle = g; ctx.fillRect(x - 60, 0, 60, H);
    const g2 = ctx.createLinearGradient(x, 0, x + 26, 0); g2.addColorStop(0, 'rgba(255,250,240,.6)'); g2.addColorStop(1, 'rgba(255,250,240,0)'); ctx.fillStyle = g2; ctx.fillRect(x, 0, 26, H);
  }
}
function drawChapter(t) {
  let cur = null, t0 = 0;
  for (const [tc, name] of CHAP) if (t >= tc + .3) { cur = name; t0 = tc + .3; }
  if (cur) hand('chap', cur, 60, 150, seg(t, t0, t0 + .8), { size: 40, col: INKB, w: 600, pass: true });
  const p = t / DUR; stroke(5, [[0, 92], [W * p, 92 + Math.sin(p * 9) * 2]], 7, ACC, { prof: 'even', nb: 0, a: .55, rough: .15 }, 1);
}
function bigNum(id, txt, x, y, size, a, o = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.font = `${o.it ? 'italic ' : ''}${o.w || 600} ${size}px "Cormorant Garamond"`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const w = ctx.measureText(txt).width; if (ctx.globalAlpha * a > .3) reg(id, txt, x - w / 2, y - size * .7, x + w / 2, y, o.pass);
  const sc = 1 + .25 * (1 - eo(seg(a, 0, 1)));
  ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(a);
  ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 26; ctx.fillStyle = rgba(o.col || INK, .92); ctx.fillText(txt, 0, 0); ctx.shadowBlur = 0; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
function stamp(id, txt, x, y, t, t0, o = {}) {
  if (t < t0) return; const k = seg(t, t0, t0 + .18), a = (o.a ?? 1) * clamp(k * 2); if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.06); const sc = 1 + .4 * (1 - eo(k)); ctx.scale(sc, sc);
  ctx.font = `500 ${o.size || 34}px "IBM Plex Mono"`; ctx.letterSpacing = '5px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + 44, h = (o.size || 34) + 30;
  ctx.globalAlpha *= a; reg(id, txt, x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  ctx.strokeStyle = rgba(ACC, .85); ctx.lineWidth = 4; ctx.setLineDash([26, 3, 40, 2]); ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 1.5; ctx.setLineDash([]); ctx.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);
  ctx.fillStyle = rgba(ACC, .88); ctx.fillText(txt, 0, 2);
  ctx.globalCompositeOperation = 'destination-out';
  withSeed(Math.round(x + y), () => { for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc(rnd(-w / 2, w / 2), rnd(-h / 2, h / 2), rnd(.6, 2.2), 0, 7); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill(); } });
  ctx.restore();
}
function arrowDown(x, y0, y1, p, col = INK) {
  if (p <= 0) return;
  stroke(31 + x, qcurve(x, y0, x, y1, 14, 10), 7, col, { prof: 'even', nb: 2, a: .85 }, seg(p, 0, .7));
  if (p > .7) arrowHead(x, y1, Math.PI / 2, 26, col, .9 * seg(p, .7, 1));
}
// a quiz countdown: vermilion ring drains, 3 · 2 · 1
function countdown(t, t0, t1, cx, cy, r) {
  if (t < t0 || t > t1 + .3) return;
  const p = seg(t, t0, t1), ca = seg(t, t0, t0 + .2) * (1 - seg(t, t1, t1 + .3));
  ctx.save(); ctx.globalAlpha *= ca; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); ctx.strokeStyle = rgba(ACC, .8); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  const n = 3 - Math.min(2, Math.floor(p * 3)), f = p * 3 % 1;
  bigNum('cd', String(n), cx, cy + r * .38, r * 1.05, ca * (f < .85 ? 1 : 1 - (f - .85) / .15), { col: ACC, pass: true });
  hand('pz', 'pause & guess', cx, cy + r + 52, ca, { size: 42, align: 'center', col: ACC, w: 600 });
}


// ---------- the tease card: N empty slots for the answer promised at the end ----------
// fill: array of 0..1 per slot (letters appear as the answer is revealed)
function drawTease(t, t0, y, title, sub, answer, fill = null) {
  const k = eo(seg(t, t0 + .1, t0 + .8)), dy = lerp(H, 0, k), n = answer.length;
  ctx.save(); ctx.translate(0, dy);
  ctx.fillStyle = '#f5eddd'; ctx.fillRect(104, y - 296, 880, 338);
  withSeed(41, () => {
    washPoly(ctx, [[100, y - 300], [980, y - 306], [988, y + 40], [92, y + 46]], '#f7f0e2', .95, 3, 3);
    for (const [x0, y0, x1, y1] of [[98, y - 302], [984, y - 304], [986, y + 42], [96, y + 44]].map((p, i, A) => [...p, ...A[(i + 1) % 4]])) drawS(ctx, mk(qcurve(x0, y0, x1, y1, rnd(-4, 4), 10), 7, ACC, { prof: 'even', nb: 3, a: .7 }));
  });
  serif('tz1', title, 540, y - 200, 1, { size: 64, it: false, w: 600 });
  serif('tz2', sub, 540, y - 138, 1, { size: 52 });
  const pitch = Math.min(78, 760 / n);
  for (let i = 0; i < n; i++) {
    const x = 540 + (i - (n - 1) / 2) * pitch;
    stroke(300 + i, [[x - pitch * .36, y - 24], [x + pitch * .36, y - 24]], 6, INK, { prof: 'even', nb: 0, a: .8 }, seg(t, t0 + .7 + i * .06, t0 + .9 + i * .06));
    if (fill && fill[i]) { ctx.save(); ctx.globalAlpha *= fill[i]; ctx.font = '500 54px "IBM Plex Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = rgba(ACC, .95); ctx.fillText(answer[i], x, y - 36); ctx.restore(); }
  }
  if (fill && fill[n - 1] > .3) reg('tzw', answer, 150, y - 90, 930, y - 30);
  ctx.restore();
}

// ======================================================================================
// SCENES — one function per chapter; each draws only from t. Replace these.
// ======================================================================================
function drawHook(t) {
  bigNum('h1', '<BIG CLAIM>', 540, 520, 150, seg(t, .6, 1.1));
  mono('h1l', '<SMALL LABEL>', 540, 590, seg(t, .9, 1.4), { align: 'center', size: 30, w: 500, sp: 8 });
  if (t > T.tease) drawTease(t, T.tease, 1320, '<the open question>', '<the constraint>', '<ANSWER>');
}
function drawCh1(t) {
  stamp('s1', '<STAMP · YEAR>', 540, 330, t, T.page1 + .9, { size: 36 });
  hand('n1', '<hand note>', 540, 1200, seg(t, T.page1 + 1.5, T.page1 + 2.3), { size: 46, align: 'center', col: ACC, w: 600 });
}
function drawQuiz(t) {
  stamp('qz', 'QUICK QUIZ', 540, 300, t, T.quiz + .3, { size: 38 });
  countdown(t, T.count, T.reveal, 540, 1080, 120);
}
function drawAnswer(t) {
  const fill = [...'<ANSWER>'].map((_, i) => seg(t, T.type + i * .11, T.type + i * .11 + .1));
  const out = 1 - seg(t, T.cta - .2, T.cta + .4);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    drawTease(t, T.page6 + .2, 1300, '<the open question>', '<the constraint>', '<ANSWER>', fill);
    countdown(t, T.count2, T.type, 540, 820, 66);
    ctx.restore();
  }
  if (t > T.cta) {
    serif('c1', '<question to the viewer>', 540, 880, seg(t, T.cta + .6, T.cta + 1.1), { size: 80, it: false, w: 600 });
    hand('c3', 'tell me in the comments', 540, 1110, seg(t, T.cta + 2.4, T.cta + 3.2), { size: 52, align: 'center', col: ACC, w: 600 });
    arrowDown(540, 1150, 1260, seg(t, T.cta + 3.0, T.cta + 3.8), ACC);
  }
}

// ---------- captions ----------
function drawCaptions(t) {
  for (const c of CAP) {
    if (t < c.t0 || t > c.t1) continue;
    const a = ss(seg(t, c.t0, c.t0 + .25)) * (1 - ss(seg(t, c.t1 - .35, c.t1)));
    let size = 48; ctx.font = `italic 500 ${size}px "Cormorant Garamond"`;
    let L = wrap(c.text, 900);
    while (Math.max(...L.map(l => ctx.measureText(l).width)) > 960 && size > 38) { size -= 2; ctx.font = `italic 500 ${size}px "Cormorant Garamond"`; L = wrap(c.text, 900); }
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = rgba(PAPER, .97); ctx.shadowBlur = 20; ctx.fillStyle = rgba(INK, .8 * a);
    const y0 = L.length === 1 ? 1482 : 1454;
    L.forEach((l, i) => { ctx.fillText(l, 540, y0 + i * size * 1.18); ctx.fillText(l, 540, y0 + i * size * 1.18); });
    ctx.restore();
  }
}

// ---------- the frame ----------
function render(t) {
  TXT = [];
  paper();
  const SC = [[0, drawHook], [T.page1, drawCh1], [T.quiz, drawQuiz], [T.page6, drawAnswer]];   // [start time, scene]
  let i = 0; while (i + 1 < SC.length && t >= SC[i + 1][0]) i++;
  const [ts, fn] = SC[i];
  if (i > 0 && t < ts + .7) { SC[i - 1][1](t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; pageTurn(t, ts, .7, () => fn(t)); }
  else fn(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  drawChapter(t);
  drawCaptions(t);
}
window.render = render;
window.TEXTS = t => { render(t); return TXT; };
// scene-driven sound events go here, from the same arrays the picture uses, e.g.  PRESSES.forEach(([, t0]) => ev(t0, "clack"));
(async () => {
  ctx = document.getElementById('c').getContext('2d');
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['italic 500 48px "Cormorant Garamond"', '500 48px "Cormorant Garamond"', '600 48px "Cormorant Garamond"', '500 40px Caveat', '600 40px Caveat', '400 26px "IBM Plex Mono"', '500 26px "IBM Plex Mono"'].map(f => document.fonts.load(f, 'Abc 0123456789')));
  // build sprites / pigment canvases here, once
  window.READY = true;
})();
