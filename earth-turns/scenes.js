// ---------- scenes: everything painted on the one sheet ----------
const ACC = '#c8442a', INKB = '#6b5440';
let ctx, PAPER_IMG;
let TXT = [];                                       // every text drawn this frame, for readcheck
const reg = (id, text, x0, y0, x1, y1, pass) => TXT.push({ id, text, x0, y0, x1, y1, ...(pass ? { pass: true } : {}) });

function washPoly(c, pts, fill, a, passes = 3, jit = 5) {
  for (let p = 0; p < passes; p++) {
    c.beginPath(); pts.forEach(([x, y], i) => { const yy = y + (i % 3 === 0 ? rnd(-jit, jit) : 0); i ? c.lineTo(x, yy) : c.moveTo(x, yy); });
    c.closePath(); c.globalAlpha = a / passes * 1.6; c.fillStyle = fill; c.fill();
  }
  c.globalAlpha = 1;
}
const newCanvas = (w = W, h = H) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };

// ---------- annotations ----------
// the transform at draw time is applied to the text box we report
function boxOf(x0, y0, x1, y1) {
  const m = ctx.getTransform(), P = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
  return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))];
}
function hand(id, txt, x, y, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.font = `${o.w || 500} ${o.size || 40}px Caveat`; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width, x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  if (ctx.globalAlpha > .3) reg(id, txt, ...boxOf(x0, y - 26, x0 + w, y + 26), o.pass);
  ctx.beginPath(); ctx.rect(x0 - 8, y - 50, (w + 16) * eo(p), 100); ctx.clip();
  ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 14; ctx.fillStyle = rgba(o.col || INK, o.a ?? .9); ctx.fillText(txt, x, y); ctx.fillText(txt, x, y);
  ctx.restore();
}
function mono(id, txt, x, y, a, o = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.font = `${o.w || 400} ${o.size || 26}px "IBM Plex Mono"`; ctx.letterSpacing = (o.sp ?? 4) + 'px';
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width, x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  if (ctx.globalAlpha * a > .3) reg(id, txt, ...boxOf(x0, y - 18, x0 + w, y + 18), o.pass);
  const ow = o.wipe ?? 1; ctx.beginPath(); ctx.rect(x0 - 8, y - 40, (w + 16) * eo(ow), 80); ctx.clip();
  ctx.shadowColor = rgba(PAPER, .9); ctx.shadowBlur = 10; ctx.fillStyle = rgba(o.col || INK, .85 * a); ctx.fillText(txt, x, y);
  ctx.restore();
}
function serif(id, txt, x, y, a, o = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.font = `${o.it === false ? '' : 'italic '}${o.w || 500} ${o.size || 56}px "Cormorant Garamond"`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  const w = ctx.measureText(txt).width, x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
  if (ctx.globalAlpha * a > .3) reg(id, txt, ...boxOf(x0, y - o.size * .8 || y - 45, x0 + w, y + 12), o.pass);
  const ow = o.wipe ?? 1; ctx.beginPath(); ctx.rect(x0 - 10, y - 160, (w + 20) * eo(ow), 220); ctx.clip();
  ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 16; ctx.fillStyle = rgba(o.col || INK, .9 * a); ctx.fillText(txt, x, y); ctx.fillText(txt, x, y);
  ctx.restore();
}
function leader(x0, y0, x1, y1, p, bend = 20, a = .75) {
  if (p <= 0) return;
  const pts = qcurve(x0, y0, x1, y1, bend, 16), m = Math.max(1, Math.round(16 * clamp(p)));
  ctx.beginPath(); for (let i = 0; i <= m; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = rgba(INK, a); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
  if (p >= 1) { ctx.beginPath(); ctx.arc(x1, y1, 4, 0, 7); ctx.fillStyle = rgba(INK, a); ctx.fill(); }
}
const fade2 = (t, a, b, fi = .5, fo = .5) => ss(seg(t, a, a + fi)) * (1 - ss(seg(t, b - fo, b)));
// a hand note with its leader: anchor (ax, ay), label at (lx, ly)
function note(id, t, t0, t1, ax, ay, lx, ly, txt, o = {}) {
  const f = 1 - ss(seg(t, t1 - .5, t1)); if (t < t0 || f <= 0) return;
  const ga = ctx.globalAlpha; ctx.globalAlpha = ga * f;
  leader(lx + (o.lead ?? 0), ly + (o.ldy ?? 24), ax, ay, seg(t, t0, t0 + .6), o.bend ?? 18);
  hand(id, txt, lx, ly, seg(t, t0 + .3, t0 + 1.3), o);
  ctx.globalAlpha = ga;
}
// brush stroke built and drawn inside render: always under a fixed seed
const stroke = (seed, pts, w, col, o, p = 1, am = 1) => withSeed(seed, () => drawS(ctx, mk(pts, w, col, o), p, null, am));
function arrowHead(x, y, ang, s, col, a = .9) {
  stroke(Math.round(x * 7 + y), polar(x, y, ang + Math.PI - .5, s, 0, 4), 4, col, { prof: 'tip', nb: 0, a });
  stroke(Math.round(x * 3 + y * 5), polar(x, y, ang + Math.PI + .5, s, 0, 4), 4, col, { prof: 'tip', nb: 0, a });
}

// ---------- mist: paper washes back over everything, with a wavy rising edge ----------
function drawMist(p, seed = 1) {
  if (p <= 0) return;
  const y = H + 120 - (H + 360) * ss(p);
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, H + 10);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + 60 * Math.sin(x / 140 + seed) + 40 * Math.sin(x / 61 + seed * 3) + 60 * vnoise(x / 90 + seed * 10));
  ctx.lineTo(W, H + 10); ctx.closePath(); ctx.clip();
  ctx.drawImage(PAPER_IMG, 0, 0); ctx.restore();
  // a soft band above the edge
  const g = ctx.createLinearGradient(0, y - 300, 0, y + 140), ma = .7 * (1 - ss(seg(p, .85, 1)));
  g.addColorStop(0, rgba(PAPER, 0)); g.addColorStop(.6, rgba(PAPER, ma)); g.addColorStop(1, rgba(PAPER, 0));
  ctx.fillStyle = g; ctx.fillRect(0, y - 300, W, 440);
}

// ======================================================================================
// LANDSCAPE (shots 1, 2, 9): far hills, mid hills, near ground, trees; sky and sun drawn live
// ======================================================================================
const HZ = 1000;                                          // horizon line at the sun
const ridgeFar = x => 978 - 62 * fbm(x / 260 + 3) - 22 * Math.sin(x / 170 + 1);
const ridgeMid = x => 1030 - 48 * fbm(x / 210 + 9);
const ridgeNear = x => 1092 + 22 * Math.sin(x / 300) - 34 * fbm(x / 250 + 20);
const LANDL = {}, OX = 2160, LW = 5400;                 // the hill is painted 5 frames wide, so it can wrap round the globe
function buildLand() {
  withSeed(21, () => {
    for (const [k, fn, col, a, y0, y1] of [['far', ridgeFar, '#a9b8c4', .58, 850, 1300], ['mid', ridgeMid, '#9cae86', .62, 900, 1400], ['near', ridgeNear, '#7f9b62', .64, 1000, H]]) {
      const cv = newCanvas(LW, y1 - y0), c = cv.getContext('2d'); c.translate(OX, -y0);
      const pts = []; for (let x = -OX - 20; x <= LW - OX + 20; x += 12) pts.push([x, fn(x)]);
      pts.push([LW - OX + 20, y1 + 40], [-OX - 20, y1 + 40]);
      washPoly(c, pts, col, a, 3, 4);
      if (k === 'far') { const top = []; for (let x = -OX; x <= LW - OX; x += 18) top.push([x, fn(x) + 2]); drawS(c, mk(top, 3.4, INK2, { prof: 'even', nb: 4, a: .42, rough: .3 })); }
      if (k === 'mid') for (let i = 0; i < 45; i++) { const x = rnd(-OX, LW - OX), tr = farTree(rnd(.55, .8), ['#6f8a5c', '#5f7a52', '#7d9666']); c.save(); c.translate(x, fn(x) + 6); c.globalAlpha = .85; for (const st of tr.S) drawS(c, st); c.restore(); }
      if (k === 'near') for (let i = 0; i < 2100; i++) { const x = rnd(-OX, LW - OX), y = rnd(fn(x) + 14, 1880), L = rnd(10, 30); drawS(c, mk(polar(x, y, -Math.PI / 2 + rnd(-.5, .5), L, rnd(-3, 3), 4), rnd(2, 4), pick(['#5f7f4c', '#6f8f57', '#88a46a', '#4f6e43']), { prof: 'tip', nb: 0, a: rnd(.3, .6) })); }
      // fade the bottom of each wash to nothing, so no seam shows through the translucent layer above
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in';
      const g = c.createLinearGradient(0, 0, 0, y1 - y0); g.addColorStop(0, '#000'); g.addColorStop(k === 'near' ? .45 : .6, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, LW, y1 - y0); c.globalCompositeOperation = 'source-over';
      LANDL[k] = { cv, y0 };
    }
    LANDL.tree = gum(.95); LANDL.tree.spr = sprite(LANDL.tree.S);
    LANDL.shrub = shrub(1.1, ['#4f6e43', '#5f7f4c', '#6f8f57']); LANDL.shrub.spr = sprite(LANDL.shrub.S);
    LANDL.more = [-1500, -760, -420, 1500, 1900, 2600, 3000].map((x, i) => { const g = i % 2 ? gum(rnd(.6, .9)) : shrub(rnd(.8, 1.2), ['#4f6e43', '#5f7f4c', '#6f8f57']); return { x, spr: sprite(g.S) }; });
    LANDL.grass = mk(polar(668, 1240, -Math.PI / 2 - .25, 150, -18, 10), 9, '#4f6e43', { prof: 'tip', nb: 3, a: .8 });   // the last stroke
  });
  // finished composite (y from 820), for the pull-back and the ending
  const Y0 = 820, cv = newCanvas(LW, H - Y0), c = cv.getContext('2d');
  for (const k of ['far', 'mid', 'near']) c.drawImage(LANDL[k].cv, 0, LANDL[k].y0 - Y0);
  c.translate(OX, -Y0);
  const put = (spr, x, y) => c.drawImage(spr.cv, x + spr.x0, y + spr.y0);
  put(LANDL.tree.spr, 860, ridgeNear(860) + 8); put(LANDL.shrub.spr, 150, ridgeNear(150) + 10);
  for (const m of LANDL.more) put(m.spr, m.x, ridgeNear(m.x) + 8);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in';
  const hg = c.createLinearGradient(0, 0, LW, 0); hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(.2, '#000'); hg.addColorStop(.8, '#000'); hg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = hg; c.fillRect(0, 0, LW, H); c.globalCompositeOperation = 'source-over';
  LANDL.all = { cv, y0: Y0 };
}
// draw a wide layer's on-screen part, with a left-to-right wavy brush-edge reveal
function wipeDraw(L, p, seed) {
  if (p <= 0) return;
  ctx.save();
  if (p < 1) { ctx.beginPath(); const X = -160 + p * (W + 320); ctx.moveTo(-10, -10);
    for (let y = -10; y <= H + 10; y += 30) ctx.lineTo(X + 70 * Math.sin(y / 120 + seed) + 50 * vnoise(y / 70 + seed * 7), y);
    ctx.lineTo(-10, H + 10); ctx.closePath(); ctx.clip(); }
  if (L.cv) ctx.drawImage(L.cv, OX - 200, 0, W + 400, L.cv.height, -200, L.y0, W + 400, L.cv.height); else ctx.drawImage(L, 0, 0);
  ctx.restore();
}
// the hill wrapped round a circle of radius Rs whose top is at (540, topY), scaled by s: painted flat into a wide buffer,
// then each 2-px screen column takes its arc-length position and drops by the circle's sagitta
let FB = null;
function drawBent(L, s, Rs, topY, a) {
  if (a <= 0) return;
  if (!FB) { FB = newCanvas(3240, H); FB.c = FB.getContext('2d'); }
  const f = FB.c; f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, 3240, H);
  f.setTransform(s, 0, 0, s, 1620 - (OX + 540) * s, topY + (L.y0 - HZ) * s); f.drawImage(L.cv, 0, 0);
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < W; i += 2) {
    const dx = i + 1 - 540; if (Math.abs(dx) >= Rs * .995) continue;
    const th = Math.asin(dx / Rs), fx = th * Rs, drop = Rs * (1 - Math.cos(th)), sw = 2 / Math.cos(th);
    const sx = 1620 + fx - sw / 2; if (sx < 0 || sx + sw > 3240) continue;
    ctx.drawImage(FB, sx, 0, sw, H, i, drop, 2, H);
  }
  ctx.restore();
}
function drawSky(a, y1 = HZ + 40) {
  if (a <= 0) return;
  const g = ctx.createLinearGradient(0, 0, 0, y1);
  g.addColorStop(0, rgba('#f2e8d5', 0)); g.addColorStop(.35, rgba('#f3dcbc', .55 * a)); g.addColorStop(.8, rgba('#efc39a', .8 * a)); g.addColorStop(1, rgba('#eab087', .85 * a));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, y1);
}
function drawSun(x, y, r, p, a = 1) {   // a wash disc painted in three passes, with a warm halo
  if (p <= 0 || a <= 0) return;
  const hg = ctx.createRadialGradient(x, y, r * .6, x, y, r * 3.2); hg.addColorStop(0, rgba('#f0a878', .45 * a * p)); hg.addColorStop(1, rgba('#f0a878', 0));
  ctx.fillStyle = hg; ctx.fillRect(x - r * 3.3, y - r * 3.3, r * 6.6, r * 6.6);
  withSeed(77, () => {
    for (let k = 0; k < 3; k++) {
      const n = 40, pts = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2; pts.push([x + Math.cos(an) * r * (1 + rnd(-.03, .03)), y + Math.sin(an) * r * (1 + rnd(-.03, .03))]); }
      ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath();
      ctx.fillStyle = rgba(ACC, .34 * a * clamp(p * 3 - k)); ctx.fill();
    }
    for (let i = 0; i < 4; i++) { const yy = y - r * .55 + i * r * .36, hw = Math.sqrt(Math.max(0, r * r - (yy - y) ** 2)) * .9; drawS(ctx, mk(qcurve(x - hw, yy, x + hw, yy + rnd(-2, 2), rnd(-3, 3), 8), r * .16, '#b33a22', { prof: 'even', nb: 3, a: .3 }), clamp(p * 2 - 1), null, a); }
  });
}
function drawBirds(t, a) {
  if (a <= 0) return;
  for (let i = 0; i < 3; i++) {
    const x = 160 + i * 90 + (t * 26 + i * 40) % 1400 - 300 * 0, y = 640 + i * 38 + 8 * Math.sin(t * 1.3 + i), f = Math.sin(t * 7 + i * 2) * 6;
    stroke(300 + i, qcurve(x - 16, y - f, x, y, 4, 5), 3, INK, { prof: 'tip', nb: 0, a: .7 * a });
    stroke(310 + i, qcurve(x + 16, y - f, x, y, -4, 5), 3, INK, { prof: 'tip', nb: 0, a: .7 * a });
  }
}

// ======================================================================================
// AIRLINER + CUP (shot 6)
// ======================================================================================
const PLANE = {};
function buildPlane() {
  withSeed(41, () => {
    const S = [], L = 640;
    S.push(mk(qcurve(-L / 2, 0, L / 2, -6, -6, 24), 58, '#c9d2d6', { prof: 'even', nb: 7, a: .85, rough: .08 }));       // fuselage
    S.push(mk(qcurve(-L / 2 + 30, 20, L / 2 - 40, 14, -4, 20), 16, '#8f9ea6', { prof: 'even', nb: 3, a: .55 }));          // belly shade
    S.push(mk(qcurve(L / 2 - 30, -4, L / 2 + 22, 4, 6, 6), 40, '#c9d2d6', { prof: 'tip', nb: 3, a: .85 }));               // nose
    S.push(mk(qcurve(-L / 2 + 40, -16, -L / 2 - 30, -120, -10, 10), 46, '#b7c3c9', { prof: 'tip', nb: 5, a: .85 }));      // tail fin
    S.push(mk(qcurve(-30, 8, -150, 92, 8, 10), 44, '#a9b6bd', { prof: 'tip', nb: 5, a: .8 }));                           // wing
    S.push(mk(qcurve(-90, 50, -40, 52, 0, 6), 26, '#7f8f98', { prof: 'even', nb: 3, a: .7 }));                           // engine
    for (let i = 0; i < 14; i++) S.push(mk(qcurve(-200 + i * 30, -10, -200 + i * 30 + 8, -10, 0, 3), 8, '#4f5f6a', { prof: 'even', nb: 0, a: .55 }));
    S.push(mk(qcurve(-L / 2 + 10, 26, L / 2 - 20, 20, -5, 24), 2.4, INK, { prof: 'even', nb: 0, a: .7 }));                // ink edge under
    PLANE.S = S; PLANE.spr = sprite(S);
    PLANE.clouds = [];
    for (let i = 0; i < 9; i++) { const cl = cloud(rnd(.7, 1.3), pick(['#aab8bd', '#b9c5c9', '#c3cdd0'])); PLANE.clouds.push({ spr: sprite(cl.S), x: rnd(0, 2200), y: i < 5 ? rnd(900, 1080) : rnd(360, 470), sp: i < 5 ? rnd(110, 160) : rnd(40, 60) }); }
    // the cup, side view: saucer, bowl, the flat tea surface, handle
    const C = [], ell = (cx, cy, rx, ry, n = 28, a0 = 0, a1 = Math.PI * 2) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
    C.push(mk(ell(0, 70, 150, 20, 30, 0, Math.PI), 16, '#c9b9a0', { prof: 'even', nb: 4, a: .75 }));                   // saucer front rim
    C.push(mk(ell(0, 66, 150, 20, 30, Math.PI, Math.PI * 2), 8, '#b7a68c', { prof: 'even', nb: 2, a: .6 }));          // saucer back rim
    for (let k = 0; k < 7; k++) { const y = -50 + k * 15, hw = 96 - Math.pow(k / 6, 2) * 34; C.push(mk(qcurve(-hw, y, hw, y, -14, 12), 18, pick(['#e4d8c4', '#ddd0ba', '#e8ddca']), { prof: 'even', nb: 4, a: .7 })); }   // bowl washes
    C.push(mk([...ell(0, -54, 96, 18, 30, Math.PI, 0)].reverse(), 4, INKB, { prof: 'even', nb: 0, a: .55 }));          // back lip
    C.push(mk(ell(0, -52, 88, 13, 30), 13, '#9c6136', { prof: 'even', nb: 3, a: .8 }));                             // tea, perfectly flat
    C.push(mk(qcurve(-96, -54, -62, 52, -30, 14), 3, INK, { prof: 'even', nb: 0, a: .6 }));                          // bowl edges
    C.push(mk(qcurve(96, -54, 62, 52, 30, 14), 3, INK, { prof: 'even', nb: 0, a: .6 }));
    C.push(mk(qctrl(94, -30, 160, -16, 84, 24, 12), 11, '#d2c4ac', { prof: 'even', nb: 2, a: .85 }));               // handle
    C.push(mk(qctrl(94, -30, 160, -16, 84, 24, 12), 2.4, INK, { prof: 'even', nb: 0, a: .5 }));
    PLANE.cup = C; PLANE.cupSpr = sprite(C);
  });
}
function drawPlaneScene(t) {
  const A = ss(seg(t, 66.4, 67.4)) * (1 - ss(seg(t, 78.2, 78.6)));
  if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  for (const c of PLANE.clouds) {
    const x = ((c.x - (t - 66) * c.sp) % 2400 + 2400) % 2400 - 600;
    ctx.globalAlpha = A * .9 * ss(seg(t, 66.8, 68.2)); ctx.drawImage(c.spr.cv, x + c.spr.x0, c.y + c.spr.y0);
  }
  ctx.globalAlpha = A;
  const px = 540 + 30 * Math.sin((t - 66) * .35), py = 690 + 9 * Math.sin((t - 66) * .9);
  ctx.translate(px, py); ctx.rotate(-.04);
  const p = seg(t, 66.9, 68.8);
  if (p < 1) drawList(ctx, PLANE.S, p); else ctx.drawImage(PLANE.spr.cv, PLANE.spr.x0, PLANE.spr.y0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the cup, held perfectly still
  const cp = seg(t, 69.8, 71.4);
  ctx.translate(540, 1130);
  if (cp > 0) { if (cp < 1) drawList(ctx, PLANE.cup, cp); else ctx.drawImage(PLANE.cupSpr.cv, PLANE.cupSpr.x0, PLANE.cupSpr.y0); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.restore();
  ctx.globalAlpha = A;
  note('n_cup', t, 70.6, 78.2, 610, 1080, 640, 960, 'steady speed: not a ripple', { size: 42 });
  mono('m_alt', '11,000 M · 900 KM/H', 540, 420, ss(seg(t, 68.2, 68.8)) * (1 - ss(seg(t, 77.6, 78.2))), { align: 'center', size: 24, wipe: seg(t, 68.2, 69.2) });
  ctx.globalAlpha = 1;
}

// ======================================================================================
// PROOFS (shot 7): one long strip, three plates, a lateral dolly
// ======================================================================================
const PROOF = {};
function buildProofs() {
  withSeed(51, () => {
    // pendulum: floor (top view in perspective), pivot bracket
    PROOF.floor = []; PROOF.floor.push(...[0, 1, 2].map(k => mk(qcurve(540 - 400 + k * 10, 1160 + k * 4, 540 + 400 - k * 10, 1160 + k * 4, 0, 30), 10, '#d9c7a4', { prof: 'even', nb: 0, a: .2 })));
    const ring = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; ring.push([540 + Math.cos(a) * 380, 1160 + Math.sin(a) * 116]); }
    PROOF.ringPts = ring;
    { const cv = newCanvas(), c = cv.getContext('2d'); washPoly(c, ring, '#e2cfa8', .45, 3, 3); PROOF.floorWash = cv; }
    PROOF.ring = mk(ring, 4, INKB, { prof: 'even', nb: 0, a: .6, rough: .3 });
    PROOF.bracket = [mk(qcurve(400, 320, 680, 320, 0, 10), 14, INK2, { prof: 'even', nb: 4, a: .85 }), mk(qcurve(540, 320, 540, 350, 0, 4), 10, INK2, { prof: 'even', nb: 0, a: .9 })];
    // traces: the swing plane, one every ~11.3° (an hour in Paris)
    PROOF.traces = []; for (let k = 0; k <= 12; k++) { const th = k * 11.3 * Math.PI / 180, dx = Math.cos(th) * 330, dy = Math.sin(th) * 330 * .305; PROOF.traces.push(mk(qcurve(540 - dx, 1160 - dy, 540 + dx, 1160 + dy, rnd(-3, 3), 14), 5, mixc('#d8a868', '#9a6a3a', k / 12), { prof: 'even', nb: 2, a: .55 })); }
    // hurricane: log-spiral arms (they curl clockwise outward; the storm turns counterclockwise)
    const H_ = []; const cols = ['#a9b7c0', '#bfc9cf', '#93a5b1', '#d3d9dc'];
    for (let k = 0; k < 9; k++) {
      const th0 = k / 9 * Math.PI * 2;
      for (let j = 0; j < 4; j++) {
        const pts = []; const r0 = rnd(50, 80), r1 = rnd(260, 400), off = rnd(-.25, .25);
        for (let i = 0; i <= 22; i++) { const r = lerp(r0, r1, i / 22), th = th0 + off - Math.log(r / 50) * 1.35; pts.push([Math.cos(th) * r, -Math.sin(th) * r]); }
        H_.push(mk(pts, rnd(14, 34), pick(cols), { prof: 'leaf', nb: 6, a: rnd(.35, .6) }));
      }
    }
    for (let i = 0; i < 14; i++) { const a = rnd(0, 6.3); H_.push(mk(polar(Math.cos(a) * 46, Math.sin(a) * 46, a + 1.7, 40, 6, 6), 12, '#8ea0ac', { prof: 'leaf', nb: 2, a: .6 })); }
    PROOF.storm = H_; PROOF.stormSpr = sprite(H_);
    // night sky plate
    const nc = newCanvas(), c = nc.getContext('2d'), rect = [];
    for (let x = 90; x <= 990; x += 30) rect.push([x, 400 + rnd(-8, 8)]);
    for (let y = 400; y <= 1300; y += 30) rect.push([990 + rnd(-8, 8), y]);
    for (let x = 990; x >= 90; x -= 30) rect.push([x, 1300 + rnd(-8, 8)]);
    for (let y = 1300; y >= 400; y -= 30) rect.push([90 + rnd(-8, 8), y]);
    washPoly(c, rect, '#3a4670', .8, 3, 6); washPoly(c, rect, '#2c3658', .5, 2, 8);
    const hill = []; for (let x = 90; x <= 990; x += 10) hill.push([x, 1210 - 40 * fbm(x / 150 + 4)]); hill.push([990, 1300], [90, 1300]);
    washPoly(c, hill, '#1d2438', .9, 3, 3);
    PROOF.night = nc; PROOF.nightClip = rect;
    PROOF.stars = []; for (let i = 0; i < 90; i++) PROOF.stars.push({ r: 20 + Math.pow(rnd(), .8) * 760, a0: rnd(0, 6.3), w: rnd(1.2, 2.8), al: rnd(.45, .95) });
    // coral cross-section: growth bands
    const cc = newCanvas(900, 900), k = cc.getContext('2d'); k.translate(450, 450);
    const shape = (r, ph) => { const p = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2; p.push([Math.cos(a) * r * (1 + .1 * Math.sin(a * 2 + 1) + .04 * Math.sin(a * 5 + ph)), Math.sin(a) * r * (.86 + .06 * Math.cos(a * 3))]); } return p; };
    for (let i = 26; i >= 0; i--) { const r = 30 + i * 14.5; washPoly(k, shape(r, i * .3), i % 2 ? '#e3cba6' : '#cfa57c', .55, 2, 1.5); }
    for (let i = 0; i < 170; i++) { const r = 34 + i * 2.25; drawS(k, mk(shape(r, i * .05), .9, INKB, { prof: 'even', nb: 0, a: .22, rough: .4 })); }
    drawS(k, mk(shape(30 + 26 * 14.5, 26 * .3), 5, INKB, { prof: 'even', nb: 3, a: .6 }));
    PROOF.coral = cc;
  });
}
function drawPendulum(t, ox) {
  ctx.save(); ctx.translate(ox, 0);
  const pa = seg(t, 80.4, 82.2);
  mono('h_p1', 'PROOF 1 · FOUCAULT’S PENDULUM', 540, 230, ss(seg(t, 80.5, 81)), { align: 'center', size: 24, wipe: seg(t, 80.5, 81.7) });
  serif('s_p1', 'Paris, 1851', 540, 300, ss(seg(t, 81.0, 81.6)), { size: 54, wipe: seg(t, 81.0, 82.0) });
  if (pa > 0) { ctx.save(); ctx.globalAlpha *= ss(pa); ctx.drawImage(PROOF.floorWash, 0, 0); ctx.restore(); }
  drawList(ctx, PROOF.floor, pa); drawS(ctx, PROOF.ring, seg(t, 80.6, 82.0)); drawList(ctx, PROOF.bracket, seg(t, 80.8, 81.6));
  // swing plane angle: still, then turning "hour by hour"
  const th = 135.6 * Math.PI / 180 * eio(seg(t, 84.8, 87.6));
  const kDone = Math.floor(th / (11.3 * Math.PI / 180) + 1e-6);
  for (let k = 0; k <= Math.min(12, kDone); k++) drawS(ctx, PROOF.traces[k], k < kDone ? 1 : seg(t, 82.2, 83.4));
  const ps = ss(seg(t, 81.4, 82.4)), psi = Math.sin(2 * Math.PI * (t - 80) / 2.5) * ps;
  const u = Math.cos(th) * 330 * psi, v = Math.sin(th) * 330 * .305 * psi;
  const bx = 540 + u, by = 1040 + v - 14 * (1 - Math.cos(psi * .9));
  ctx.beginPath(); ctx.ellipse(540 + u, 1160 + v, 30, 10, 0, 0, 7); ctx.fillStyle = rgba('#6b5440', .18 * ps); ctx.fill();
  if (pa > .3) {
    ctx.beginPath(); ctx.moveTo(540, 345); ctx.lineTo(540 + (bx - 540) * clamp((pa - .3) * 3), 345 + (by - 345) * clamp((pa - .3) * 3)); ctx.strokeStyle = rgba(INK, .8); ctx.lineWidth = 2.2; ctx.stroke();
    const ba = clamp((pa - .6) * 3);
    if (ba > 0) withSeed(61, () => { ctx.beginPath(); ctx.arc(bx, by, 30, 0, 7); ctx.fillStyle = rgba('#b8894a', .75 * ba); ctx.fill(); ctx.beginPath(); ctx.arc(bx - 8, by - 9, 10, 0, 7); ctx.fillStyle = rgba('#e8cf9a', .6 * ba); ctx.fill(); ctx.beginPath(); ctx.arc(bx, by, 30, 0, 7); ctx.strokeStyle = rgba(INK, .7 * ba); ctx.lineWidth = 2.4; ctx.stroke(); });
  }
  mono('m_0h', '0 h', 540 - 330 - 60, 1160, ss(seg(t, 83.0, 83.5)), { size: 24, align: 'right' });
  if (kDone >= 12) { const e1 = Math.cos(135.6 * Math.PI / 180) * 330, f1 = Math.sin(135.6 * Math.PI / 180) * 330 * .305; mono('m_12h', '12 h', 540 + e1 - 20, 1160 + f1 - 34, ss(seg(t, 87.6, 88.0)), { size: 24, align: 'right' }); }
  note('n_pend', t, 85.6, 92.0, 760, 1185, 640, 1300, 'the swing turns about 11° an hour', { size: 40, align: 'center', lead: 0, ldy: -26, bend: -10 });
  ctx.restore();
}
function drawStorm(t, ox) {
  ctx.save(); ctx.translate(ox, 0);
  mono('h_p2', 'PROOF 2 · HURRICANES', 540, 230, ss(seg(t, 89.8, 90.3)), { align: 'center', size: 24, wipe: seg(t, 89.8, 90.9) });
  serif('s_p2', 'the Coriolis effect', 540, 300, ss(seg(t, 90.2, 90.8)), { size: 54, wipe: seg(t, 90.2, 91.2) });
  const sea = seg(t, 89.9, 90.8);
  if (sea > 0) withSeed(71, () => { const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; pts.push([540 + Math.cos(a) * 440 * (1 + rnd(-.04, .04)), 780 + Math.sin(a) * 440 * (1 + rnd(-.04, .04))]); } washPoly(ctx, pts, '#a8c2c6', .35 * sea, 3, 4); });
  const p = seg(t, 90.2, 92.0), ang = (t - 90.2) * .42;
  ctx.translate(540, 780); ctx.rotate(-ang);
  if (p < 1) drawList(ctx, PROOF.storm, p); else ctx.drawImage(PROOF.stormSpr.cv, PROOF.stormSpr.x0, PROOF.stormSpr.y0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(ox, 0);
  // eye
  if (p > .4) { ctx.beginPath(); ctx.arc(540, 780, 22, 0, 7); ctx.fillStyle = rgba(PAPER, .9); ctx.fill(); ctx.strokeStyle = rgba(INK, .5); ctx.lineWidth = 2; ctx.stroke(); }
  // counterclockwise arrow around it
  const ap = seg(t, 92.4, 93.6);
  if (ap > 0) { const pts = []; for (let i = 0; i <= 30; i++) { const a = lerp(200, 330, i / 30) * Math.PI / 180; pts.push([540 + Math.cos(a) * 480, 780 - Math.sin(a) * 480]); } stroke(81, pts, 6, ACC, { prof: 'even', nb: 3, a: .85 }, ap); if (ap >= 1) { const a = 330 * Math.PI / 180, b = 336 * Math.PI / 180; arrowHead(540 + Math.cos(b) * 480, 780 - Math.sin(b) * 480, Math.atan2(-(Math.sin(b) - Math.sin(a)), Math.cos(b) - Math.cos(a)), 28, ACC); } }
  hand('h_ccw', 'counterclockwise, in the north', 540, 1320, seg(t, 93.0, 94.2), { align: 'center', size: 44 });
  mono('m_n', 'N ↑', 940, 420, ss(seg(t, 91.0, 91.5)), { size: 24, align: 'center' });
  ctx.restore();
}
function drawStars(t, ox) {
  ctx.save(); ctx.translate(ox, 0);
  mono('h_p3', 'PROOF 3 · STAR TRAILS', 540, 230, ss(seg(t, 96.5, 97.0)), { align: 'center', size: 24, wipe: seg(t, 96.5, 97.6) });
  serif('s_p3', 'a long exposure, facing north', 540, 300, ss(seg(t, 96.9, 97.5)), { size: 50, wipe: seg(t, 96.9, 97.9) });
  wipeDraw(PROOF.night, seg(t, 96.6, 97.8), 4);
  const sw = 1.35 * ss(seg(t, 97.4, 103.6)) + .02;
  if (t > 97.4) {
    ctx.save(); ctx.beginPath(); PROOF.nightClip.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip();
    ctx.lineCap = 'round';
    for (const s of PROOF.stars) { ctx.beginPath(); ctx.arc(540, 560, s.r, -s.a0, -s.a0 - sw, true); ctx.strokeStyle = rgba('#f4ecdc', s.al * ss(seg(t, 97.4, 97.9))); ctx.lineWidth = s.w; ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(540, 560, 5, 0, 7); ctx.fillStyle = rgba('#fff6e0', ss(seg(t, 97.4, 97.9))); ctx.fill();
  }
  note('n_pol', t, 98.4, 104, 548, 552, 640, 470, 'Polaris', { size: 44, col: '#f4ecdc', bend: 10 });
  ctx.restore();
}
function drawProofs(t) {
  const A = 1 - ss(seg(t, 103.0, 103.4)); if (t < 79.4 || A <= 0) return;
  const cam = monotone([[80, 0], [89.4, 0], [90.7, 1080], [95.9, 1080], [97.2, 2160]])(t);
  // the new sheet slides in from the right
  const sl = 1 - eio(seg(t, 79.5, 80.4));
  ctx.save(); ctx.translate(sl * W, 0);
  if (sl > 0) { const g = ctx.createLinearGradient(-40, 0, 0, 0); g.addColorStop(0, 'rgba(60,45,30,0)'); g.addColorStop(1, 'rgba(60,45,30,.18)'); ctx.fillStyle = g; ctx.fillRect(-40, 0, 40, H); }
  ctx.drawImage(PAPER_IMG, 0, 0);
  ctx.globalAlpha = A;
  if (cam < 1080) drawPendulum(t, -cam);
  if (cam > 0 && cam < 2160) drawStorm(t, 1080 - cam);
  if (cam > 1080) drawStars(t, 2160 - cam);
  ctx.globalAlpha = 1; ctx.restore();
}
function drawCoral(t) {
  const A = ss(seg(t, 103.4, 103.9)) * (1 - ss(seg(t, 109.6, 110.0))); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const sc = 1 + .12 * eio(seg(t, 103.8, 109.6));
  ctx.translate(540, 780); ctx.scale(sc, sc);
  const r = 480 * eo(seg(t, 103.8, 106.4));
  ctx.save(); ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, rr = r * (1 + .06 * Math.sin(a * 7 + 1)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.clip();
  ctx.drawImage(PROOF.coral, -450, -450); ctx.restore();
  note('n_cor', t, 105.4, 110, 300, -60, -330, -400, 'one year’s band: about 400 daily lines', { size: 40, bend: -20 });
  ctx.restore(); ctx.save(); ctx.globalAlpha = A;
  mono('m_400', '400 MILLION YEARS AGO', 540, 250, ss(seg(t, 104.0, 104.5)), { align: 'center', size: 26, wipe: seg(t, 104.0, 105.2) });
  serif('s_22', 'a day: about 22 hours', 540, 1290, ss(seg(t, 106.6, 107.2)), { size: 62, wipe: seg(t, 106.6, 107.8) });
  ctx.restore();
}
