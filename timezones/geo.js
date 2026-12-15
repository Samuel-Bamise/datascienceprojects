// ---------- painted country specimens: Natural Earth shapes (China view), time-zone washes, brush-edge wipes ----------
// Each specimen lives in its own map units: u = (lon − lon0)·cos(lat0), v = −(lat − lat0)  (degrees of latitude).
// A view V = {s (px per degree), cx, cy (screen position of lon0/lat0)} places it on the sheet; the camera moves by changing V.
const D2R = Math.PI / 180;
function ringPath(P, rings, lon0, lat0, k) {
  for (const r of rings) { r.forEach(([lo, la], i) => i ? P.lineTo((lo - lon0) * k, -(la - lat0)) : P.moveTo((lo - lon0) * k, -(la - lat0))); P.closePath(); }
  return P;
}
function specimen(code, lon0, lat0) {
  const k = Math.cos(lat0 * D2R), SP = { lon0, lat0, k, zones: {} };
  SP.country = ringPath(new Path2D(), MAPS.COUNTRY[code], lon0, lat0, k);
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (const r of MAPS.COUNTRY[code]) for (const [lo, la] of r) { const u = (lo - lon0) * k, v = -(la - lat0); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  SP.bb = [u0, v0, u1, v1];
  return SP;
}
// add a zone made of regions; lonRange clips a region to a band of longitude (for the Sakha split and the sun bands)
function addZone(SP, key, rings, lonRange) {
  const z = SP.zones[key] || (SP.zones[key] = { parts: [] });
  z.parts.push({ path: ringPath(new Path2D(), rings, SP.lon0, SP.lat0, SP.k), lr: lonRange ? lonRange.map(l => (l - SP.lon0) * SP.k) : null });
}
const U = (SP, lon) => (lon - SP.lon0) * SP.k, Vv = (SP, lat) => -(lat - SP.lat0);
const toScr = (SP, V, lon, lat) => [V.cx + U(SP, lon) * V.s, V.cy + Vv(SP, lat) * V.s];
function applyView(V) { ctx.setTransform(V.s, 0, 0, V.s, V.cx, V.cy); }

// a wavy wipe edge in map units: everything west (dir 1) or east (dir −1) of uEdge
function wipeClip(SP, uEdge, dir, seed = 1) {
  const [, v0, , v1] = SP.bb, P = new Path2D(), far = 400 * dir;
  P.moveTo(uEdge - far, v0 - 20);
  for (let v = v0 - 20; v <= v1 + 20; v += .6) P.lineTo(uEdge + (Math.sin(v * .55 + seed) * .9 + (vnoise(v * .3 + seed * 7) - .5) * 1.6) * dir * -1, v);
  P.lineTo(uEdge - far, v1 + 20); P.closePath();
  ctx.clip(P);
}
// pigment granulation, anchored to the map so it travels with the camera
let PIG = null;
function buildPigment() {
  PIG = newCanvas(2400, 2400); const c = PIG.getContext('2d');
  withSeed(77, () => {
    for (let i = 0; i < 9000; i++) {
      const x = rnd(0, 2400), y = rnd(0, 2400), d = rnd(0, Math.PI * 2), L = rnd(10, 34);
      drawS(c, mk(qcurve(x, y, x + Math.cos(d) * L, y + Math.sin(d) * L * .6, rnd(-4, 4), 5), rnd(6, 16), pick(['#7d6a55', '#8a7660', '#6e6456', '#94826a']), { prof: 'leaf', nb: 0, a: rnd(.05, .12), rough: .35 }));
    }
    for (let i = 0; i < 260; i++) {                 // blooms: pale cauliflower edges
      const x = rnd(0, 2400), y = rnd(0, 2400), r = rnd(20, 70);
      c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = 'rgba(110,90,70,.07)'; c.lineWidth = rnd(2, 5); c.stroke();
    }
  });
}
// one wash layer: colour col over the given parts, revealed by a wipe (p 0..1) moving in direction dir across uRange
function paintLayer(SP, V, parts, col, p, o = {}) {
  if (p <= 0 || !col) return;
  const dir = o.dir ?? 1, [bu0, , bu1] = SP.bb, ur = o.ur || [bu0, bu1];
  ctx.save(); applyView(V);
  ctx.clip(SP.country);
  if (p < 1) { const ue = dir > 0 ? lerp(ur[0] - 2, ur[1] + 2, p) : lerp(ur[1] + 2, ur[0] - 2, p); wipeClip(SP, ue, dir, o.seed ?? 3); }
  for (const pt of parts) {
    ctx.save();
    if (pt.lr) { ctx.beginPath(); ctx.rect(pt.lr[0], -400, pt.lr[1] - pt.lr[0], 800); ctx.clip(); }
    if (pt.path) ctx.clip(pt.path);
    ctx.globalAlpha = (o.a ?? .82);
    ctx.fillStyle = col; ctx.fillRect(-400, -400, 800, 800);
    // pooled edge: the same pigment, darker, along the zone's edge
    if (pt.path && o.edge !== false) { ctx.globalAlpha = .55; ctx.strokeStyle = mixc(col, '#3d3129', .28); ctx.lineWidth = 3.2 / V.s; ctx.lineJoin = 'round'; ctx.stroke(pt.path); }
    ctx.restore();
  }
  ctx.restore();
}
// the country base: paper-tinted wash, pigment, coast
function paintBase(SP, V, p = 1, o = {}) {
  if (p <= 0) return;
  ctx.save(); applyView(V); ctx.clip(SP.country);
  if (p < 1) wipeClip(SP, lerp(SP.bb[0] - 2, SP.bb[2] + 2, p), 1, 9);
  ctx.globalAlpha = o.a ?? .9; ctx.fillStyle = o.col || '#e7dcc4'; ctx.fillRect(-400, -400, 800, 800);
  ctx.restore();
}
function paintFinish(SP, V, p = 1, o = {}) {
  if (p <= 0) return;
  ctx.save(); applyView(V); ctx.clip(SP.country);
  if (p < 1) wipeClip(SP, lerp(SP.bb[0] - 2, SP.bb[2] + 2, p), 1, 9);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.pig ?? .9;
  const sc = clamp(V.s / (o.sref || V.s), .5, 3);
  ctx.drawImage(PIG, V.cx - 1200 * sc, V.cy - 1200 * sc, 2400 * sc, 2400 * sc);
  ctx.restore();
  ctx.save(); applyView(V);
  if (p < 1) wipeClip(SP, lerp(SP.bb[0] - 2, SP.bb[2] + 2, p), 1, 9);
  ctx.lineJoin = 'round';
  ctx.globalAlpha = o.a ?? 1;
  ctx.strokeStyle = 'rgba(92,80,64,.35)'; ctx.lineWidth = 3.4 / V.s; ctx.stroke(SP.country);
  ctx.strokeStyle = 'rgba(43,37,32,.62)'; ctx.lineWidth = 1.3 / V.s; ctx.stroke(SP.country);
  ctx.restore();
}

// ---------- sky colour by local hour (palette as data) ----------
const SKY = [[0, '#6f7aa3'], [4, '#6f7aa3'], [6, '#e9b8a0'], [8, '#ecd39a'], [12, '#e2b65a'], [16, '#a9b98a'], [19, '#a796b8'], [22, '#6f7aa3'], [24, '#6f7aa3']];
function skyCol(h) {
  h = ((h % 24) + 24) % 24;
  for (let i = 0; i < SKY.length - 1; i++) if (h <= SKY[i + 1][0]) return mixc(SKY[i][1], SKY[i + 1][1], (h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]));
  return SKY[0][1];
}
const hhmm = h => { const m = ((Math.round(h * 60) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

// ---------- a painted clock face ----------
// h: hours (float, 0..24), r: radius. Hands are brush strokes built under a fixed seed.
function clockFace(id, x, y, r, h, p = 1, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(p * 1.4);
  const face = o.face || '#f6efe0';
  withSeed(Math.round(x * 3 + y), () => {
    ctx.beginPath(); ctx.arc(x, y, r * ss(seg(p, 0, .5)), 0, 7); ctx.fillStyle = rgba(face, .9); ctx.fill();
    if (o.tint) { ctx.beginPath(); ctx.arc(x, y, r * ss(seg(p, 0, .5)), 0, 7); ctx.fillStyle = rgba(o.tint, .55); ctx.fill(); }
    // rim: two loose brush passes
    for (let k = 0; k < 2; k++) { const a0 = rnd(0, 6.3); drawS(ctx, mk(Array.from({ length: 33 }, (_, i) => { const a = a0 + i / 32 * 6.5; return [x + Math.cos(a) * (r + k * 2), y + Math.sin(a) * (r + k * 2)]; }), Math.max(4, r * .07), o.rim || '#4a3b2e', { prof: 'even', nb: 2, a: .75 }), seg(p, .1 + k * .1, .6 + k * .1)); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = r * (i % 3 ? .84 : .78); drawS(ctx, mk(qcurve(x + Math.sin(a) * r0, y - Math.cos(a) * r0, x + Math.sin(a) * r * .92, y - Math.cos(a) * r * .92, 0, 3), Math.max(2, r * (i % 3 ? .03 : .05)), '#3d3129', { prof: 'even', nb: 0, a: .8 }), seg(p, .4, .7)); }
  });
  if (o.wedge) {                                  // the half / quarter hour, shaded
    const [m0, m1] = o.wedge; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * .74, -Math.PI / 2 + m0 / 60 * Math.PI * 2, -Math.PI / 2 + m1 / 60 * Math.PI * 2); ctx.closePath();
    ctx.fillStyle = rgba(o.wedgeCol || '#c8442a', .35 * seg(p, .6, 1)); ctx.fill();
  }
  if (o.q) {                                      // the quiz: a question mark instead of hands
    ctx.font = `600 ${Math.round(r * 1.1)}px "Cormorant Garamond"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba('#c8442a', .9 * o.q); ctx.fillText('?', x, y + r * .05);
  }
  const hp = seg(p, .6, 1), hha = (h % 12) / 12 * Math.PI * 2, mma = (h % 1) * Math.PI * 2, ha = o.q ? 1 - o.q : 1;
  if (hp > 0 && ha > 0) {
    ctx.globalAlpha *= ha;
    stroke(7 + Math.round(x), [[x, y], [x + Math.sin(hha) * r * .5, y - Math.cos(hha) * r * .5]], Math.max(4, r * .085), '#2b2520', { prof: 'tip', nb: 0, a: .92 }, hp);
    stroke(9 + Math.round(y), [[x, y], [x + Math.sin(mma) * r * .74, y - Math.cos(mma) * r * .74]], Math.max(3, r * .055), '#2b2520', { prof: 'tip', nb: 0, a: .9 }, hp);
    ctx.beginPath(); ctx.arc(x, y, Math.max(3, r * .06), 0, 7); ctx.fillStyle = rgba('#c8442a', .9 * hp); ctx.fill();
  }
  ctx.restore();
  if (o.label) mono(id + '_l', o.label, x, y + r + (o.ldy ?? 34), p, { align: 'center', size: o.lsize || 24, sp: 3 });
  if (o.read) mono(id + '_r', o.read, x, y + r + (o.rdy ?? 68), seg(p, .5, 1), { align: 'center', size: o.rsize || 30, w: 500, sp: 2 });
}
