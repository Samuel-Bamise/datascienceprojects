// ---------- the painted globe: an equirectangular watercolour texture, mapped per pixel onto an orthographic sphere ----------
// Coastlines only (Natural Earth 1:50m land), no borders. China is drawn whole: Taiwan and Hainan in the same colour
// as the mainland (they are in the land data), plus the South China Sea islands, the dashed line, and the Diaoyu Islands
// with Chiwei Yu, added below (DIRECTOR.md §13).
const TW = 2048, TH = 1024, D2R_ = Math.PI / 180;
const tx_ = lon => (lon + 180) / 360 * TW, ty_ = lat => (90 - lat) / 180 * TH;
let TEX = null, TEXD = null, GRAIN = null;
const SCS_ISLANDS = [[112.0, 16.5, 3.2], [111.6, 16.3, 1.6], [112.7, 16.0, 1.4], [114.3, 15.9, 1.6], [116.75, 20.7, 1.8], [114.3, 10.4, 2.4], [115.8, 10.0, 1.4], [113.0, 9.0, 1.4], [114.8, 8.7, 1.3], [112.3, 4.0, 1.2], [123.48, 25.75, 1.4], [124.56, 25.92, 1.1]];
const SCS_DASH = [[[109.6, 16.3], [109.7, 15.0]], [[109.6, 12.5], [109.4, 11.3]], [[110.0, 8.0], [110.9, 6.9]], [[112.0, 3.9], [113.2, 3.6]], [[115.5, 6.0], [116.3, 7.2]], [[118.0, 9.9], [118.6, 11.0]], [[119.0, 14.5], [119.0, 15.7]], [[119.6, 18.0], [120.1, 19.0]], [[121.0, 20.7], [121.6, 21.6]], [[122.6, 23.8], [122.9, 24.6]]];

// land colour by latitude, quantised into bands (paint, not software)
const LANDB = [[90, '#ebe7db'], [74, '#ebe7db'], [68, '#9fb090'], [56, '#97ab84'], [46, '#a5b27f'], [14, '#a3b17c'], [8, '#8daa6c'], [-8, '#8daa6c'], [-14, '#a3b17c'], [-56, '#a5b27f'], [-62, '#ebe8de'], [-90, '#ebe8de']];

function buildTexture() {
  const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
  const c = cv.getContext('2d');
  // ocean: a pale wash, then horizontal brush strokes of slightly different blues
  c.fillStyle = '#d7e3e6'; c.fillRect(0, 0, TW, TH);
  const og = c.createLinearGradient(0, 0, 0, TH);
  og.addColorStop(0, '#adc6d1'); og.addColorStop(.25, '#a9c3cf'); og.addColorStop(.5, '#9dbccb'); og.addColorStop(.75, '#a9c3cf'); og.addColorStop(1, '#b0c7d1');
  c.globalAlpha = .9; c.fillStyle = og; c.fillRect(0, 0, TW, TH); c.globalAlpha = 1;
  withSeed(11, () => {
    for (let i = 0; i < 260; i++) {
      const y = rnd(0, TH), x = rnd(-200, TW), L = rnd(160, 520);
      drawS(c, mk(qcurve(x, y, x + L, y + rnd(-6, 6), rnd(-8, 8), 12), rnd(14, 46), pick(['#8fb1c3', '#7fa3b8', '#a6c2cf', '#9bbac8', '#86a9bd']), { prof: 'leaf', nb: 4, a: rnd(.12, .26) }));
    }
  });
  // land mask path (even-odd keeps lakes as holes). Rings that cross the antimeridian are unwrapped and drawn at
  // −360/0/+360; a ring that circles the pole (Antarctica) is closed through the pole.
  const path = new Path2D();
  for (const r of LAND) {
    const u = [[r[0][0], r[0][1]]];
    for (let i = 1; i < r.length; i++) { let lo = r[i][0]; const pl = u[i - 1][0]; while (lo - pl > 180) lo -= 360; while (lo - pl < -180) lo += 360; u.push([lo, r[i][1]]); }
    const span = u[u.length - 1][0] - u[0][0];
    if (Math.abs(span) > 180) { const pole = u.reduce((s, p) => s + p[1], 0) < 0 ? -90 : 90; u.push([u[u.length - 1][0], pole], [u[0][0], pole]); }
    for (const off of [-360, 0, 360]) { u.forEach(([lo, la], i) => i ? path.lineTo(tx_(lo + off), ty_(la)) : path.moveTo(tx_(lo + off), ty_(la))); path.closePath(); }
  }
  c.save(); c.clip(path, 'evenodd');
  const lg = c.createLinearGradient(0, 0, 0, TH);
  for (const [la, col] of LANDB) lg.addColorStop(clamp((90 - la) / 180), col);
  c.fillStyle = lg; c.fillRect(0, 0, TW, TH);
  // dry regions as ochre washes, ice as near-paper
  withSeed(14, () => {
  const blob = (lo0, lo1, la0, la1, col, a) => { const x = tx_((lo0 + lo1) / 2), y = ty_((la0 + la1) / 2), rx = (lo1 - lo0) / 360 * TW / 2, ry = (la1 - la0) / 180 * TH / 2;
    c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .2, 0, 0, rx); g.addColorStop(0, rgba(col, a)); g.addColorStop(.7, rgba(col, a * .8)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-rx, -rx, 2 * rx, 2 * rx); c.restore(); };
  for (const [lo0, lo1, la0, la1] of [[-18, 36, 13, 33], [34, 60, 12, 32], [52, 76, 24, 37], [116, 146, -33, -18], [12, 27, -29, -17], [76, 118, 36, 47], [-118, -102, 24, 38], [-76, -66, -30, -15], [-72, -64, -50, -38]]) { for (let q = 0; q < 3; q++) { const jx = (lo1 - lo0) * rnd(-.15, .15), jy = (la1 - la0) * rnd(-.15, .15), k = rnd(.7, 1); blob(lo0 + jx + (lo1 - lo0) * (1 - k) / 2, lo1 + jx - (lo1 - lo0) * (1 - k) / 2, la0 + jy, la1 + jy, '#d9b885', .45); } }
  blob(-74, -12, 59, 84, '#ece8dc', 1); blob(-74, -12, 66, 82, '#ece8dc', 1);
  });
  // pigment texture inside the land: dabs of darker and lighter variants
  withSeed(12, () => {
    for (let i = 0; i < 5200; i++) {
      const x = rnd(0, TW), y = rnd(0, TH), la = 90 - y / TH * 180, a = Math.abs(la);
      const set = a > 70 ? ['#d9d7cc', '#cfd3cf'] : ['#7f9a74', '#8ea47e', '#91a066', '#9aa86f', '#b0b07a', '#c4a874', '#6f9a58'];
      const d = rnd(0, Math.PI * 2), L = rnd(8, 26);
      drawS(c, mk(qcurve(x, y, x + Math.cos(d) * L, y + Math.sin(d) * L * .5, rnd(-3, 3), 5), rnd(5, 12), pick(set), { prof: 'leaf', nb: 0, a: rnd(.18, .4), rough: .3 }));
    }
  });
  c.restore();
  // pooled pigment along the coasts
  c.lineJoin = 'round';
  c.strokeStyle = 'rgba(92,104,84,.38)'; c.lineWidth = 2.4; c.stroke(path);
  c.strokeStyle = 'rgba(60,50,40,.28)'; c.lineWidth = .9; c.stroke(path);
  // South China Sea islands, Diaoyu Islands and Chiwei Yu (too small for the 1:50m data), and the dashed line
  for (const [lo, la, r] of SCS_ISLANDS) { c.beginPath(); c.arc(tx_(lo), ty_(la), r * 1.2 + .6, 0, 7); c.fillStyle = '#86a666'; c.fill(); c.lineWidth = .7; c.strokeStyle = 'rgba(60,50,40,.55)'; c.stroke(); }
  c.strokeStyle = 'rgba(90,70,52,.95)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const [[a, b], [d, e]] of SCS_DASH) { c.beginPath(); c.moveTo(tx_(a), ty_(b)); c.lineTo(tx_(d), ty_(e)); c.stroke(); }
  TEX = cv; TEXD = c.getImageData(0, 0, TW, TH).data;
  // screen-space pigment granulation, tiled
  GRAIN = new Float32Array(256 * 256);
  withSeed(13, () => { for (let i = 0; i < GRAIN.length; i++) GRAIN[i] = RNG(); });
  const sm = new Float32Array(GRAIN.length);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let s = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) s += GRAIN[((y + dy) & 255) * 256 + ((x + dx) & 255)]; sm[y * 256 + x] = s / 25; }
  GRAIN = sm;
}

// speed bands (palette as data): |lat| band → colour; equator warm and fast, pole pale and still
const SPEEDB = [[15, [200, 100, 46]], [30, [211, 138, 69]], [45, [217, 169, 94]], [60, [185, 182, 138]], [75, [143, 169, 179]], [90, [169, 193, 204]]];
const SPEEDC = SPEEDB.map(([, c]) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''));

// 2D value noise on the sphere surface for wash edges
const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function vn2(x, y) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); }

// Globe state G: {cx, cy, R, e (viewer latitude, rad), a (screen roll, rad), lonC (deg, central meridian), sun:[x,y,z] (view coords),
// night (0..1), reveal (0..1, wash blooming in), bands: [p0..p5] (0..1 each), alpha}
const GBUF = { cv: null, c: null, img: null, w: 0, h: 0 };
function drawGlobe(ctx, G) {
  const S = .5;                                   // render at half resolution, scaled up: softer, like a wash
  const x0 = Math.max(0, Math.floor(G.cx - G.R - 2)), x1 = Math.min(W, Math.ceil(G.cx + G.R + 2));
  const y0 = Math.max(0, Math.floor(G.cy - G.R - 2)), y1 = Math.min(H, Math.ceil(G.cy + G.R + 2));
  if (x1 <= x0 || y1 <= y0) return;
  const w = Math.ceil((x1 - x0) * S), h = Math.ceil((y1 - y0) * S);
  if (!GBUF.cv || GBUF.w < w || GBUF.h < h) { GBUF.cv = document.createElement('canvas'); GBUF.cv.width = GBUF.w = Math.max(w, 600); GBUF.cv.height = GBUF.h = Math.max(h, 980); GBUF.c = GBUF.cv.getContext('2d'); GBUF.img = GBUF.c.createImageData(GBUF.w, GBUF.h); }
  const img = GBUF.img, D = img.data; D.fill(0);
  const ce = Math.cos(G.e), se = Math.sin(G.e), ca = Math.cos(G.a), sa = Math.sin(G.a);
  const [sx, sy, sz] = G.sun, R = G.R, D2R = D2R_;
  const bands = G.bands || null, rev = G.reveal ?? 1, night = G.night ?? 1, nightCol = [.7, .73, .86], RF = G.revealFrom ? [Math.cos(G.revealFrom[0] * D2R) * Math.sin(G.revealFrom[1] * D2R), Math.sin(G.revealFrom[0] * D2R), Math.cos(G.revealFrom[0] * D2R) * Math.cos(G.revealFrom[1] * D2R)] : null;
  for (let j = 0; j < h; j++) {
    const py = y0 + j / S, yy = -(py - G.cy) / R;
    for (let i = 0; i < w; i++) {
      const px = x0 + i / S, xx = (px - G.cx) / R, rr = xx * xx + yy * yy;
      const ang = Math.atan2(yy, xx), edge = 1 + .012 * (vn2(ang * 9, 3.1) - .5);
      if (rr > edge * edge) continue;
      const zz = Math.sqrt(Math.max(0, 1 - Math.min(1, rr)));
      // view → body
      const X = xx * ca - yy * sa, Yp = xx * sa + yy * ca, Zp = zz;
      const Y = Yp * ce + Zp * se, Z = -Yp * se + Zp * ce;
      const lat = Math.asin(clamp(Y, -1, 1)) / D2R; let lon = Math.atan2(X, Z) / D2R + G.lonC;
      lon = ((lon + 180) % 360 + 360) % 360 - 180;
      // wash blooming in: blotchy threshold on the surface
      if (rev < 1) {
        let bl = vn2(lon * .06 + 3, lat * .06) * .6 + vn2(lon * .19, lat * .19 + 7) * .4;
        if (RF) { const cl = Math.cos(lat * D2R), dot = RF[0] * cl * Math.sin(lon * D2R) + RF[1] * Math.sin(lat * D2R) + RF[2] * cl * Math.cos(lon * D2R); bl = bl * .35 + Math.acos(clamp(dot, -1, 1)) / Math.PI * .9; }
        if (bl > rev * 1.25 - .05) continue;
      }
      const ti = (Math.min(TH - 1, Math.floor((90 - lat) / 180 * TH)) * TW + Math.min(TW - 1, Math.floor((lon + 180) / 360 * TW))) * 4;
      let r = TEXD[ti], g = TEXD[ti + 1], b = TEXD[ti + 2];
      const pf = clamp((Math.abs(lat) - 76) / 10);
      if (pf > 0) { const pc = lat > 0 ? [176, 200, 210] : [233, 230, 220]; r = lerp(r, pc[0], pf); g = lerp(g, pc[1], pf); b = lerp(b, pc[2], pf); }
      if (bands) {
        const al = Math.abs(lat); let k = 0; while (k < 5 && al > SPEEDB[k][0]) k++;
        const bp = bands[k], lo = k ? SPEEDB[k - 1][0] : 0, wob = (vn2(lon * .12, lat * .3) - .5) * 5;
        if (bp > 0 && al + wob < lo + (SPEEDB[k][0] - lo) * bp * 1.25 + (bp >= 1 ? 99 : 0)) {
          const m = .62 * Math.min(1, bp * 2), cc = SPEEDB[k][1];
          r = lerp(r, cc[0] * .55 + r * .45, m); g = lerp(g, cc[1] * .55 + g * .45, m); b = lerp(b, cc[2] * .55 + b * .45, m);
        }
      }
      // light: soft terminator with a wet, wavy edge
      const dl = xx * sx + yy * sy + zz * sz + (vn2(lon * .08 + 11, lat * .08) - .5) * .12;
      const day = clamp((dl + .1) / .2);
      const nm = 1 - night * (1 - day);
      r *= lerp(nightCol[0], 1, nm); g *= lerp(nightCol[1], 1, nm); b *= lerp(nightCol[2], 1, nm);
      // pooled edge at the limb, pigment granulation
      const limb = 1 - .16 * Math.pow(clamp((Math.sqrt(rr) - .9) / .1), 2);
      const gr = 1 - .07 * GRAIN[((Math.floor(py * .5) & 255) << 8) | (Math.floor(px * .5) & 255)];
      const k2 = limb * gr, o = (j * GBUF.w + i) * 4;
      D[o] = r * k2; D[o + 1] = g * k2; D[o + 2] = b * k2;
      D[o + 3] = 255 * Math.min(1, (edge - Math.sqrt(rr)) * R * .9) * (G.alpha ?? 1);
    }
  }
  GBUF.c.clearRect(0, 0, GBUF.w, GBUF.h); GBUF.c.putImageData(img, 0, 0, 0, 0, w, h);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(GBUF.cv, 0, 0, w, h, x0, y0, w / S, h / S);
  ctx.restore();
}
// body (lat, lon) → screen [x, y, z]; z > 0 is the near side
function gproj(G, lat, lon) {
  const D2R = Math.PI / 180, la = lat * D2R, lp = (lon - G.lonC) * D2R;
  const X = Math.cos(la) * Math.sin(lp), Y = Math.sin(la), Z = Math.cos(la) * Math.cos(lp);
  const ce = Math.cos(G.e), se = Math.sin(G.e), Yp = Y * ce - Z * se, Zp = Y * se + Z * ce;
  const ca = Math.cos(G.a), sa = Math.sin(G.a), xx = X * ca + Yp * sa, yy = -X * sa + Yp * ca;
  return [G.cx + xx * G.R, G.cy - yy * G.R, Zp];
}
