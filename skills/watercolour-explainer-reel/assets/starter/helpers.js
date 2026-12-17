// ---------- scenes: everything painted on the one sheet ----------
const ACC = '#c8442a', INKB = '#6b5440';
let ctx, PAPER_IMG;
let TXT = [];                                       // every text drawn this frame, for readcheck
const reg = (id, text, x0, y0, x1, y1, pass) => TXT.push({ id, text, x0, y0, x1, y1, ...(pass ? { pass: true } : {}) });

function washPoly(c, pts, fill, a, passes = 3, jit = 5) {
  const ga = c.globalAlpha;
  for (let p = 0; p < passes; p++) {
    c.beginPath(); pts.forEach(([x, y], i) => { const yy = y + (i % 3 === 0 ? rnd(-jit, jit) : 0); i ? c.lineTo(x, yy) : c.moveTo(x, yy); });
    c.closePath(); c.globalAlpha = ga * Math.min(1, a / passes * 1.6); c.fillStyle = fill; c.fill();
  }
  c.globalAlpha = ga;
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
function wrap(txt, maxW) {
  if (ctx.measureText(txt).width <= maxW) return [txt];
  const words = txt.split(' '); let best = null;
  for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!best || m < best[0]) best = [m, [a, b]]; }
  return best[1];
}
