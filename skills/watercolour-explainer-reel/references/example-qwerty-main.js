// ======================================================================================
// Why Is Your Keyboard QWERTY? — every scene is a pure function of t, painted on one sheet
// ======================================================================================
const BLUE = '#45577a', KEYC = '#f1e6cc', SAGE = '#a9b98a', STRAW = '#e8c98a', BODY = '#3d4a44';
let TW_SPR, TELE, PIG;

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

// ---------- keyboards ----------
const LAY = {
  qwerty: ['QWERTYUIOP', 'ASDFGHJKL;', 'ZXCVBNM,./'],
  dvorak: ["',.PYFGCRL", 'AOEUIDHTNS', ';QJKXBMWVZ'],
};
const ROWOFF = [0, .25, .75];
const LEFT = new Set('QWERTASDFGZXCVB'.split(''));
// slot (row, col) → screen position for a keyboard K {cx, cy, kw}
function slotXY(K, r, c) { const p = K.kw * 1.1; return [K.cx + (c - 4.5 + ROWOFF[r] - .33) * p, K.cy + (r - 1) * p]; }
// the alphabetical arrangement (1868-style, simplified) on the same 26 letter slots, for the shuffle
const LETTER_SLOTS = []; LAY.qwerty.forEach((row, r) => [...row].forEach((ch, c) => { if (/[A-Z]/.test(ch)) LETTER_SLOTS.push([r, c, ch]); }));
const ABC_AT = {}; LETTER_SLOTS.forEach(([r, c], i) => { ABC_AT[String.fromCharCode(65 + i)] = [r, c]; });
const QW_AT = {}; LETTER_SLOTS.forEach(([r, c, ch]) => { QW_AT[ch] = [r, c]; });
function keyPath(x, y, s) { const P = new Path2D(); P.roundRect(x - s / 2, y - s / 2, s, s, s * .16); return P; }
// one painted key
function drawKey(ch, x, y, s, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  const pr = o.press || 0, yy = y + pr * s * .06, sc = (o.sc ?? 1);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, yy); ctx.scale(sc, sc); ctx.translate(-x, -yy);
  const P = keyPath(x, yy, s);
  ctx.fillStyle = rgba(o.base || KEYC, .95); ctx.fill(P);
  if (o.tint) { ctx.fillStyle = rgba(o.tint, o.tintA ?? .6); ctx.fill(P); }
  if (pr > 0) { ctx.fillStyle = rgba('#7d6a55', .28 * pr); ctx.fill(P); }
  // lower lip: the key's side, a darker wash
  ctx.save(); ctx.clip(P); ctx.fillStyle = rgba('#6e5a46', .16); ctx.fillRect(x - s / 2, yy + s * .3, s, s * .2); ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = rgba(INK, .55); ctx.lineWidth = Math.max(1.5, s * .028); ctx.stroke(P);
  ctx.save(); ctx.translate(1.6, 1.2); ctx.strokeStyle = rgba(INK, .16); ctx.lineWidth = Math.max(1, s * .02); ctx.stroke(P); ctx.restore();
  if (o.ring) { ctx.save(); ctx.globalAlpha *= o.ring; ctx.strokeStyle = rgba(ACC, .9); ctx.lineWidth = Math.max(3, s * .06); const R = keyPath(x, yy, s + 12); ctx.stroke(R); ctx.restore(); }
  if (ch) {
    ctx.font = `500 ${Math.round(s * (ch.length > 1 ? .3 : .44))}px "IBM Plex Mono"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba(o.col || INK, .9); ctx.fillText(ch, x, yy + s * .02);
  }
  if (o.bump) { ctx.lineCap = 'round'; ctx.strokeStyle = rgba(INK, .75 * o.bump); ctx.lineWidth = Math.max(3, s * .05); ctx.beginPath(); ctx.moveTo(x - s * .14, yy + s * .3); ctx.lineTo(x + s * .14, yy + s * .3); ctx.stroke(); }
  ctx.restore();
}
// a whole keyboard; o.key(ch, r, c) → per-key options; o.at(ch, r, c) → override position; p = paint-in progress
function drawKeyboard(K, rows, p, o = {}) {
  const keys = [];
  rows.forEach((row, r) => [...row].forEach((ch, c) => { const [x, y] = o.at ? o.at(ch, r, c) : slotXY(K, r, c); keys.push([ch, r, c, x, y]); }));
  const N = keys.length;
  keys.forEach(([ch, r, c, x, y], i) => {
    const k = seg(p, (r * 10 + c) / 30 * .7, (r * 10 + c) / 30 * .7 + .3); if (k <= 0) return;
    const ko = o.key ? o.key(ch, r, c) || {} : {};
    drawKey(o.hideLetters ? '' : ch, x, y, K.kw, { ...ko, a: (ko.a ?? 1) * ss(k), sc: (ko.sc ?? 1) * lerp(.82, 1, eo(k)) });
  });
  // pigment granulation over the keys
  if (p > .3 && !o.noPig) {
    const U = new Path2D(); keys.forEach(([, , , x, y]) => U.addPath(keyPath(x, y, K.kw)));
    ctx.save(); ctx.clip(U); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= .55 * seg(p, .3, 1); ctx.drawImage(PIG, K.cx - 1200, K.cy - 1200); ctx.restore();
  }
}
function buildPigment() {
  PIG = newCanvas(2400, 2400); const c = PIG.getContext('2d');
  withSeed(77, () => {
    for (let i = 0; i < 9000; i++) { const x = rnd(0, 2400), y = rnd(0, 2400), d = rnd(0, Math.PI * 2), L = rnd(10, 34);
      drawS(c, mk(qcurve(x, y, x + Math.cos(d) * L, y + Math.sin(d) * L * .6, rnd(-4, 4), 5), rnd(6, 16), pick(['#7d6a55', '#8a7660', '#6e6456', '#94826a']), { prof: 'leaf', nb: 0, a: rnd(.05, .12), rough: .35 })); }
  });
}

// ---------- the typewriter (front view), built once ----------
function buildTypewriter() {
  TW_SPR = newCanvas(760, 620); const c = TW_SPR.getContext('2d');
  withSeed(61, () => {
    washPoly(c, [[150, 60], [610, 60], [610, 240], [150, 240]], '#f5ecd8', .95, 3, 2);                          // paper
    washPoly(c, [[70, 230], [690, 230], [690, 290], [70, 290]], '#2f3a35', .95, 3, 2);                           // platen
    for (const x of [50, 710]) { c.beginPath(); c.arc(x, 260, 32, 0, 7); c.fillStyle = 'rgba(47,58,53,.9)'; c.fill(); }
    washPoly(c, [[90, 290], [670, 290], [740, 560], [20, 560]], BODY, .95, 3, 3);                                // body
    c.save(); c.globalAlpha = .55; c.beginPath(); c.ellipse(380, 330, 210, 70, 0, 0, Math.PI); c.strokeStyle = '#c9a56a'; c.lineWidth = 5; c.stroke(); c.restore();
    for (let i = 0; i < 24; i++) { const a = Math.PI * (i + .5) / 24; c.beginPath(); c.moveTo(380 + Math.cos(a) * 200, 330 + Math.sin(a) * 66); c.lineTo(380 + Math.cos(a) * 120, 315 + Math.sin(a) * 26); c.strokeStyle = 'rgba(201,165,106,.6)'; c.lineWidth = 3; c.stroke(); }
    // round keys, three rows
    [[10, 430, 0], [10, 478, 14], [9, 526, 30]].forEach(([n, y, off]) => { for (let i = 0; i < n; i++) { const x = 125 + off + i * 56; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fillStyle = 'rgba(245,236,216,.95)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(30,30,30,.8)'; c.stroke(); } });
    washPoly(c, [[20, 560], [740, 560], [730, 600], [30, 600]], '#26302c', .9, 2, 1);
    drawS(c, mk(qcurve(80, 300, 30, 400, -8, 8), 6, '#c9a56a', { prof: 'even', nb: 0, a: .7 }));                 // carriage lever
  });
  TELE = newCanvas(560, 260); const k = TELE.getContext('2d');
  withSeed(62, () => {
    washPoly(k, [[20, 200], [540, 200], [520, 250], [40, 250]], '#8a6a4a', .95, 3, 2);
    washPoly(k, [[120, 170], [200, 170], [200, 200], [120, 200]], '#b08a4a', .9, 2, 1);
    washPoly(k, [[380, 175], [430, 175], [430, 200], [380, 200]], '#b08a4a', .9, 2, 1);
  });
}
function drawTelegraph(x, y, t, p) {
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha *= ss(p);
  ctx.drawImage(TELE, x - 280, y - 200);
  // the lever taps out Morse: · — ·
  const ph = (t * 2.2) % 3, down = (ph > .2 && ph < .5) || (ph > 1.0 && ph < 1.8) || (ph > 2.1 && ph < 2.4) ? 1 : 0;
  const ang = -.08 + down * .06, px = x - 120, py = y - 60;
  ctx.translate(px, py); ctx.rotate(ang);
  washPoly(ctx, [[-60, -10], [300, -10], [300, 10], [-60, 10]], '#a8874f', .95, 2, 1);
  ctx.beginPath(); ctx.arc(300, -24, 34, 0, 7); ctx.fillStyle = 'rgba(43,37,32,.9)'; ctx.fill();
  ctx.restore();
  // the marks it sends, drifting out to the right
  const marks = [[0, .25], [.4, 1.0], [1.6, 1.85], [2.4, 3.1], [3.4, 3.65]];
  marks.forEach(([a, b], i) => { const xx = x + 300 + a * 60 - ((t * 40) % 60); if (xx > W - 60) return; stroke(140 + i, [[xx, y - 150], [x + 300 + b * 60 - ((t * 40) % 60), y - 150]], 14, INK, { prof: 'even', nb: 0, a: .8 }, 1); });
}

// ---------- the typebar basket (front view) ----------
const PT = [540, 700], BR = 470;                                   // printing point, basket radius
function barPivot(i) { const a = Math.PI * (.86 - .72 * i / 25); return [PT[0] + Math.cos(a) * BR, PT[1] + Math.sin(a) * BR * .9]; }
// s: 0 = at rest, 1 = striking the paper; jam: both bars stop short and cross
function drawBar(i, s, o = {}) {
  const [px, py] = barPivot(i), dx = PT[0] - px, dy = PT[1] - py, L = Math.hypot(dx, dy);
  const rest = [px + dx / L * 150, py + dy / L * 150], tgt = o.jamTo || PT;
  const tip = [lerp(rest[0], tgt[0], s), lerp(rest[1], tgt[1], s)];
  stroke(200 + i, [[px, py], [(px + tip[0]) / 2, (py + tip[1]) / 2 - 6 * s], tip], 9, o.col || '#5a5246', { prof: 'even', nb: 0, a: .9, rough: .08 }, 1);
  ctx.beginPath(); ctx.arc(tip[0], tip[1], 9, 0, 7); ctx.fillStyle = rgba(o.col || '#5a5246', .95); ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fillStyle = rgba(INK, .8); ctx.fill();
}
const strike = (t, t0) => { const u = (t - t0) / .32; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** .7; };

// ======================================================================================
// HOOK (0 – 11)
// ======================================================================================
const K_HOOK = { cx: 540, cy: 760, kw: 80 };
const HOOK_TYPE = [...'QWERTY'].map((ch, i) => [ch, .9 + i * .18]);
function drawHook(t) {
  const ghost = ss(seg(t, T.ghost, T.ghost + .8)), tz = seg(t, T.tease, T.tease + .8);
  // the typewriter it was made for, painted in behind
  if (ghost > 0) { ctx.save(); ctx.globalAlpha = ghost * (1 - .5 * tz); ctx.drawImage(TW_SPR, 540 - 380, 390); ctx.restore(); hand('mf', 'made for this', 830, 360, seg(t, T.ghost + .4, T.ghost + 1.2) * (1 - tz), { size: 46, col: ACC, w: 600, align: 'center' }); }
  const kb = 1 - ghost;
  const K = { ...K_HOOK, cy: lerp(760, 1180, ghost), kw: lerp(80, 70, ghost) };
  ctx.save(); ctx.globalAlpha = lerp(1, .9, ghost);
  drawKeyboard(K, LAY.qwerty, seg(t, .1, 1.0), { key: (ch, r) => { const h = HOOK_TYPE.find(q => q[0] === ch); const pr = h ? strike(t, h[1]) : 0; return { press: pr, tint: h && t > h[1] ? (r === 0 ? STRAW : null) : (tz > 0 && r === 0 ? STRAW : null), ring: h && t > h[1] ? 1 - ghost : (tz > 0 && r === 0 ? tz : 0) }; } });
  ctx.restore();
  bigNum('h150', '150+', 540, 450, 220, seg(t, 1.1, 1.6) * kb);
  mono('h150l', 'YEARS OLD', 540, 510, seg(t, 1.4, 1.9) * kb, { align: 'center', size: 30, w: 500, sp: 8 });
  if (t > T.tease) drawTease(t, T.tease, 1320);
}
// the tease card: ten empty slots for the top-row word
function drawTease(t, t0, y, fill = null) {
  const k = eo(seg(t, t0 + .1, t0 + .8)), dy = lerp(H, 0, k);
  ctx.save(); ctx.translate(0, dy);
  ctx.fillStyle = '#f5eddd'; ctx.fillRect(104, y - 296, 880, 338);
  withSeed(41, () => {
    washPoly(ctx, [[100, y - 300], [980, y - 306], [988, y + 40], [92, y + 46]], '#f7f0e2', .95, 3, 3);
    for (const [x0, y0, x1, y1] of [[98, y - 302], [984, y - 304], [986, y + 42], [96, y + 44]].map((p, i, A) => [...p, ...A[(i + 1) % 4]])) drawS(ctx, mk(qcurve(x0, y0, x1, y1, rnd(-4, 4), 10), 7, ACC, { prof: 'even', nb: 3, a: .7 }));
  });
  serif('tz1', 'A 10-letter word', 540, y - 200, 1, { size: 64, it: false, w: 600 });
  serif('tz2', 'using only the top row', 540, y - 138, 1, { size: 52 });
  for (let i = 0; i < 10; i++) {
    const x = 540 + (i - 4.5) * 78;
    stroke(300 + i, [[x - 28, y - 24], [x + 28, y - 24]], 6, INK, { prof: 'even', nb: 0, a: .8 }, seg(t, t0 + .7 + i * .06, t0 + .9 + i * .06));
    if (fill && fill[i]) { const a = fill[i]; ctx.save(); ctx.globalAlpha *= a; ctx.font = '500 54px "IBM Plex Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = rgba(ACC, .95); ctx.fillText('TYPEWRITER'[i], x, y - 36); ctx.restore(); }
  }
  if (fill && fill[9] > .3) reg('tzw', 'TYPEWRITER', 150, y - 90, 930, y - 30);
  ctx.restore();
}

// ======================================================================================
// 01 · THE MACHINE (11 – 40.8)
// ======================================================================================
const K_MAIN = { cx: 540, cy: 860, kw: 80 };
function drawMachine(t) {
  // Sholes, 1868
  if (t < T.bars + .6) {
    const out = 1 - seg(t, T.bars, T.bars + .6);
    ctx.save(); ctx.globalAlpha = out;
    stamp('pat', 'PATENT · 1868', 540, 330, t, 11.9, { size: 36 });
    hand('sh', 'Christopher Latham Sholes', 540, 450, seg(t, 12.4, 13.6), { size: 52, align: 'center', w: 600 });
    const tw = seg(t, 12.0, 12.8) * (1 - seg(t, T.piano - .3, T.piano + .2));
    if (tw > 0) { ctx.save(); ctx.globalAlpha *= ss(tw); ctx.translate(540, 870); ctx.scale(1.15, 1.15); ctx.drawImage(TW_SPR, -380, -310); ctx.restore();
      hand('tw', 'a typewriter', 540, 1290, seg(t, 12.9, 13.7) * (1 - seg(t, T.piano - .3, T.piano)), { size: 44, align: 'center', col: ACC, w: 600 }); }
    // alphabetical, like a piano (simplified drawing)
    const pk = seg(t, T.piano, T.piano + 1.6);
    if (pk > 0) {
      const x0 = 115, wk = 65, y = 820;
      for (let i = 0; i < 13; i++) {                              // lower row: A–M, white keys
        const k = seg(pk, i / 26, i / 26 + .3); if (k <= 0) continue;
        ctx.save(); ctx.globalAlpha *= k; washPoly(ctx, [[x0 + i * wk, y], [x0 + i * wk + wk - 6, y], [x0 + i * wk + wk - 6, y + 300], [x0 + i * wk, y + 300]], '#f4ead6', .95, 2, 1);
        ctx.strokeStyle = rgba(INK, .55); ctx.lineWidth = 2; ctx.strokeRect(x0 + i * wk, y, wk - 6, 300);
        ctx.font = '500 32px "IBM Plex Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = rgba(INK, .9); ctx.fillText(String.fromCharCode(65 + i), x0 + i * wk + wk / 2 - 3, y + 260); ctx.restore();
      }
      for (let i = 0; i < 13; i++) {                              // upper row: N–Z, black keys
        const k = seg(pk, (13 + i) / 26 * .8, (13 + i) / 26 * .8 + .3); if (k <= 0) continue;
        const x = x0 + i * wk + wk * .55;
        ctx.save(); ctx.globalAlpha *= k; washPoly(ctx, [[x, y - 2], [x + wk * .7, y - 2], [x + wk * .7, y + 170], [x, y + 170]], '#3d3a36', .95, 2, 1);
        ctx.font = '500 26px "IBM Plex Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = rgba('#f4ead6', .95); ctx.fillText(String.fromCharCode(78 + i), x + wk * .35, y + 140); ctx.restore();
      }
      hand('pno', 'A → Z, like a piano', 540, 1200, seg(t, T.piano + 1.0, T.piano + 1.8), { size: 46, align: 'center', col: ACC, w: 600 });
      mono('pnos', 'drawing simplified', 540, 1250, seg(t, T.piano + 1.4, T.piano + 2.0), { align: 'center', size: 20, sp: 3, pass: true });
    }
    ctx.restore();
  }
  // the typebar basket: arms swing up to the paper; S and T, neighbours, jam
  if (t > T.bars && t < T.shuffle + .7) {
    const a = seg(t, T.bars, T.bars + .7) * (1 - seg(t, T.shuffle, T.shuffle + .7));
    ctx.save(); ctx.globalAlpha = a;
    // paper and platen
    withSeed(71, () => { washPoly(ctx, [[300, 380], [780, 380], [780, 660], [300, 660]], '#f6eedc', .95, 3, 2); washPoly(ctx, [[200, 660], [880, 660], [880, 720], [200, 720]], '#2f3a35', .95, 3, 2); });
    // the text typed so far
    const typed = BAR_TYPE.filter(([, t0]) => t > t0 + .16).map(([ch]) => ch).join('');
    ctx.font = '500 40px "IBM Plex Mono"'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = rgba(INK, .85); ctx.fillText(typed, 330, 620);
    const jam = seg(t, T.jam, T.jam + .25);
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(65 + i), hit = BAR_TYPE.filter(q => q[0] === ch).reduce((m, q) => Math.max(m, strike(t, q[1])), 0);
      let s = hit, o = {};
      if (ch === 'S' || ch === 'T') { const j = jam; if (j > 0) { s = Math.max(s, j * .92); o = { jamTo: [PT[0] + (ch === 'S' ? 18 : -18), PT[1] + 50], col: '#8a3a2a' }; } }
      drawBar(i, s, o);
      const [px, py] = barPivot(i); mono('bl' + i, ch, px, py + 34, 1, { align: 'center', size: 24, w: 500, sp: 0, pass: true });
    }
    if (t > T.jam) {
      stamp('jam', 'JAM!', 760, 520, t, T.jam + .25, { size: 64, rot: .1 });
      hand('stn', 'S and T: neighbours', 540, 1300, seg(t, T.jam + .6, T.jam + 1.4), { size: 46, align: 'center', col: ACC, w: 600 });
    }
    ctx.restore();
  }
  // the shuffle: A–Z keys fly to their QWERTY places
  if (t > T.shuffle) {
    const a = seg(t, T.shuffle + .2, T.shuffle + .8);
    const K = { ...K_MAIN, cy: lerp(860, 560, eio(seg(t, T.tele - .2, T.tele + .6))), kw: lerp(80, 76, eio(seg(t, T.tele - .2, T.tele + .6))) };
    ctx.save(); ctx.globalAlpha = a;
    const sp = (ch) => { const i = ch.charCodeAt(0) - 65; return eio(seg(t, T.shuffle + .9 + i * .045, T.shuffle + 1.9 + i * .045)); };
    drawKeyboard(K, LAY.qwerty, 1, {
      at: (ch, r, c) => { if (!ABC_AT[ch]) return slotXY(K, r, c); const [ar, ac] = ABC_AT[ch], A = slotXY(K, ar, ac), B = slotXY(K, r, c), k = sp(ch); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - Math.sin(Math.PI * k) * 120]; },
      key: (ch) => ({ tint: ch === 'S' || ch === 'T' ? (t > T.shuffle + 2.6 ? '#e6a990' : null) : (ABC_AT[ch] && sp(ch) > 0 && sp(ch) < 1 ? STRAW : null), ring: (ch === 'S' || ch === 'T') && t > T.shuffle + 2.6 ? seg(t, T.shuffle + 2.6, T.shuffle + 3.0) : 0 }),
    });
    ctx.restore();
    mono('abc', 'A B C D …', 540, 1200, seg(t, T.shuffle + .3, T.shuffle + .7) * (1 - seg(t, T.shuffle + 1.2, T.shuffle + 1.6)), { align: 'center', size: 30, w: 500, sp: 6, pass: true });
    hand('apart', 'common pairs pulled apart', 540, 1200, seg(t, T.shuffle + 2.4, T.shuffle + 3.2) * (1 - seg(t, T.tele - .4, T.tele)), { size: 46, align: 'center', col: ACC, w: 600, pass: true });
  }
  // telegraph operators
  if (t > T.tele) {
    const a = 1 - seg(t, T.y1878 - .2, T.y1878 + .3);
    ctx.save(); ctx.globalAlpha = a;
    drawTelegraph(380, 1120, t, seg(t, T.tele + .3, T.tele + 1.1));
    hand('tel', 'telegraph operators?', 540, 880, seg(t, T.tele + .9, T.tele + 1.8), { size: 48, align: 'center', w: 600 });
    mono('yas', 'YASUOKA & YASUOKA, 2011', 540, 1250, seg(t, T.tele + 1.6, T.tele + 2.2), { align: 'center', size: 22, sp: 3 });
    ctx.restore();
  }
  // 1878: almost today's keyboard
  if (t > T.y1878) {
    stamp('y78', '1878', 540, 1000, t, T.y1878 + .3, { size: 60, rot: -.05 });
    hand('y78b', 'almost the keyboard you’re using', 540, 1140, seg(t, T.y1878 + .8, T.y1878 + 1.7), { size: 46, align: 'center' });
  }
}
const BAR_TYPE = [['T', 19.9], ['H', 20.2], ['E', 20.5], ['T', 21.1], ['Y', 21.35], ['P', 21.6], ['E', 21.85], ['S', T.jam - .02]];

// ======================================================================================
// 02 · HOW IT WON (40.8 – 55.4) and the QUIZ (55.4 – 65.2)
// ======================================================================================
function drawWon(t) {
  // five makers merge into one standard
  const mg = eio(seg(t, T.merge, T.merge + 1.4)), out = 1 - seg(t, T.burst, T.burst + .4);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    for (let i = 0; i < 5; i++) {
      const k = seg(t, 41.4 + i * .3, 42.0 + i * .3); if (k <= 0) continue;
      const x0 = 540 + (i - 2) * 205, x = lerp(x0, 540, mg), sc = .25 * lerp(1, 1.8, mg);
      ctx.save(); ctx.globalAlpha *= ss(k) * (i === 2 ? 1 : 1 - mg * .9); ctx.filter = `hue-rotate(${(i - 2) * 38}deg)`;
      ctx.translate(x, 740); ctx.scale(sc, sc); ctx.drawImage(TW_SPR, -380, -310); ctx.restore();
    }
    ctx.filter = 'none';
    hand('mk5', '5 big makers', 540, 900, seg(t, 41.7, 42.5) * (1 - seg(t, T.merge, T.merge + .4)), { size: 48, align: 'center', w: 600 });
    stamp('std', 'STANDARD · 1893', 540, 1080, t, T.merge + 1.3, { size: 40 });
    ctx.restore();
  }
  // schools, offices, everyone: a burst of keyboards
  if (t > T.burst && t < T.lock + 1.3) {
    const a = 1 - seg(t, T.lock + .8, T.lock + 1.3);
    ctx.save(); ctx.globalAlpha = a;
    [['Schools taught it.', 47.2], ['Offices bought it.', 48.3], ['Everyone learned it.', 49.2]].forEach(([s, t0], i) => serif('bw' + i, s, 540, 380 + i * 90, seg(t, t0, t0 + .3), { size: 58, it: i === 2, pass: i === 2 }));
    withSeed(88, () => { for (let i = 0; i < 70; i++) {
      const x = rnd(80, 1000), y = rnd(680, 1320), t0 = 49.2 + rnd(0, .9), k = seg(t, t0, t0 + .3); if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y); ctx.rotate(rnd(-.3, .3)); const s = rnd(.7, 1.2);
      ctx.fillStyle = rgba(pick([STRAW, SAGE, '#e6a990', '#9fb4c4']), .8); ctx.beginPath(); ctx.roundRect(-36 * s, -14 * s, 72 * s, 28 * s, 5); ctx.fill();
      ctx.fillStyle = rgba(INK, .5); for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) ctx.fillRect((-30 + c * 8 + r * 2) * s, (-10 + r * 8) * s, 5 * s, 5 * s);
      ctx.restore(); } });
    ctx.restore();
  }
  // lock-in: a padlock closes over the keyboard
  if (t > T.lock) {
    const a = seg(t, T.lock + .6, T.lock + 1.0) * (1 - seg(t, T.quiz, T.quiz + .4));
    ctx.save(); ctx.globalAlpha = a;
    drawKeyboard({ cx: 540, cy: 860, kw: 80 }, LAY.qwerty, seg(t, T.lock + .6, T.lock + 1.3));
    const cl = eo(seg(t, 51.8, 52.2)), lx = 540, ly = 760;
    stroke(401, Array.from({ length: 25 }, (_, i) => { const q = Math.PI + i / 24 * Math.PI; return [lx + Math.cos(q) * 90, ly - 40 + Math.sin(q) * 110 - (1 - cl) * 60]; }), 26, '#6f6a62', { prof: 'even', nb: 3, a: .92 }, seg(t, T.lock + .8, T.lock + 1.3));
    withSeed(402, () => washPoly(ctx, [[lx - 130, ly - 40], [lx + 130, ly - 40], [lx + 130, ly + 150], [lx - 130, ly + 150]], '#c99a48', .95 * seg(t, T.lock + .7, T.lock + 1.1), 3, 3));
    ctx.beginPath(); ctx.arc(lx, ly + 40, 18, 0, 7); ctx.fillStyle = rgba(INK, .85 * seg(t, T.lock + 1.0, T.lock + 1.3)); ctx.fill(); ctx.fillRect(lx - 7, ly + 40, 14, 50);
    mono('lck', 'LOCK-IN', 540, 330, seg(t, 51.3, 51.8), { align: 'center', size: 56, w: 500, sp: 10 });
    hand('lck2', 'switching costs too much', 540, 1200, seg(t, 52.6, 53.4), { size: 46, align: 'center', col: ACC, w: 600 });
    ctx.restore();
  }
  if (t > T.quiz) drawQuiz(t);
}
const K_QUIZ = { cx: 540, cy: 620, kw: 82 };
function drawQuiz(t) {
  const out = 1 - seg(t, T.page3 + .2, T.page3 + .6);
  stamp('qz', 'QUICK QUIZ', 540, 300, t, T.quiz + .3, { size: 38 });
  const rv = seg(t, T.reveal, T.reveal + .5);
  drawKeyboard(K_QUIZ, LAY.qwerty, seg(t, T.quiz + .2, T.quiz + 1.0), { key: ch => ch === 'F' || ch === 'J' ? { ring: seg(t, T.quiz + 1.2, T.quiz + 1.6), tint: rv > 0 ? STRAW : null, bump: rv } : (rv > .5 && 'ASDKL;'.includes(ch) ? { tint: '#efe0b4', tintA: .6 * rv } : {}) });
  if (rv <= 0) for (const ch of 'FJ') { const [x, y] = slotXY(K_QUIZ, ...QW_AT[ch]); bigNum('q' + ch, '?', x + 46, y - 40, 70, seg(t, T.quiz + 1.4, T.quiz + 1.8) * (1 - seg(t, T.reveal, T.reveal + .3)), { col: ACC, pass: true }); }
  countdown(t, T.count, T.reveal, 540, 1080, 120);
  if (t > T.reveal) {
    // two index fingertips land on the bumps
    for (const ch of 'FJ') {
      const [x, y] = slotXY(K_QUIZ, ...QW_AT[ch]), k = eo(seg(t, T.reveal + .2, T.reveal + .7));
      ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, lerp(y + 260, y + 18, k));
      withSeed(500 + x, () => { washPoly(ctx, [[-34, 0], [-36, 200], [36, 200], [34, 0], [20, -26], [-20, -26]], '#e2b69a', .9, 3, 3); });
      ctx.beginPath(); ctx.ellipse(0, -6, 18, 12, 0, 0, 7); ctx.fillStyle = 'rgba(250,236,226,.7)'; ctx.fill(); ctx.restore();
    }
    hand('home', 'home row: your fingers find it blind', 540, 1060, seg(t, T.reveal + .2, T.reveal + 1.0) * out, { size: 46, align: 'center', col: ACC, w: 600 });
  }
}

// ======================================================================================
// 03 · THE RIVAL (65.2 – 80.4)
// ======================================================================================
function drawRival(t) {
  const out = 1 - seg(t, T.stew - .4, T.stew + .1);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    const fade = 1 - .6 * seg(t, T.studies + 1.6, T.studies + 2.6);
    mono('lq', 'QWERTY', 540, 300, seg(t, 65.6, 66.1), { align: 'center', size: 30, w: 500, sp: 8 });
    drawKeyboard({ cx: 540, cy: 470, kw: 78 }, LAY.qwerty, seg(t, 65.6, 66.4));
    ctx.save(); ctx.globalAlpha *= fade;
    mono('ld', 'DVORAK · 1936', 540, 760, seg(t, 66.6, 67.1), { align: 'center', size: 30, w: 500, sp: 8 });
    drawKeyboard({ cx: 540, cy: 930, kw: 78 }, LAY.dvorak, seg(t, 66.8, 67.8), { key: (ch, r) => 'AOEUI'.includes(ch) && r === 1 ? { tint: '#e6a990', ring: seg(t, 68.6, 69.0) } : {} });
    hand('vw', 'every vowel on the home row', 540, 1130, seg(t, 68.8, 69.6), { size: 44, align: 'center', col: ACC, w: 600 });
    ctx.restore();
    if (t > T.studies) {
      bigNum('fst', 'faster?', 540, 1290, 90, seg(t, T.studies, T.studies + .4), { it: true, w: 500 });
      hand('dis', 'studies disagree', 820, 1180, seg(t, T.studies + 1.0, T.studies + 1.8), { size: 40, align: 'center', col: INKB });
    }
    ctx.restore();
  }
  if (t > T.stew) drawStew(t);
}
const STEW = 'stewardesses', K_STEW = { cx: 540, cy: 900, kw: 80 };
const stewT = i => T.stew + .7 + i * .19;
function drawStew(t) {
  drawKeyboard(K_STEW, LAY.qwerty, seg(t, T.stew, T.stew + .8), { key: (ch) => {
    const lh = LEFT.has(ch), on = seg(t, T.stew + .5, T.stew + 1.0);
    const hit = [...STEW.toUpperCase()].reduce((m, c, i) => c === ch ? Math.max(m, strike(t, stewT(i))) : m, 0);
    return { tint: on > 0 ? (lh ? STRAW : SAGE) : null, tintA: .55 * on, press: hit, ring: hit > .1 ? 1 : 0 };
  } });
  hand('lh', 'left hand', 300, 640, seg(t, T.stew + .6, T.stew + 1.2), { size: 44, align: 'center', col: '#a07a3a', w: 600 });
  hand('rh', 'right hand', 790, 640, seg(t, T.stew + .8, T.stew + 1.4), { size: 44, align: 'center', col: '#6f8a52', w: 600 });
  const n = STEW.split('').filter((_, i) => t > stewT(i) + .05).length;
  if (n > 0) { ctx.save(); ctx.font = 'italic 500 96px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.fillStyle = rgba(INK, .9); ctx.shadowColor = rgba(PAPER, .9); ctx.shadowBlur = 16; ctx.fillText(STEW.slice(0, n), 540, 440); ctx.restore(); if (n === STEW.length) reg('stw', STEW, 260, 370, 820, 450); }
  if (t > stewT(11) + .4) hand('lo', 'all left hand', 540, 1200, seg(t, stewT(11) + .4, stewT(11) + 1.1), { size: 50, align: 'center', col: ACC, w: 600 });
}

// ======================================================================================
// 04 · AROUND THE WORLD (80.4 – 91.6)
// ======================================================================================
const STRIPS = [['QWERTY', 'English and many others', 81.0, ''], ['AZERTY', 'France · Belgium', 83.4, 'AZ'], ['QWERTZ', 'Germany', 86.8, 'Z']];
function drawWorld(t) {
  STRIPS.forEach(([s, who, t0, ch], j) => {
    const y = 420 + j * 300, k = seg(t, t0, t0 + .8);
    if (k <= 0) return;
    // the strip arrives as QWERTY, then the changed letters swap in
    const sw = j === 0 ? 1 : eio(seg(t, t0 + .9, t0 + 1.6));
    for (let i = 0; i < 6; i++) {
      const from = 'QWERTY'[i], to = s[i], x = 540 + (i - 2.5) * 132, changed = from !== to;
      const kk = seg(k, i / 8, i / 8 + .4);
      const lift = changed ? Math.sin(Math.PI * sw) * 50 : 0;
      drawKey(sw > .5 ? to : from, x, y - lift, 116, { a: ss(kk), tint: changed && sw > .5 ? '#e6a990' : null, col: changed && sw > .5 ? '#8a2e1c' : INK, ring: changed ? seg(sw, .5, 1) : 0 });
    }
    hand('wh' + j, who, 540, y + 100, seg(t, t0 + .8, t0 + 1.6), { size: 42, align: 'center', col: INKB, w: 600 });
  });
  if (t > T.qwertz + 2.4) hand('zg', 'Z is common in German', 540, 1400 - 140, seg(t, T.qwertz + 2.4, T.qwertz + 3.2), { size: 44, align: 'center', col: ACC, w: 600 });
}

// ======================================================================================
// 05 · TODAY (91.6 – 104.4)
// ======================================================================================
function drawToday(t) {
  const out = 1 - seg(t, T.hush, T.hush + .6);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    // a painted phone with QWERTY on its screen
    const px = 500, py = 760, pw = 500, ph = 840, k = seg(t, 92.0, 92.8);
    ctx.save(); ctx.globalAlpha *= ss(k);
    withSeed(601, () => washPoly(ctx, [[px - pw / 2, py - ph / 2], [px + pw / 2, py - ph / 2], [px + pw / 2, py + ph / 2], [px - pw / 2, py + ph / 2]], '#2e3431', .95, 3, 3));
    ctx.fillStyle = rgba('#f4ecdb', .97); ctx.beginPath(); ctx.roundRect(px - pw / 2 + 22, py - ph / 2 + 50, pw - 44, ph - 100, 18); ctx.fill();
    ctx.restore();
    [['hey! quick question', 92.9, 0], ['why is my keyboard', 93.5, 1], ['so weird?', 94.0, 1]].forEach(([m, t0, me], i) => {
      const k2 = seg(t, t0, t0 + .3); if (k2 <= 0) return; ctx.save(); ctx.globalAlpha *= k2; ctx.font = '400 26px "IBM Plex Mono"'; ctx.letterSpacing = '0px';
      const w = ctx.measureText(m).width + 36, bx = me ? px + 190 - w : px - 190, by = py - 300 + i * 74 + (me ? 12 : 0);
      ctx.fillStyle = rgba(me ? '#c8d7bf' : '#e4d8bf', .95); ctx.beginPath(); ctx.roundRect(bx, by, w, 54, 22); ctx.fill();
      ctx.fillStyle = rgba(INK, .85); ctx.textBaseline = 'middle'; ctx.fillText(m, bx + 18, by + 28); reg('ph' + i, m, bx, by, bx + w, by + 54, true); ctx.restore(); });
    drawKeyboard({ cx: px, cy: py + 250, kw: 38 }, LAY.qwerty, seg(t, 92.6, 93.4), { noPig: true, key: (ch, r) => r === 0 && t > 96.6 && 'QWERTY'.includes(ch) ? { tint: STRAW, ring: seg(t, 96.6, 97.0) } : {} });
    // a ghost typebar, crossed out
    if (t > 93.4) { ctx.save(); ctx.globalAlpha *= seg(t, 93.4, 93.9); drawBarGhost(880, 540); ctx.restore(); hand('nma', 'no metal arms', 900, 390, seg(t, 93.8, 94.6), { size: 42, align: 'center', col: ACC, w: 600 }); }
    if (t > 96.2) { mono('yr', '1878 → TODAY', 540, 1260, seg(t, 96.4, 96.9), { align: 'center', size: 40, w: 500, sp: 6 }); }
    ctx.restore();
  }
  if (t > T.won) {
    serif('w1', 'Not the perfect design.', 540, 760, seg(t, T.won + .1, T.won + .5), { size: 72, it: false, w: 600 });
    serif('w2', 'Just the one that won first.', 540, 870, seg(t, 101.9, 102.3), { size: 64 });
  }
}
function drawBarGhost(x, y) {
  stroke(611, [[x - 70, y + 90], [x + 40, y - 60]], 9, '#5a5246', { prof: 'even', nb: 0, a: .8 }, 1);
  ctx.beginPath(); ctx.arc(x + 40, y - 60, 10, 0, 7); ctx.fillStyle = rgba('#5a5246', .9); ctx.fill();
  stroke(612, [[x - 90, y - 70], [x + 80, y + 100]], 8, ACC, { prof: 'even', nb: 2, a: .85 }, 1);
  stroke(613, [[x + 80, y - 70], [x - 90, y + 100]], 8, ACC, { prof: 'even', nb: 2, a: .85 }, 1);
}

// ======================================================================================
// 06 · THE ANSWER (104.4 – end)
// ======================================================================================
const K_ANS = { cx: 540, cy: 560, kw: 80 };
const ansT = i => T.type + .05 + i * .11;
function drawAnswer(t) {
  const out = 1 - seg(t, T.cta - .2, T.cta + .4);
  if (out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    drawKeyboard(K_ANS, LAY.qwerty, seg(t, 104.7, 105.5), { key: (ch, r) => {
      const hit = [...'TYPEWRITER'].reduce((m, c, i) => c === ch ? Math.max(m, strike(t, ansT(i))) : m, 0);
      return { tint: r === 0 ? STRAW : null, tintA: .5, press: hit, ring: r === 0 ? seg(t, 105.4, 105.8) * .8 : 0 };
    } });
    const fill = [...Array(10)].map((_, i) => seg(t, ansT(i) + .05, ansT(i) + .15));
    drawTease(t, 104.6, 1300, fill);
    countdown(t, T.count2, T.type, 540, 820, 66);
    if (t > T.legend) {
      stamp('lg', 'LEGEND', 230, 300, t, T.legend + .2, { size: 40, rot: -.08 });
      hand('lg2', 'salesmen’s trick? unproven', 600, 300, seg(t, T.legend + 1.0, T.legend + 1.9), { size: 42, align: 'left', col: INKB });
    }
    ctx.restore();
  }
  if (t > T.cta) {
    // six blank keys: what's on yours?
    for (let i = 0; i < 6; i++) { const x = 540 + (i - 2.5) * 140; drawKey('?', x, 620, 120, { a: ss(seg(t, T.cta + .3 + i * .1, T.cta + .7 + i * .1)), col: ACC, ring: seg(t, T.cta + 1.2, T.cta + 1.6) }); }
    serif('c1', 'Your first 6 letters?', 540, 880, seg(t, T.cta + .6, T.cta + 1.1), { size: 80, it: false, w: 600 });
    mono('c2', 'QWERTY · AZERTY · QWERTZ · …', 540, 980, seg(t, T.cta + 1.4, T.cta + 1.9), { align: 'center', size: 30, w: 500, sp: 3 });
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
  const SC = [[0, drawHook], [T.page1, drawMachine], [T.page2, drawWon], [T.page3, drawRival], [T.page4, drawWorld], [T.page5, drawToday], [T.page6, drawAnswer]];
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
// key clacks for the mixer, from the same schedules the picture uses
HOOK_TYPE.forEach(([, t0]) => ev(t0, 'clack'));
BAR_TYPE.forEach(([, t0]) => ev(t0, 'clack'));
[...STEW].forEach((_, i) => ev(stewT(i), 'clack', { g: .8 }));
[...'TYPEWRITER'].forEach((_, i) => ev(ansT(i), 'clack'));
ev(ansT(9) + .35, 'tbell');
(async () => {
  ctx = document.getElementById('c').getContext('2d');
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['italic 500 48px "Cormorant Garamond"', '500 48px "Cormorant Garamond"', '600 48px "Cormorant Garamond"', '500 40px Caveat', '600 40px Caveat', '400 26px "IBM Plex Mono"', '500 26px "IBM Plex Mono"'].map(f => document.fonts.load(f, 'Abc 0123456789')));
  buildPigment(); buildTypewriter();
  window.READY = true;
})();
