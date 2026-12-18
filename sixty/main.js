// ======================================================================================
// Why Are There 60 Minutes in an Hour? — every scene is a pure function of t, painted on one sheet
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
// SCENES — one function per chapter; each draws only from t
// ======================================================================================
const CLAY = '#c9a27a', CLAYD = '#8a6544', NIGHT = '#4c5a86', FACE = '#f6eedd';
const V = id => VO.find(v => v[0] === id)[1];                       // a voice line's start time
let TAB;                                                            // clay tablet sprite

// ---------- shared pieces ----------
const circlePts = (x, y, r, n = 48) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r]);
// a painted clock face. o: hours (12/10), ticks (60/100), h (hour position in hours), m (minutes), noMin, noHour, lit(i)→0..1, nums, a, seed
function clockFace(x, y, r, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  const hours = o.hours || 12, n = o.ticks || 60, seed = o.seed || 900;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = FACE; ctx.fill();
  withSeed(seed, () => washPoly(ctx, circlePts(x, y, r * 1.01, 40), o.tint || '#efe1c2', .5, 3, 3));
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= .4; ctx.drawImage(PAPER_IMG, x - r - 200, y - r - 200); ctx.restore();
  stroke(seed + 1, circlePts(x, y, r, 64), Math.max(5, r * .03), INK, { prof: 'even', nb: 2, a: .85, rough: .12 }, o.draw ?? 1);
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const g = -Math.PI / 2 + i / n * Math.PI * 2, major = i % (n / hours) === 0, lit = o.lit ? o.lit(i) : 0;
    const r0 = r * (major ? .83 : .9), r1 = r * .95;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(g) * r0, y + Math.sin(g) * r0); ctx.lineTo(x + Math.cos(g) * r1, y + Math.sin(g) * r1);
    ctx.strokeStyle = lit > 0 ? rgba(mixc(INK, ACC, lit), .95) : rgba(INK, major ? .85 : .5); ctx.lineWidth = (major ? r * .022 : r * .009) * (1 + lit * .8); ctx.stroke();
  }
  if (o.nums !== false) {
    ctx.font = `600 ${Math.round(r * .16)}px "Cormorant Garamond"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba(INK, .88);
    for (let h = 1; h <= hours; h++) { const g = -Math.PI / 2 + h / hours * Math.PI * 2; ctx.fillText(String(h), x + Math.cos(g) * r * .69, y + Math.sin(g) * r * .69 + r * .01); }
  }
  const hand = (ang, L, w, col) => { ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * L * .15, y - Math.sin(ang) * L * .15); ctx.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  if (!o.noHour) hand(-Math.PI / 2 + (o.h ?? 10) / hours * Math.PI * 2, r * .5, r * .045, rgba(INK, .92));
  if (!o.noMin) { ctx.save(); ctx.globalAlpha *= o.minA ?? 1; hand(-Math.PI / 2 + (o.m ?? 10) / n * Math.PI * 2, r * .78, r * .028, rgba(o.minCol || INK, .92)); ctx.restore(); }
  ctx.beginPath(); ctx.arc(x, y, r * .04, 0, 7); ctx.fillStyle = rgba(INK, .95); ctx.fill();
  ctx.restore();
}
// cuneiform marks, pressed into clay: 'v' = vertical wedge (1), 'c' = corner wedge (10)
function wedge(x, y, s, kind, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  const P = new Path2D();
  if (kind === 'v') { P.moveTo(-s * .32, -s * .5); P.lineTo(s * .32, -s * .5); P.lineTo(s * .07, -s * .18); P.lineTo(s * .05, s * .5); P.lineTo(-s * .05, s * .5); P.lineTo(-s * .07, -s * .18); P.closePath(); }
  else { P.moveTo(-s * .42, 0); P.lineTo(s * .3, -s * .36); P.lineTo(s * .06, 0); P.lineTo(s * .3, s * .36); P.closePath(); }
  ctx.save(); ctx.translate(3, 3); ctx.fillStyle = 'rgba(250,232,200,.55)'; ctx.fill(P); ctx.restore();   // lit rim
  ctx.fillStyle = 'rgba(78,52,32,.86)'; ctx.fill(P);
  ctx.restore();
}
// a number 1..59 in cuneiform; p: how many marks are pressed so far (0..1). Returns the width.
function cune(n, x, y, s, p = 1, a = 1) {
  const tens = Math.floor(n / 10), units = n % 10, tot = tens + units, shown = Math.ceil(clamp(p) * tot - 1e-6);
  const tc = Math.ceil(tens / 3), uc = Math.ceil(units / 3), gap = s * .55, w = (tc + uc) * gap + (tc && uc ? gap * .3 : 0);
  let k = 0, x0 = x - w / 2 + gap / 2;
  for (let i = 0; i < tens; i++, k++) { const c = Math.floor(i / 3), r = i % 3; if (k < shown) wedge(x0 + c * gap, y + (r - (Math.min(3, tens) - 1) / 2) * s * .62, s * .9, 'c', a); }
  x0 += tc * gap + (tc && uc ? gap * .3 : 0);
  for (let i = 0; i < units; i++, k++) { const c = Math.floor(i / 3), r = i % 3; if (k < shown) wedge(x0 + c * gap, y + (r - (Math.min(3, units) - 1) / 2) * s * .62, s * .9, 'v', a); }
  return w;
}
function buildTablet() {
  TAB = newCanvas(820, 580); const c = TAB.getContext('2d');
  withSeed(71, () => {
    const pts = []; for (let i = 0; i < 40; i++) { const g = i / 40 * Math.PI * 2, cx = Math.cos(g), cy = Math.sin(g); pts.push([410 + Math.sign(cx) * Math.abs(cx) ** .35 * 395 + rnd(-4, 4), 290 + Math.sign(cy) * Math.abs(cy) ** .35 * 270 + rnd(-4, 4)]); }
    washPoly(c, pts, CLAY, .98, 4, 3);
    for (let i = 0; i < 40; i++) washPoly(c, circlePts(rnd(40, 780), rnd(40, 540), rnd(20, 90), 12), pick([CLAYD, '#d9b88e', '#b48a62']), rnd(.05, .12), 2, 6);
    c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, 580); g.addColorStop(0, 'rgba(255,240,215,.25)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(70,40,20,.3)'); c.fillStyle = g; c.fillRect(0, 0, 820, 580);
  });
}
function drawTablet(x, y, sc, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(TAB, x - 410 * sc, y - 290 * sc, 820 * sc, 580 * sc); ctx.restore(); }
function strike(id, x0, y0, x1, y1, p) { stroke(id, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 6], [x1, y1]], 9, ACC, { prof: 'even', nb: 2, a: .9 }, p); }
function chip(txt, x, y, w, h, a, o = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= ss(a); const sc = lerp(.85, 1, eo(clamp(a))); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * .28); ctx.fillStyle = rgba(o.fill || STRAW, o.fa ?? .8); ctx.fill();
  ctx.strokeStyle = rgba(o.ring ? ACC : INK, o.ring ? .9 : .5); ctx.lineWidth = o.ring ? 4 : 2.5; ctx.stroke();
  ctx.font = `${o.w || 600} ${o.size || Math.round(h * .5)}px ${o.font || '"Cormorant Garamond"'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba(o.col || INK, .92); ctx.fillText(txt, 0, h * .03);
  ctx.restore(); if (a > .5) reg('chip' + txt + x, txt, x - w / 2, y - h / 2, x + w / 2, y + h / 2, o.pass);
}

// ======================================================================================
// HOOK (0 – 13.2)
// ======================================================================================
function drawHook(t) {
  const tz = seg(t, T.tease, T.tease + .8);
  clockFace(540, 760, 240, { a: ss(seg(t, .1, .9)), draw: seg(t, .1, 1.2), m: (t * 9) % 60, h: 10 + t * .15 });
  bigNum('h60', '60', 540, 410, 200, seg(t, .7, 1.2));
  mono('h60l', 'MINUTES IN EVERY HOUR', 540, 470, seg(t, 1.0, 1.5), { align: 'center', size: 28, w: 500, sp: 6 });
  const k = 1 - seg(t, 5.8, 6.2);
  if (k > 0) {
    ctx.save(); ctx.globalAlpha *= k;
    bigNum('h100', '100?', 270, 1170, 110, seg(t, 3.6, 3.9), { pass: true }); strike(401, 170, 1150, 380, 1120, seg(t, 4.0, 4.3));
    bigNum('h10', '10?', 810, 1170, 110, seg(t, 4.4, 4.7), { pass: true }); strike(402, 730, 1150, 900, 1120, seg(t, 4.8, 5.1));
    ctx.restore();
  }
  if (t > 5.9) {
    drawTablet(540, 1150, .36, seg(t, 5.9, 6.4) * (1 - tz));
    hand('thx', 'thank the Babylonians', 540, 1290, seg(t, 6.1, 6.8) * (1 - tz), { size: 50, align: 'center', col: ACC, w: 600, pass: true });
  }
  if (t > T.tease) drawTease(t, T.tease, 1320, 'A 3-digit number', 'on every compass, from Babylon', '360');
}

// ======================================================================================
// 01 · COUNTING IN 60s (13.2 – 51.9)
// ======================================================================================
const SCRIBE = Array.from({ length: 34 }, (_, i) => { RNG = mulberry(500 + i); return [rnd(-300, 300), rnd(-180, 180), pick(['v', 'v', 'c']), rnd(22, 34)]; });
function drawCount(t) {
  // the clay tablet, and a scribe's lines of marks
  const tabOut = 1 - seg(t, T.hand - .2, T.hand + .3);
  if (tabOut > 0) {
    ctx.save(); ctx.globalAlpha = tabOut;
    const tx = 540, ty = 640;
    drawTablet(tx, ty, 1, seg(t, T.page1 + .3, T.page1 + 1.1));
    mono('mes', 'MESOPOTAMIA · SUMER → BABYLON', 540, 300, seg(t, V('v05') + 1.2, V('v05') + 1.8), { align: 'center', size: 26, w: 500, sp: 4 });
    const scr = 1 - seg(t, T.wedges - .3, T.wedges + .1);
    SCRIBE.forEach(([dx, dy, kd, s], i) => { const t0 = V('v06') + .3 + i * .07; wedge(tx + dx, ty + dy, s, kd, seg(t, t0, t0 + .05) * scr); });
    // a reed stylus following the marks
    if (t > V('v06') && t < T.wedges) { const i = clamp(Math.floor((t - V('v06') - .3) / .07), 0, SCRIBE.length - 1), [dx, dy] = SCRIBE[i];
      stroke(510, [[tx + dx + 10, ty + dy - 10], [tx + dx + 160, ty + dy - 260]], 14, '#b49a64', { prof: 'even', nb: 1, a: .9 }, 1); }
    hand('reed', 'pressed with a reed', 540, 1010, seg(t, V('v06') + .6, V('v06') + 1.3) * scr, { size: 44, align: 'center', col: INKB, w: 600 });
    // two marks: 1 and 10
    if (t > T.wedges) {
      const b = 1 - seg(t, V('v08') - .1, V('v08') + .3);
      wedge(390, 620, 150, 'v', seg(t, T.wedges + .2, T.wedges + .4) * b); wedge(700, 620, 150, 'c', seg(t, T.wedges + 1.3, T.wedges + 1.5) * b);
      bigNum('w1', '1', 390, 1000, 120, seg(t, T.wedges + .4, T.wedges + .8) * b, { pass: true }); bigNum('w10', '10', 690, 1000, 120, seg(t, T.wedges + 1.5, T.wedges + 1.9) * b, { pass: true });
      // 59, then a new column: 60
      if (t > V('v08')) {
        const v8 = V('v08'), n60 = seg(t, v8 + 2.6, v8 + 3.0), wf = 1 - seg(t, T.why - .2, T.why + .2);
        ctx.save(); ctx.globalAlpha *= wf;
        cune(59, 540, 560, 64, seg(t, v8, v8 + 1.4), 1 - n60);
        bigNum('w59', '59', 540, 1000, 120, seg(t, v8 + 1.0, v8 + 1.4) * (1 - n60), { pass: true });
        if (n60 > 0) {
          wedge(420, 560, 90, 'v', n60);
          ctx.save(); ctx.globalAlpha *= n60; ctx.setLineDash([10, 10]); ctx.strokeStyle = rgba(INK, .5); ctx.lineWidth = 3; ctx.strokeRect(560, 480, 160, 160); ctx.setLineDash([]); ctx.restore();
          mono('c60', '1 SIXTY  ·  0 ONES', 540, 760, n60, { align: 'center', size: 28, w: 500, sp: 3, pass: true });
          bigNum('w60', '= 60', 540, 1000, 120, seg(t, v8 + 3.0, v8 + 3.4));
        }
        ctx.restore();
      }
    }
    if (t > T.why) { bigNum('why', '?', 540, 760, 360, seg(t, T.why, T.why + .4) * .9, { col: ACC, pass: true }); hand('nk', 'nobody knows for sure', 540, 1060, seg(t, T.why + .1, T.why + .8), { size: 48, align: 'center', w: 600, pass: true }); }
    ctx.restore();
  }
  if (t > T.hand - .2 && t < T.split + .5) drawHands(t, 1 - seg(t, T.split, T.split + .5));
  if (t > T.split) drawDots(t);
}

// ---------- the finger-counting theory ----------
const SKIN = '#e6bfa0';
// a hand seen palm-on, fingers up. Returns phalanx centres [finger 0 = index … 3 = little][0 = tip … 2 = base]
function palm(x, y, s, mirror, o = {}) {
  ctx.save(); ctx.translate(x, y); if (mirror) ctx.scale(-1, 1);
  const P = [], fw = s * .2, xs = [-.36, -.12, .12, .36].map(v => v * s), lens = [.62, .7, .66, .52].map(v => v * s);
  withSeed(mirror ? 81 : 82, () => {
    washPoly(ctx, [[-s * .48, -s * .05], [s * .48, -s * .05], [s * .44, s * .55], [s * .2, s * .78], [-s * .25, s * .78], [-s * .46, s * .5]], SKIN, .95, 3, 2);
    for (let f = 0; f < 4; f++) {
      const up = o.up === undefined ? 1 : (f < o.up ? 1 : .35), L = lens[f] * up, x0 = xs[3 - f] * (mirror ? -1 : 1) * (mirror ? -1 : 1);
      const fx = xs[f];
      ctx.beginPath(); ctx.roundRect(fx - fw / 2, -L, fw, L + s * .05, fw / 2); ctx.fillStyle = rgba(SKIN, .95); ctx.fill();
      ctx.strokeStyle = rgba('#9a6e52', .5); ctx.lineWidth = 2.5; ctx.stroke();
      const ph = [];
      for (let k = 0; k < 3; k++) {
        const cy = -L + L * (k + .5) / 3; ph.push([fx, cy]);
        if (k) { ctx.beginPath(); ctx.moveTo(fx - fw * .32, -L + L * k / 3); ctx.lineTo(fx + fw * .32, -L + L * k / 3); ctx.strokeStyle = rgba('#9a6e52', .6); ctx.lineWidth = 2; ctx.stroke(); }
      }
      P.push(ph);
    }
    // the thumb
    ctx.save(); ctx.translate(-s * .45, s * .3); ctx.rotate(o.thumbAng ?? -.7); ctx.beginPath(); ctx.roundRect(-fw / 2, -s * .5, fw, s * .55, fw / 2); ctx.fillStyle = rgba(SKIN, .95); ctx.fill(); ctx.strokeStyle = rgba('#9a6e52', .5); ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  });
  ctx.restore();
  return P.map(ph => ph.map(([px, py]) => [x + (mirror ? -px : px), y + py]));
}
function drawHands(t, a) {
  if (a <= 0) return;
  const h0 = T.hand, k = seg(t, h0, h0 + .5);
  ctx.save(); ctx.globalAlpha *= a * ss(k);
  // count: 12 bones once, slowly; then the next four dozens quickly
  const c1 = h0 + .9, step1 = .28, n1 = Math.floor((t - c1) / step1) + 1;
  const c2 = c1 + 12 * step1 + .3, step2 = .1;
  let count = t < c1 ? 0 : t < c2 ? Math.min(12, n1) : Math.min(60, 12 + Math.floor((t - c2) / step2) + 1);
  const dozens = Math.floor(count / 12), bone = count % 12 || (count ? 12 : 0);
  const L = palm(330, 900, 330, false, {}), R = palm(760, 900, 330, true, { up: Math.min(5, dozens) });
  // the thumb's tip on the current bone
  if (count > 0) {
    const b = (bone - 1), [px, py] = L[Math.floor(b / 3)][b % 3];
    ctx.beginPath(); ctx.arc(px, py, 22, 0, 7); ctx.fillStyle = rgba(ACC, .35); ctx.fill(); ctx.strokeStyle = rgba(ACC, .9); ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < Math.min(bone, 12); i++) { const [qx, qy] = L[Math.floor(i / 3)][i % 3]; ctx.beginPath(); ctx.arc(qx, qy, 7, 0, 7); ctx.fillStyle = rgba(ACC, .7); ctx.fill(); }
  }
  ctx.restore();
  stamp('thr', 'THEORY', 540, 330, t, h0 + .4, { size: 34, a });
  mono('cnt', String(Math.max(count, 0)).padStart(2, '0'), 540, 470, a * seg(t, c1 - .2, c1), { align: 'center', size: 70, w: 500, sp: 2, pass: true });
  hand('b12', '12 finger bones', 330, 1270, a * seg(t, c1 + .4, c1 + 1.1), { size: 42, align: 'center', col: INKB, w: 600 });
  hand('d5', '× 5 dozens', 760, 1270, a * seg(t, c2 + .6, c2 + 1.3), { size: 42, align: 'center', col: INKB, w: 600 });
}

// ---------- 60 dots, splitting every way ----------
const GROUPS = [[1, 1, 1, 10], [2, 2, 1, 5], [3, 3, 1, 4], [4, 2, 2, 5], [5, 5, 1, 3], [6, 3, 2, 5], [10, 5, 2, 3], [12, 4, 3, 5]];   // [groups, cluster cols, cluster rows, dot cols]
function dotLayout(gi) {
  const [g, cc, cr, dc] = GROUPS[gi], m = 60 / g, dr = Math.ceil(m / dc), p = g >= 10 ? 34 : 40, gap = g >= 10 ? 44 : 60;
  const cw = (dc - 1) * p, ch = (dr - 1) * p, W2 = cc * cw + (cc - 1) * gap, H2 = cr * ch + (cr - 1) * gap;
  return Array.from({ length: 60 }, (_, i) => { const c = Math.floor(i / m), j = i % m; return [540 - W2 / 2 + (c % cc) * (cw + gap) + (j % dc) * p, 690 - H2 / 2 + Math.floor(c / cc) * (ch + gap) + Math.floor(j / dc) * p, c]; });
}
const SPLIT_T = i => V('v12') + .15 + (i - 1) * .44;                   // halves, thirds, … twelfths as they're spoken
const DOTCOL = [STRAW, SAGE, ROSE, '#9fb4c4'];
function drawDots(t) {
  const a = seg(t, T.split, T.split + .5) * (1 - seg(t, T.hundred, T.hundred + .4));
  if (a > 0) {
    let gi = 0; for (let i = 1; i < GROUPS.length; i++) if (t > SPLIT_T(i)) gi = i;
    const prev = dotLayout(Math.max(0, gi - 1)), cur = dotLayout(gi), k = gi ? eio(seg(t, SPLIT_T(gi), SPLIT_T(gi) + .3)) : 1;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 60; i++) {
      const app = seg(t, T.split + .2 + i * .012, T.split + .35 + i * .012); if (app <= 0) continue;
      const x = lerp(prev[i][0], cur[i][0], k), y = lerp(prev[i][1], cur[i][1], k);
      ctx.beginPath(); ctx.arc(x, y, 14 * ss(app), 0, 7); ctx.fillStyle = rgba(gi ? DOTCOL[cur[i][2] % 4] : STRAW, .95); ctx.fill(); ctx.strokeStyle = rgba(INK, .55); ctx.lineWidth = 1.8; ctx.stroke();
    }
    const g = GROUPS[gi][0];
    if (gi) { bigNum('sp' + gi, `60 ÷ ${g} = ${60 / g}`, 540, 1120, 92, seg(t, SPLIT_T(gi), SPLIT_T(gi) + .15), { pass: true }); }
    else bigNum('sp0', '60', 540, 1120, 92, seg(t, T.split + .5, T.split + .9));
    hand('nl', 'no leftovers', 540, 1240, seg(t, SPLIT_T(7) + .3, SPLIT_T(7) + .9), { size: 46, align: 'center', col: ACC, w: 600, pass: true });
    ctx.restore();
  }
  // 100 into thirds: one dot left over
  if (t > T.hundred) {
    const b = seg(t, T.hundred, T.hundred + .5) * (1 - seg(t, T.quiz - .1, T.quiz + .3)), sp = eio(seg(t, T.hundred + 1.6, T.hundred + 2.4));
    ctx.save(); ctx.globalAlpha *= b;
    for (let i = 0; i < 100; i++) {
      const gx = 540 - 9 * 11 + (i % 10) * 22, gy = 470 + Math.floor(i / 10) * 22;
      let x = gx, y = gy, col = '#d8cbb0';
      if (i < 99) { const gr = Math.floor(i / 33), j = i % 33; x = lerp(gx, 540 + (gr - 1) * 220 + (j % 3 - 1) * 22, sp); y = lerp(gy, 440 + Math.floor(j / 3) * 22, sp); col = sp > .5 ? DOTCOL[gr] : col; }
      else { x = lerp(gx, 540, sp); y = lerp(gy, 760, sp); col = sp > .5 ? ACC : col; }
      ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fillStyle = rgba(col, .95); ctx.fill(); ctx.strokeStyle = rgba(INK, .45); ctx.lineWidth = 1.5; ctx.stroke();
    }
    if (sp > .9) { ctx.beginPath(); ctx.arc(540, 760, 20, 0, 7); ctx.strokeStyle = rgba(ACC, .9); ctx.lineWidth = 4; ctx.stroke(); hand('lo', 'one left over', 640, 762, seg(t, T.hundred + 2.5, T.hundred + 3.1), { size: 40, col: ACC, w: 600, pass: true }); }
    bigNum('h3', '100 ÷ 3 = 33.333…', 540, 960, 84, seg(t, T.hundred + 2.4, T.hundred + 2.8), { pass: true });
    ctx.restore();
  }
}

// ======================================================================================
// QUICK QUIZ (51.9 – 61.6)
// ======================================================================================
const DIV60 = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60], DIV100 = [1, 2, 4, 5, 10, 20, 25, 50, 100];
function drawQuiz(t) {
  stamp('qz', 'QUICK QUIZ', 540, 300, t, T.quiz + .3, { size: 38 });
  const rv = seg(t, T.reveal, T.reveal + .4);
  serif('qq', 'How many whole numbers', 540, 470, seg(t, T.quiz + .8, T.quiz + 1.2) * (1 - rv), { size: 62, it: false, w: 600 });
  serif('qq2', 'divide 60 exactly?', 540, 550, seg(t, T.quiz + 1.2, T.quiz + 1.6) * (1 - rv), { size: 62, it: false, w: 600 });
  bigNum('q?', '?', 540, 820, 220, seg(t, T.quiz + 1.6, T.quiz + 2.0) * (1 - seg(t, T.count, T.count + .3)), { col: ACC, pass: true });
  countdown(t, T.count, T.reveal, 540, 820, 130);
  if (t > T.reveal) {
    bigNum('q12', '12', 540, 560, 210, rv, { col: ACC });
    DIV60.forEach((d, i) => chip(String(d), 540 + (i % 6 - 2.5) * 150, 700 + Math.floor(i / 6) * 110, 128, 88, seg(t, T.reveal + .2 + i * .06, T.reveal + .5 + i * .06), { pass: true }));
    mono('d100', '100 → ONLY 9', 540, 980, seg(t, V('v15') + .6, V('v15') + 1.0), { align: 'center', size: 30, w: 500, sp: 4 });
    DIV100.forEach((d, i) => chip(String(d), 540 + (i - 4) * 104, 1070, 92, 64, seg(t, V('v15') + 1.0 + i * .04, V('v15') + 1.3 + i * .04), { fill: '#d8cbb0', size: 30, pass: true }));
  }
}

// ======================================================================================
// 02 · TWELVE AND TWELVE (61.6 – 79.3)
// ======================================================================================
const STARS = Array.from({ length: 12 }, (_, i) => [175 + i * 66, 360 + Math.sin(i / 11 * Math.PI) * -40 + 40]);
function drawEgypt(t) {
  const out = 1 - seg(t, T.seasons - .1, T.seasons + .3);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    // the night: twelve stars rising one after another
    const nk = seg(t, T.page2 + .3, T.page2 + 1.1);
    withSeed(91, () => washPoly(ctx, [[90, 250], [990, 244], [994, 690], [86, 696]], NIGHT, .95 * nk, 4, 4));
    withSeed(92, () => washPoly(ctx, [[86, 640], [994, 636], [994, 696], [86, 696]], '#2c3350', .9 * nk, 2, 2));
    STARS.forEach(([x, y], i) => {
      const t0 = T.decans + .4 + i * .3, r = seg(t, t0, t0 + .6); if (r <= 0) return;
      const yy = lerp(650, y, eo(r));
      ctx.save(); ctx.globalAlpha *= r; ctx.fillStyle = 'rgba(250,240,210,.95)'; ctx.beginPath();
      for (let k = 0; k < 10; k++) { const g = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 6 : 15; ctx.lineTo(x + Math.cos(g) * rr, yy + Math.sin(g) * rr); }
      ctx.fill(); ctx.font = '500 22px "IBM Plex Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(240,230,205,.85)'; ctx.fillText(String(i + 1), x, 674); ctx.restore();
    });
    if (nk > .5) reg('nstars', '1 2 3 … 12', 150, 660, 930, 690, true);
    mono('egy', 'ANCIENT EGYPT', 540, 205, seg(t, V('v16') + .3, V('v16') + .8), { align: 'center', size: 28, w: 500, sp: 6 });
    hand('n12', '12 night hours', 540, 760, seg(t, T.decans + 3.0, T.decans + 3.8), { size: 46, align: 'center', col: INKB, w: 600 });
    // the day: a sundial in twelve
    const sd = seg(t, T.sundial, T.sundial + .8);
    if (sd > 0) {
      const cx = 540, cy = 1240, r = 300;
      ctx.save(); ctx.globalAlpha *= ss(sd);
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#f3e3bd'; ctx.fill();
      withSeed(93, () => washPoly(ctx, [[cx - r, cy], ...Array.from({ length: 25 }, (_, i) => [cx - Math.cos(i / 24 * Math.PI) * r, cy - Math.sin(i / 24 * Math.PI) * r])], '#e7c98a', .5, 3, 2));
      ctx.strokeStyle = rgba(INK, .65); ctx.lineWidth = 3;
      for (let i = 0; i <= 12; i++) { const g = Math.PI + i / 12 * Math.PI; ctx.beginPath(); ctx.moveTo(cx + Math.cos(g) * 40, cy + Math.sin(g) * 40); ctx.lineTo(cx + Math.cos(g) * r, cy + Math.sin(g) * r); ctx.stroke(); }
      ctx.font = '600 30px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.fillStyle = rgba(INK, .85);
      for (let i = 0; i < 12; i++) { const g = Math.PI + (i + .5) / 12 * Math.PI; ctx.fillText(String(i + 1), cx + Math.cos(g) * (r - 34), cy + Math.sin(g) * (r - 34) + 10); }
      const sh = Math.PI + seg(t, T.sundial + .5, T.seasons) * Math.PI;                // the shadow sweeps
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sh - .05) * r * .9, cy + Math.sin(sh - .05) * r * .9); ctx.lineTo(cx + Math.cos(sh + .05) * r * .9, cy + Math.sin(sh + .05) * r * .9); ctx.closePath(); ctx.fillStyle = 'rgba(60,50,40,.45)'; ctx.fill();
      ctx.restore();
      reg('dial', '1 … 12', cx - r, cy - r, cx + r, cy, true);
      hand('d12', '12 day hours', 540, 1300, seg(t, T.sundial + 1.0, T.sundial + 1.7), { size: 46, align: 'center', col: INKB, w: 600 });
    }
    const sum = seg(t, V('v18') + 2.1, V('v18') + 2.5);
    if (sum > 0) { ctx.fillStyle = rgba(PAPER, .75 * sum); ctx.fillRect(140, 810, 800, 150); bigNum('s24', '12 + 12 = 24', 540, 920, 110, sum); }
    ctx.restore();
  }
  // seasonal hours: a long summer day and a short winter day, each cut into 12
  if (t > T.seasons) {
    const a = seg(t, T.seasons, T.seasons + .5);
    [['summer day', 860, 560, STRAW], ['winter day', 500, 900, '#9fb4c4']].forEach(([lab, w, y, col], j) => {
      const k = seg(t, T.seasons + .2 + j * .6, T.seasons + 1.0 + j * .6); if (k <= 0) return;
      ctx.save(); ctx.globalAlpha *= a;
      const x0 = 540 - w / 2;
      withSeed(95 + j, () => washPoly(ctx, [[x0, y - 34], [x0 + w * eo(k), y - 36], [x0 + w * eo(k), y + 34], [x0, y + 36]], col, .9, 3, 2));
      ctx.strokeStyle = rgba(INK, .6); ctx.lineWidth = 2.5;
      for (let i = 0; i <= 12; i++) { if (i / 12 > eo(k) + .01) break; ctx.beginPath(); ctx.moveTo(x0 + w * i / 12, y - 36); ctx.lineTo(x0 + w * i / 12, y + 36); ctx.stroke(); }
      // the sun icon
      ctx.beginPath(); ctx.arc(x0 - 50, y, 22, 0, 7); ctx.fillStyle = rgba('#e2b65a', .9 * k); ctx.fill();
      const ring = seg(t, V('v19') + 2.6 + j * .4, V('v19') + 3.0 + j * .4);
      if (ring > 0) { ctx.strokeStyle = rgba(ACC, .9 * ring); ctx.lineWidth = 5; ctx.strokeRect(x0 + 2, y - 44, w / 12 - 4, 88); }
      ctx.restore();
      hand('sl' + j, lab, 540, y - 80, a * seg(t, T.seasons + .6 + j * .6, T.seasons + 1.3 + j * .6), { size: 44, align: 'center', col: INKB, w: 600 });
      if (ring > 0) hand('sh' + j, j ? '1 hour (short)' : '1 hour (long)', x0 + w / 24, y + 80, ring * a, { size: 38, align: 'center', col: ACC, w: 600 });
    });
    mono('tmp', 'SEASONAL HOURS', 540, 1120, a * seg(t, T.seasons + 1.4, T.seasons + 1.9), { align: 'center', size: 30, w: 500, sp: 6 });
  }
}

// ======================================================================================
// 03 · LITTLE PARTS (79.3 – 99.5)
// ======================================================================================
function drawGreek(t) {
  const out = 1 - seg(t, T.zoom - .3, T.zoom + .2);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    const cx = 540, cy = 690, r = 300;
    for (let i = 0; i < 24; i++) {
      const k = seg(t, T.page3 + .5 + i * .07, T.page3 + .8 + i * .07); if (k <= 0) continue;
      const g0 = -Math.PI / 2 + i / 24 * Math.PI * 2, g1 = g0 + Math.PI * 2 / 24;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r * lerp(.8, 1, eo(k)), g0, g1); ctx.closePath();
      ctx.fillStyle = rgba(i % 2 ? SAGE : STRAW, .85 * k); ctx.fill(); ctx.strokeStyle = rgba(INK, .5 * k); ctx.lineWidth = 2; ctx.stroke();
      const gm = (g0 + g1) / 2; ctx.font = '600 26px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba(INK, .85 * k); ctx.fillText(String(i + 1), cx + Math.cos(gm) * (r + 28), cy + Math.sin(gm) * (r + 28));
    }
    if (t > T.page3 + 1) reg('ring', '1 … 24', cx - r, cy - r, cx + r, cy + r, true);
    ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 7); ctx.fillStyle = rgba(FACE, .97 * seg(t, T.page3 + .5, T.page3 + 1)); ctx.fill();
    const gk = seg(t, T.greek, T.greek + .5);
    bigNum('e24', '24', cx, cy + 34, 100, seg(t, T.page3 + 2.0, T.page3 + 2.4) * (1 - gk));
    if (gk > 0) { wedge(cx, cy - 10, 100, 'v', gk); mono('w60b', '= 60', cx, cy + 66, gk, { align: 'center', size: 26, w: 500, sp: 2, pass: true }); }
    stamp('hip', 'HIPPARCHUS · 2ND CENTURY BC', 540, 1130, t, V('v20') + 2.0, { size: 30 });
    hand('eq', '24 equal hours', 540, 1250, seg(t, V('v20') + 3.0, V('v20') + 3.7) * (1 - gk), { size: 46, align: 'center', col: ACC, w: 600 });
    hand('gm', 'Greek maths, in Babylonian 60s', 540, 1250, gk * seg(t, T.greek + .6, T.greek + 1.3), { size: 46, align: 'center', col: ACC, w: 600, pass: true });
    ctx.restore();
  }
  if (t > T.zoom) {
    const a = seg(t, T.zoom, T.zoom + .5);
    const bar = (y, k, col, seed, hi) => {
      withSeed(seed, () => washPoly(ctx, [[90, y - 36], [90 + 900 * eo(k), y - 38], [90 + 900 * eo(k), y + 36], [90, y + 38]], col, .9, 3, 2));
      ctx.strokeStyle = rgba(INK, .6);
      for (let i = 0; i <= 60; i++) { if (i / 60 > eo(k) + .005) break; ctx.lineWidth = i % 10 ? 1.5 : 3; ctx.beginPath(); ctx.moveTo(90 + i * 15, y - (i % 10 ? 18 : 36)); ctx.lineTo(90 + i * 15, y + (i % 10 ? 18 : 36)); ctx.stroke(); }
      if (hi > 0) { ctx.strokeStyle = rgba(ACC, .95 * hi); ctx.lineWidth = 4; ctx.strokeRect(90 + 27 * 15, y - 46, 15, 92); }
    };
    ctx.save(); ctx.globalAlpha *= a;
    const z = V('v22');
    hand('deg', '1 degree', 540, 400, seg(t, z + .2, z + .9), { size: 46, align: 'center', w: 600 });
    bar(470, seg(t, z + .3, z + 1.3), STRAW, 101, seg(t, z + 2.0, z + 2.3));
    mono('x60a', '÷ 60', 940, 400, seg(t, z + 1.3, z + 1.7), { align: 'center', size: 30, w: 500, sp: 2 });
    const gz = seg(t, z + 2.3, z + 2.9);
    if (gz > 0) {
      ctx.strokeStyle = rgba(ACC, .55 * gz); ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(90 + 27 * 15, 516); ctx.lineTo(90, 822); ctx.moveTo(90 + 28 * 15, 516); ctx.lineTo(990, 822); ctx.stroke(); ctx.setLineDash([]);
      bar(860, seg(t, z + 2.7, z + 3.7), SAGE, 102, 0);
      mono('x60b', '÷ 60 again', 880, 950, seg(t, z + 3.4, z + 3.8), { align: 'center', size: 26, w: 500, sp: 2 });
    }
    const m1 = V('v23'), m2 = m1 + 2.6;
    mono('lat1', 'PARS MINUTA PRIMA', 300, 1060, seg(t, m1 + .2, m1 + .8), { align: 'center', size: 26, w: 500, sp: 2 });
    hand('min', '→ minute', 300, 1130, seg(t, m1 + 1.0, m1 + 1.7), { size: 52, align: 'center', col: ACC, w: 600 });
    mono('lat2', 'PARS MINUTA SECUNDA', 790, 1060, seg(t, m2, m2 + .6), { align: 'center', size: 26, w: 500, sp: 2 });
    hand('sec', '→ second', 790, 1130, seg(t, m2 + .8, m2 + 1.5), { size: 52, align: 'center', col: ACC, w: 600 });
    stamp('pto', 'PTOLEMY · 2ND CENTURY AD', 540, 290, t, z + .6, { size: 28 });
    ctx.restore();
  }
}

// ======================================================================================
// 04 · THE MINUTE HAND (99.5 – 109.3)
// ======================================================================================
function drawPendulum(t) {
  const pk = seg(t, T.pendulum, T.pendulum + .8), cx = 540, cy = 520;
  if (pk > 0) {                                                       // a long-case clock grows around the face
    ctx.save(); ctx.globalAlpha *= pk;
    withSeed(111, () => { washPoly(ctx, [[330, 280], [750, 280], [750, 1330], [330, 1330]], '#8a6a4a', .95, 3, 2); washPoly(ctx, [[400, 800], [680, 800], [680, 1270], [400, 1270]], '#3f3328', .9, 3, 2); });
    const sw = Math.sin((t - T.pendulum) * Math.PI / .6) * .2 * pk, L = 380;
    const bx = cx + Math.sin(sw) * L, by = 820 + Math.cos(sw) * L;
    ctx.strokeStyle = 'rgba(201,165,106,.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, 820); ctx.lineTo(bx, by); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx, by, 44, 0, 7); ctx.fillStyle = 'rgba(214,176,98,.97)'; ctx.fill(); ctx.strokeStyle = 'rgba(120,90,40,.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  const ma = seg(t, V('v26') + 2.6, V('v26') + 3.2);
  clockFace(cx, cy, 220, { a: seg(t, T.page4 + .3, T.page4 + 1.0), draw: seg(t, T.page4 + .3, T.page4 + 1.4), h: 10.2 + (t - T.page4) * .05, noMin: ma <= 0, minA: ma, minCol: ACC, m: 12 + (t - V('v26') - 2.6) * 6, seed: 930 });
  hand('one', 'just an hour hand', 540, 840, seg(t, V('v24') + 1.3, V('v24') + 2.0) * (1 - pk), { size: 48, align: 'center', col: INKB, w: 600 });
  stamp('p56', '1656', 900, 860, t, V('v26') + 1.0, { size: 44, rot: -.06 });
  hand('pdl', 'the pendulum', 900, 960, seg(t, V('v26') + 1.4, V('v26') + 2.1), { size: 42, align: 'center', col: INKB, w: 600 });
  if (ma > 0) hand('mh', 'a minute hand', 860, 330, seg(t, V('v26') + 3.0, V('v26') + 3.7), { size: 44, align: 'center', col: ACC, w: 600 });
}

// ======================================================================================
// 05 · THE REBELLION (109.3 – 120.1)
// ======================================================================================
function drawFrance(t) {
  clockFace(540, 640, 300, { hours: 10, ticks: 100, a: seg(t, T.page5 + .3, T.page5 + 1), draw: seg(t, T.page5 + .3, T.page5 + 1.5), h: 4.2, m: 30 + (t - T.page5) * 4, seed: 940, tint: '#e9dcc8' });
  stamp('fr', 'FRANCE · 1793', 540, 285, t, V('v27') + .6, { size: 34 });
  [['10 hours a day', 0], ['100 minutes an hour', 1.15], ['100 seconds a minute', 2.4]].forEach(([s, d], i) => chip(s, 540, 1030 + i * 90, 560, 70, seg(t, T.decimal + .2 + d, T.decimal + .5 + d) * (1 - seg(t, T.page6 - .2, T.page6)), { size: 36, fill: '#e2d4ea', pass: false }));
  stamp('ab', 'ABANDONED · 1795', 560, 660, t, T.fail + .5, { size: 44, rot: -.12 });
}

// ======================================================================================
// 06 · TODAY (120.1 – 129.4)
// ======================================================================================
function drawToday(t) {
  const w = seg(t, T.won, T.won + .6);
  clockFace(540, 700, 330, { a: seg(t, T.page6 + .3, T.page6 + 1) * (1 - .55 * w), draw: seg(t, T.page6 + .3, T.page6 + 1.5), h: 10 + (t - T.page6) * .02, m: 9 + (t - T.page6) * .3, seed: 950, lit: i => seg(t, T.page6 + 1.2 + i * .035, T.page6 + 1.4 + i * .035) });
  mono('m60', '60 MINUTES · 60 SECONDS', 540, 1120, seg(t, T.page6 + 2.9, T.page6 + 3.4) * (1 - w), { align: 'center', size: 30, w: 500, sp: 4 });
  if (w > 0) {
    serif('wn1', '4,000 years later,', 540, 1130, w, { size: 72, it: false, w: 600 });
    serif('wn2', 'we still tell time in 60s.', 540, 1220, seg(t, T.won + .9, T.won + 1.4), { size: 66 });
  }
}

// ======================================================================================
// 07 · THE ANSWER (129.4 – end)
// ======================================================================================
function compass(x, y, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = FACE; ctx.fill(); ctx.strokeStyle = rgba(INK, .7); ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 4; i++) { const g = i * Math.PI / 2 - Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(g) * r * .8, y + Math.sin(g) * r * .8); ctx.lineTo(x + Math.cos(g + .35) * r * .15, y + Math.sin(g + .35) * r * .15); ctx.lineTo(x + Math.cos(g - .35) * r * .15, y + Math.sin(g - .35) * r * .15); ctx.closePath(); ctx.fillStyle = rgba(i ? INKB : ACC, .85); ctx.fill(); }
  ctx.font = '500 30px "IBM Plex Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba(INK, .85);
  ['N', 'E', 'S', 'W'].forEach((c, i) => { const g = i * Math.PI / 2 - Math.PI / 2; ctx.fillText(c, x + Math.cos(g) * r * .92, y + Math.sin(g) * r * .92); });
  ctx.restore();
}
function drawAnswer(t) {
  const out = 1 - seg(t, T.legend, T.legend + .5);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    compass(540, 520, 190, seg(t, T.page7 + .3, T.page7 + 1.0));
    const fill = [...'360'].map((_, i) => seg(t, T.type + i * .18, T.type + i * .18 + .12));
    drawTease(t, T.page7 + .2, 1320, 'A 3-digit number', 'on every compass, from Babylon', '360', fill);
    countdown(t, T.count2, T.type, 540, 860, 66);
    ctx.restore();
  }
  if (t > T.legend) {
    const a = seg(t, T.legend, T.legend + .5) * (1 - seg(t, T.cta - .2, T.cta + .3)), cx = 540, cy = 640, r = 290;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 6; i++) {
      const k = seg(t, T.legend + .3 + i * .25, T.legend + .6 + i * .25); if (k <= 0) continue;
      const g0 = -Math.PI / 2 + i * Math.PI / 3, g1 = g0 + Math.PI / 3 * eo(k);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, g0, g1); ctx.closePath(); ctx.fillStyle = rgba(DOTCOL[i % 4], .85); ctx.fill(); ctx.strokeStyle = rgba(INK, .6); ctx.lineWidth = 3; ctx.stroke();
      const gm = g0 + Math.PI / 6; ctx.font = '600 44px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba(INK, .9 * seg(k, .6, 1)); ctx.fillText('60°', cx + Math.cos(gm) * r * .66, cy + Math.sin(gm) * r * .66);
    }
    if (t > T.legend + 1) reg('six', '60° × 6', cx - r, cy - r, cx + r, cy + r, true);
    ctx.beginPath(); ctx.arc(cx, cy, 105, 0, 7); ctx.fillStyle = rgba(FACE, .97); ctx.fill();
    bigNum('a360', '360°', cx, cy + 30, 86, seg(t, T.legend + .2, T.legend + .6), { col: ACC });
    mono('6x60', '6 × 60 = 360', 540, 1030, seg(t, V('v34') + 1.6, V('v34') + 2.1), { align: 'center', size: 34, w: 500, sp: 3 });
    hand('365', '~365 days in a year', 540, 1110, seg(t, V('v34') + 2.4, V('v34') + 3.1), { size: 46, align: 'center', col: INKB, w: 600 });
    hand('deb', 'which came first? still debated', 540, 1190, seg(t, V('v34') + 3.4, V('v34') + 4.1), { size: 44, align: 'center', col: ACC, w: 600, pass: true });
    ctx.restore();
  }
  if (t > T.cta) {
    serif('c0', 'If you could choose…', 540, 460, seg(t, T.cta + .3, T.cta + .8), { size: 70 });
    chip('60 minutes', 300, 680, 380, 150, seg(t, T.cta + 1.4, T.cta + 1.8), { size: 60, fill: STRAW });
    hand('or', 'or', 540, 680, seg(t, T.cta + 1.8, T.cta + 2.2), { size: 56, align: 'center', col: INKB, w: 600 });
    chip('100 minutes', 780, 680, 380, 150, seg(t, T.cta + 2.0, T.cta + 2.4), { size: 60, fill: '#e2d4ea' });
    hand('c3', 'tell me in the comments', 540, 980, seg(t, V('v35') + 2.4, V('v35') + 3.2), { size: 54, align: 'center', col: ACC, w: 600 });
    arrowDown(540, 1030, 1250, seg(t, V('v35') + 3.0, V('v35') + 3.8), ACC);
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
  const SC = [[0, drawHook], [T.page1, drawCount], [T.quiz, drawQuiz], [T.page2, drawEgypt], [T.page3, drawGreek], [T.page4, drawPendulum], [T.page5, drawFrance], [T.page6, drawToday], [T.page7, drawAnswer]];   // [start time, scene]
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
// ---------- sound events that follow the picture ----------
for (let s = .4; s < 7.4; s += 1) ev(s, 'tick', { g: .45 });                                        // the hook clock
SCRIBE.forEach((_, i) => ev(V('v06') + .3 + i * .07, 'tap', { g: .5 }));                           // reed on clay
ev(T.wedges + .2, 'tap'); ev(T.wedges + 1.3, 'tap');
for (let i = 0; i < 14; i++) ev(V('v08') + i * 1.4 / 14, 'tap', { g: .6 }); ev(V('v08') + 2.6, 'tap');
for (let i = 1; i < 8; i++) ev(SPLIT_T(i), 'pop', { pan: -.5 + i * .14 });
ev(T.hundred + 1.6, 'whoosh', { d: .9 }); ev(T.hundred + 2.5, 'buzz');
for (let i = 0; i < 12; i++) ev(T.decans + .4 + i * .3, 'twinkle', { pan: -.6 + i * .11 });
for (let i = 0; i < 9; i++) ev(T.pendulum + .3 + i * .6, 'tock', { g: i % 2 ? .7 : 1 });
for (const t of [T.hand + .4, V('v20') + 2.0, V('v22') + .6, V('v26') + 1.0, V('v27') + .6, T.fail + .5, T.quiz + .3]) ev(t, 'stamp');
for (const t of [T.tease + .1, T.page1, T.quiz, T.page2, T.page3, T.page4, T.page5, T.page6, T.page7]) ev(t, 'page');
[[.1, .9], [T.page1 + .3, .8], [T.split + .2, .8], [T.page2 + .3, .9], [T.sundial, .8], [T.seasons + .2, 1.2], [T.page3 + .5, 1.8], [T.zoom + .3, 1.0], [V('v22') + 2.7, 1.0],
 [T.page4 + .3, 1.0], [T.pendulum, .8], [T.page5 + .3, 1.2], [T.page6 + .3, 1.2], [T.page7 + .3, .7], [T.legend + .3, 1.6], [T.cta + 1.4, .8]].forEach(([t, d]) => ev(t, 'brush', { d, pan: 0 }));
[V('v06') + .9, T.why + .4, T.hand + 1.3, T.decans + 3.0, T.sundial + 1.0, T.seasons + .6, V('v20') + 3.0, V('v23') + 1.0, V('v23') + 3.4, V('v24') + 2.3, V('v34') + 2.4, V('v35') + 2.4].forEach(t => ev(t, 'pencil', { d: .7 }));
for (let i = 0; i < 3; i++) ev(T.type + i * .18, 'tap');
ev(T.type + .5, 'answer');
(async () => {
  ctx = document.getElementById('c').getContext('2d');
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['italic 500 48px "Cormorant Garamond"', '500 48px "Cormorant Garamond"', '600 48px "Cormorant Garamond"', '500 40px Caveat', '600 40px Caveat', '400 26px "IBM Plex Mono"', '500 26px "IBM Plex Mono"'].map(f => document.fonts.load(f, 'Abc 0123456789')));
  buildTablet();
  window.READY = true;
})();
