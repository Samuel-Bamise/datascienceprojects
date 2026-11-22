// ---------- main: the globe sequences, diagrams, captions, render(t) ----------
const D2R = Math.PI / 180;
const OBS = [40, 0];                                       // "you": 40° N, 0° (the hill of the opening)
const eT = monotone([[0, 50], [17.5, 50], [21, 0], [29.4, 0], [31.6, 80], [35.8, 80], [37.4, 25], [46.6, 25], [48.5, 14]]);
const aT = monotone([[0, 0], [17.5, 0], [21, 23.4], [29.4, 23.4], [31.6, 0]]);
const cyT = monotone([[17.5, 960], [21, 860], [35.8, 860], [37.4, 720], [46.6, 720], [48.5, 560]]);
const RT = monotone([[17.5, 400], [21, 360], [35.8, 360], [37.4, 330], [48.5, 330]]);
const spinBase = t => t < 17 ? 0 : t < 20 ? 10 * (t - 17) ** 2 / 6 : 15 + 10 * (t - 20);
const spin = t => spinBase(t) + 360 * eio(seg(t, 37.6, 40.4));
const sunDir = t => { const k = ss(seg(t, 36, 38)); const v = [lerp(-1, -.78, k), lerp(0, .12, k), lerp(0, .6, k)], n = Math.hypot(...v); return v.map(x => x / n); };
function globeAt(t) {
  return { cx: 540, cy: cyT(t), R: RT(t), e: eT(t) * D2R, a: aT(t) * D2R, lonC: -180 - spin(t), sun: sunDir(t), night: ss(seg(t, 12, 16)), reveal: 1, alpha: 1 };
}
const BANDT = [[47.0, 48.8], [49.2, 51.0], [53.3, 54.8], [56.6, 57.9], [60.0, 61.2], [60.3, 61.5]];

// ---------- shots 1, 2 and 9: the hill, the pull-back ----------
function drawHook(t) {
  const sH = 1 + .06 * eio(seg(t, 0, 8));
  ctx.setTransform(sH, 0, 0, sH, 540 - 540 * sH, HZ - HZ * sH);
  drawSky(ss(seg(t, .3, 2.2)));
  drawSun(290, 945, 66, seg(t, .6, 2.4));
  wipeDraw(LANDL.far, seg(t, 1.2, 3.2), 1);
  wipeDraw(LANDL.mid, seg(t, 2.2, 4.2), 2);
  wipeDraw(LANDL.near, seg(t, 3.2, 5.4), 3);
  const tp = seg(t, 4.2, 6.6), T = LANDL.tree;
  ctx.translate(860, ridgeNear(860) + 8); if (tp >= 1) ctx.drawImage(T.spr.cv, T.spr.x0, T.spr.y0); else drawList(ctx, T.S, tp);
  ctx.setTransform(sH, 0, 0, sH, 540 - 540 * sH, HZ - HZ * sH);
  const sp = seg(t, 5.0, 6.4), Sb = LANDL.shrub;
  ctx.translate(150, ridgeNear(150) + 10); if (sp >= 1) ctx.drawImage(Sb.spr.cv, Sb.spr.x0, Sb.spr.y0); else drawList(ctx, Sb.S, sp);
  ctx.setTransform(sH, 0, 0, sH, 540 - 540 * sH, HZ - HZ * sH);
  drawBirds(t, fade2(t, 2.5, 8.6, 1, .8));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  serif('title', 'The Sun never rises.', 540, 430, 1 - ss(seg(t, 7.3, 8.0)), { size: 94, wipe: seg(t, .9, 2.3) });
}
function drawPull(t) {
  const k = eio(seg(t, 8, 17.5)), z = Math.exp(Math.log(42.4) * (1 - k)), Rs = 400 * z, topY = lerp(HZ, 560, k), cyG = topY + Rs;
  drawSky(1 - ss(seg(t, 8.4, 12)));
  drawSun(lerp(275, -20, k), lerp(942, 960, k), lerp(70, 130, k), 1);
  const gA = ss(seg(t, 14.0, 16.4));
  ctx.beginPath(); ctx.arc(540, cyG, Rs, 0, Math.PI * 2); ctx.fillStyle = rgba('#93ab74', .45 * ss(seg(t, 9, 12)) * (1 - ss(seg(t, 14.4, 16.0)))); ctx.fill();
  if (Rs < 3000 && gA > 0) { const G = globeAt(t); G.cy = cyG; G.R = Rs; G.reveal = gA; G.revealFrom = OBS; drawGlobe(ctx, G); if (gA > .6) drawYou(t, G); }
  drawBent(LANDL.all, z / 40, Rs, topY, 1 - ss(seg(t, 14.6, 16.4)));
  drawBirds(t, fade2(t, 2.5, 8.6, 1, .8));
}
function drawEnding(t) {
  drawSky(ss(seg(t, 110.6, 112.0)));
  drawSun(290, 945, 66, seg(t, 110.8, 112.4));
  const th = -4.2 * D2R * ss(seg(t, 113.2, 118.8));
  ctx.save(); ctx.translate(540, 1400); ctx.rotate(th); ctx.translate(-540, -1400);
  wipeDraw(LANDL.all, seg(t, 110.6, 112.8), 9);
  drawS(ctx, LANDL.grass, Math.min(.62, seg(t, 118.0, 119.1)));            // the brush lifts mid-stroke
  ctx.restore();
  drawBirds(t, fade2(t, 111.5, 122, 1, .5));
  note('n_hz', t, 115.0, 121.2, 420, 975, 300, 820, 'the horizon, dropping', { size: 40, bend: 16 });
}

// ---------- shots 2 to 5: the globe and its diagrams ----------
function drawYou(t, G) {
  const a = ss(seg(t, 14.6, 15.4)) * (1 - ss(seg(t, 64.0, 64.4)));
  const [x, y, z] = gproj(G, OBS[0], OBS[1]);
  if (a <= 0 || z < -.02) return;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fillStyle = rgba(PAPER, .85 * a); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, 7.5, 0, 7); ctx.fillStyle = rgba(ACC, .95 * a); ctx.fill();
  if (t < 18.7) note('n_you', t, 15.2, 18.7, x + 8, y - 8, x + 70, y - 110, 'you are here', { size: 42 });
}
function drawAxis(t, G) {
  const fA = 1 - ss(seg(t, 29.7, 30.3)); if (t < 20.2 || fA <= 0) return;
  ctx.save(); ctx.globalAlpha = fA;
  const C = [G.cx, G.cy], N = gproj(G, 90, 0), u = [(N[0] - C[0]) / G.R, (N[1] - C[1]) / G.R], R = G.R;
  const P = k => [C[0] + u[0] * R * k, C[1] + u[1] * R * k];
  { const a = P(-1.25), b = P(1.4); stroke(101, qcurve(a[0], a[1], b[0], b[1], 0, 24), 5, INK, { prof: 'even', nb: 3, a: .85, rough: .15 }, seg(t, 20.3, 22.6)); }
  mono('m_N', 'N', ...P(1.55), ss(seg(t, 21.8, 22.3)), { align: 'center', size: 28 });
  mono('m_S', 'S', ...P(-1.36), ss(seg(t, 21.8, 22.3)), { align: 'center', size: 28 });
  // the vertical (perpendicular to the orbit) and the orbit plane, dashed
  const dp = seg(t, 24.4, 25.2);
  if (dp > 0) {
    ctx.save(); ctx.setLineDash([12, 12]); ctx.strokeStyle = rgba(INK, .5); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(C[0], C[1]); ctx.lineTo(C[0], C[1] - 1.55 * R * dp); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(C[0] - 1.45 * R * dp, C[1]); ctx.lineTo(C[0] + 1.45 * R * dp, C[1]); ctx.stroke(); ctx.restore();
    const a0 = -Math.PI / 2, a1 = Math.atan2(u[1], u[0]), arc = [];
    for (let i = 0; i <= 12; i++) { const a = lerp(a0, a1, i / 12); arc.push([C[0] + Math.cos(a) * 1.2 * R, C[1] + Math.sin(a) * 1.2 * R]); }
    stroke(102, arc, 5, ACC, { prof: 'even', nb: 2, a: .85 }, seg(t, 24.8, 25.6));
    const am = (a0 + a1) / 2;
    mono('m_tilt', '23.4°', C[0] + Math.cos(am) * 1.36 * R, C[1] + Math.sin(am) * 1.36 * R, ss(seg(t, 25.2, 25.7)), { align: 'center', size: 30, w: 500 });
    hand('h_orb', 'orbit plane', 1050, C[1] + 34, seg(t, 25.0, 26.0), { size: 36, align: 'right' });
  }
  // Polaris
  const st = P(2.0), sp = seg(t, 26.6, 27.4);
  if (sp > 0) {
    const g = ctx.createRadialGradient(st[0], st[1], 0, st[0], st[1], 46); g.addColorStop(0, rgba('#f2cf7a', .6 * sp)); g.addColorStop(1, rgba('#f2cf7a', 0)); ctx.fillStyle = g; ctx.fillRect(st[0] - 50, st[1] - 50, 100, 100);
    stroke(103, qcurve(st[0] - 26, st[1], st[0] + 26, st[1], 0, 6), 6, '#c9962e', { prof: 'leaf', nb: 0, a: .9 }, sp);
    stroke(104, qcurve(st[0], st[1] - 30, st[0], st[1] + 30, 0, 6), 6, '#c9962e', { prof: 'leaf', nb: 0, a: .9 }, sp);
  }
  note('n_pol1', t, 26.7, 30.3, st[0] - 30, st[1] + 6, st[0] - 60, st[1] + 4, 'Polaris, the North Star', { size: 40, align: 'right', lead: 10, ldy: 0, bend: 0 });
  ctx.restore();
}
function drawSpinArrow(t, G) {
  const A = fade2(t, 31.4, 36.2, .3, .5); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const r = 1.16 * G.R, pts = []; for (let i = 0; i <= 30; i++) { const a = lerp(35, 145, i / 30) * D2R; pts.push([G.cx + Math.cos(a) * r, G.cy - Math.sin(a) * r]); }
  const p = seg(t, 31.6, 33.0); stroke(111, pts, 7, ACC, { prof: 'even', nb: 3, a: .9 }, p);
  if (p >= 1) { const a = 145 * D2R, b = 151 * D2R; arrowHead(G.cx + Math.cos(b) * r, G.cy - Math.sin(b) * r, Math.atan2(-(Math.sin(b) - Math.sin(a)), Math.cos(b) - Math.cos(a)), 30, ACC); }
  hand('h_ccw1', 'counterclockwise', 540, G.cy - r - 64, seg(t, 32.4, 33.4), { align: 'center', size: 46 });
  mono('m_we', 'WEST → EAST', 540, G.cy - r - 128, ss(seg(t, 33.2, 33.6)), { align: 'center', size: 24, wipe: seg(t, 33.2, 34.2) });
  mono('m_np', 'NORTH POLE', 540, G.cy + r + 40, ss(seg(t, 31.8, 32.2)), { align: 'center', size: 22 });
  ctx.restore();
}
const fmtHM = m => `${Math.floor(m / 60)} h ${String(Math.floor(m % 60)).padStart(2, '0')} m`;
function drawDay(t, G) {
  const A = fade2(t, 36.9, 47.3, .4, .5); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const fr = eio(seg(t, 37.6, 40.4)), counting = t < 40.4;
  mono('m_one', 'ONE FULL TURN', 540, 236, 1, { align: 'center', size: 22, wipe: seg(t, 37.0, 37.8) });
  mono(counting ? 'm_cnt_run' : 'm_cnt', fmtHM(fr * (23 * 60 + 56)), 540, 300, 1, { align: 'center', size: 44, w: 500, sp: 3, pass: counting });
  ctx.restore();
  // the orbit inset: why a solar day is 4 minutes longer
  const B = fade2(t, 41.0, 47.3, .5, .5); if (B <= 0) return;
  ctx.save(); ctx.globalAlpha = B;
  const SX = 150, SY = 1210, OR = 400, phi = lerp(-9, 9, seg(t, 41.4, 43.5)) * D2R;
  drawSun(SX, SY, 34, seg(t, 41.0, 41.8));
  ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = rgba(INKB, .55); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(SX, SY, OR, 16 * D2R, -16 * D2R, true); ctx.stroke(); ctx.restore();
  const ex = SX + OR * Math.cos(phi), ey = SY - OR * Math.sin(phi);
  ctx.beginPath(); ctx.arc(ex, ey, 30, 0, 7); ctx.fillStyle = rgba('#86a9bd', .85); ctx.fill(); ctx.strokeStyle = rgba(INK, .5); ctx.lineWidth = 2; ctx.stroke();
  const psi0 = 171 * D2R, psi = psi0 + 360 * D2R * eio(seg(t, 41.4, 43.5)) + 18 * D2R * eio(seg(t, 43.7, 44.3));
  const kx = ex + Math.cos(psi) * 64, ky = ey - Math.sin(psi) * 64;
  ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(kx, ky); ctx.strokeStyle = rgba(INK, .85); ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(kx, ky, 6.5, 0, 7); ctx.fillStyle = rgba(ACC, .95); ctx.fill();
  const lp = seg(t, 44.3, 44.9);
  if (lp > 0) { ctx.save(); ctx.setLineDash([4, 8]); ctx.strokeStyle = rgba(ACC, .7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(lerp(kx, SX + 40, lp), lerp(ky, SY, lp)); ctx.stroke(); ctx.restore(); }
  mono('m_side', '23 h 56 m: one turn', 640, 1120, ss(seg(t, 43.5, 43.9)), { size: 22, sp: 2 });
  mono('m_sol', '+ 4 min, Sun again: 24 h', 640, 1170, ss(seg(t, 44.3, 44.7)), { size: 22, sp: 2 });
  hand('h_nts', 'not to scale', 90, 1300, seg(t, 42.0, 43.0), { size: 34, a: .7 });
  ctx.restore();
}
const ROWS = [[0, '0°', 1674, '1,670 km/h', 47.4, 0], [1, '45°', 1184, '1,180 km/h', 53.5, 2], [2, '60°', 837, '835 km/h', 56.9, 3], [3, '90°', 0, '0 km/h', 60.3, 5]];
function drawSpeed(t, G) {
  const A = ss(seg(t, 47.1, 47.6)) * (1 - ss(seg(t, 64.0, 64.6))); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  mono('m_sp', 'HOW FAST THE GROUND MOVES', 110, 960, 1, { size: 22, sp: 3, wipe: seg(t, 47.0, 48.0) });
  for (const [i, lab, v, txt, t0, band] of ROWS) {
    if (t < t0) continue;
    const y = 1030 + i * 74, L = 600 * v / 1674, p = seg(t, t0, t0 + 1.1);
    mono('m_lat' + i, lab, 110, y, ss(seg(t, t0, t0 + .3)), { size: 26 });
    if (L > 0) stroke(120 + i, qcurve(220, y, 220 + L, y + 1, -2, 14), 30, SPEEDC[band], { prof: 'even', nb: 6, a: .85, rough: .12 }, p);
    else { ctx.beginPath(); ctx.arc(232, y, 9 * ss(p), 0, 7); ctx.fillStyle = rgba(SPEEDC[band], .9); ctx.fill(); }
    mono('m_v' + i, txt, 220 + L + (L > 0 ? 22 : 34), y, ss(seg(t, t0 + .8, t0 + 1.2)), { size: 26, w: 500, sp: 2 });
  }
  hand('h_pole', 'turns in place', 470, 1252, seg(t, 61.2, 62.2), { size: 38 });
  const [ex, ey] = gproj(G, 0, G.lonC + 62);
  note('n_eq', t, 47.6, 64.0, ex, ey, 950, ey - 170, 'equator', { size: 42, align: 'center', lead: 0, bend: -12 });
  ctx.restore();
}
function drawGlobeScene(t) {
  if (t < 17.5 || t > 66.8) return;
  const G = globeAt(t);
  drawSun(-20, G.cy, 130, 1, 1 - ss(seg(t, 36.4, 37.6)) * .55);
  if (t >= 46.9) G.bands = BANDT.map(([a, b]) => seg(t, a, b));
  drawGlobe(ctx, G);
  drawYou(t, G); drawAxis(t, G); drawSpinArrow(t, G); drawDay(t, G); drawSpeed(t, G);
}

// ---------- captions: serif italic on the paper, above Instagram's bottom UI ----------
function wrap(txt, maxW) {
  if (ctx.measureText(txt).width <= maxW) return [txt];
  const words = txt.split(' '); let best = null;
  for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!best || m < best[0]) best = [m, [a, b]]; }
  return best[1];
}
function drawCaptions(t) {
  for (const c of CAP) {
    if (c.hide || t < c.t0 || t > c.t1) continue;
    const a = ss(seg(t, c.t0, c.t0 + .25)) * (1 - ss(seg(t, c.t1 - .35, c.t1)));
    let size = 48; ctx.font = `italic 500 ${size}px "Cormorant Garamond"`;
    let L = wrap(c.text, 900);
    while (Math.max(...L.map(l => ctx.measureText(l).width)) > 960 && size > 38) { size -= 2; ctx.font = `italic 500 ${size}px "Cormorant Garamond"`; L = wrap(c.text, 900); }
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = rgba(PAPER, .97); ctx.shadowBlur = 20; ctx.fillStyle = rgba(INK, .8 * a);
    const y0 = L.length === 1 ? 1430 : 1402;
    L.forEach((l, i) => { ctx.fillText(l, 540, y0 + i * size * 1.18); ctx.fillText(l, 540, y0 + i * size * 1.18); });
    ctx.restore();
  }
}

// ---------- the frame ----------
function render(t) {
  TXT = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(PAPER_IMG, 0, 0);
  if (t < 8) drawHook(t);
  else if (t < 17.6) drawPull(t);
  drawGlobeScene(t);
  if (t > 64.3 && t < 67) drawMist(seg(t, 64.4, 66.6), 2);
  if (t > 66.3 && t < 78.7) drawPlaneScene(t);
  if (t > 75.9 && t < 79.6) drawMist(seg(t, 76.0, 78.4), 3);
  if (t >= 79.4 && t < 103.5) drawProofs(t);
  if (t > 102.3 && t < 103.8) drawMist(seg(t, 102.4, 103.6), 4);
  if (t > 103.3 && t < 110.1) drawCoral(t);
  if (t > 109.1 && t < 110.7) drawMist(seg(t, 109.2, 110.6), 5);
  if (t >= 110.4) drawEnding(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  drawCaptions(t);
  if (location.search.includes('tex')) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, 600); ctx.drawImage(TEX, 0, 0, 1080, 540); }
}
window.render = render;
window.TEXTS = t => { render(t); return TXT; };
(async () => {
  ctx = document.getElementById('c').getContext('2d');
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['italic 500 48px "Cormorant Garamond"', '500 48px "Cormorant Garamond"', '500 40px Caveat', '400 26px "IBM Plex Mono"', '500 26px "IBM Plex Mono"'].map(f => document.fonts.load(f)));
  buildTexture(); buildLand(); buildPlane(); buildProofs();
  window.READY = true;
})();
