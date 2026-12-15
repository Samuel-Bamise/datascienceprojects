// ======================================================================================
// What Time Is It There? — every scene is a pure function of t, painted on one sheet
// ======================================================================================
let RU, CN, IN_, AU, US, TOWN, TRAIN, STEAM;
const BLUE = '#45577a';

// ---------- paper, page turns, chapter tab ----------
function paper() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(PAPER_IMG, 0, 0); }
// a new sheet slides over from the right; drawNew draws on it
function pageTurn(t, t0, dur, drawNew) {
  const e = eio(seg(t, t0, t0 + dur)); if (e <= 0) return false;
  const x = W * (1 - e);
  ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x + 1, H); ctx.clip();
  ctx.translate(x * .25, 0);                                    // the new sheet arrives with a little parallax
  ctx.drawImage(PAPER_IMG, 0, 0); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x + 1, H); ctx.clip(); drawNew(); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (e < 1) {                                                  // the sheet's edge: a soft shadow on the old page, a light lip on the new
    const g = ctx.createLinearGradient(x - 60, 0, x, 0); g.addColorStop(0, 'rgba(60,45,30,0)'); g.addColorStop(1, 'rgba(60,45,30,.22)');
    ctx.fillStyle = g; ctx.fillRect(x - 60, 0, 60, H);
    const g2 = ctx.createLinearGradient(x, 0, x + 26, 0); g2.addColorStop(0, 'rgba(255,250,240,.6)'); g2.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.fillStyle = g2; ctx.fillRect(x, 0, 26, H);
  }
  return e >= 1;
}
function drawChapter(t) {
  let cur = null, t0 = 0;
  for (const [tc, name] of CHAP) if (t >= tc + .3) { cur = name; t0 = tc + .3; }
  if (cur) hand('chap', cur, 60, 150, seg(t, t0, t0 + .8), { size: 40, col: INKB, w: 600, pass: true });
  // painted progress stripe along the top edge
  const p = t / DUR;
  stroke(5, [[0, 92], [W * p, 92 + Math.sin(p * 9) * 2]], 7, ACC, { prof: 'even', nb: 0, a: .55, rough: .15 }, 1);
}

// ---------- big statements ----------
function bigNum(id, txt, x, y, size, a, o = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.font = `600 ${size}px "Cormorant Garamond"`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const w = ctx.measureText(txt).width; if (ctx.globalAlpha * a > .3) reg(id, txt, x - w / 2, y - size * .7, x + w / 2, y, o.pass);
  const sc = 1 + .25 * (1 - eo(seg(a, 0, 1)));                    // pops in, settles
  ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(a);
  ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 26; ctx.fillStyle = rgba(o.col || INK, .92);
  ctx.fillText(txt, 0, 0); ctx.shadowBlur = 0; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
// a vermilion rubber stamp: thumps in (scale 1.4 → 1), slightly rotated, ink texture by dashes
function stamp(id, txt, x, y, t, t0, o = {}) {
  if (t < t0) return; const k = seg(t, t0, t0 + .18), a = (o.a ?? 1) * clamp(k * 2);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.06); const sc = 1 + .4 * (1 - eo(k)); ctx.scale(sc, sc);
  ctx.font = `500 ${o.size || 34}px "IBM Plex Mono"`; ctx.letterSpacing = '5px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + 44, h = (o.size || 34) + 30;
  ctx.globalAlpha *= a; reg(id, txt, x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  ctx.strokeStyle = rgba(ACC, .85); ctx.lineWidth = 4; ctx.setLineDash([26, 3, 40, 2]); ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 1.5; ctx.setLineDash([]); ctx.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);
  ctx.fillStyle = rgba(ACC, .88); ctx.fillText(txt, 0, 2);
  ctx.globalCompositeOperation = 'destination-out';            // worn rubber: a few speckles knocked out
  withSeed(Math.round(x + y), () => { for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc(rnd(-w / 2, w / 2), rnd(-h / 2, h / 2), rnd(.6, 2.2), 0, 7); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill(); } });
  ctx.restore();
}
// a painted down-arrow
function arrowDown(x, y0, y1, p, col = INK) {
  if (p <= 0) return;
  stroke(31, qcurve(x, y0, x, y1, 14, 10), 7, col, { prof: 'even', nb: 2, a: .85 }, seg(p, 0, .7));
  if (p > .7) arrowHead(x, y1, Math.PI / 2, 26, col, .9 * seg(p, .7, 1));
}

// ---------- the specimens ----------
function buildSpecimens() {
  RU = specimen('RUS', 105, 62);
  for (const r of MAPS.RUS_REG) {
    if (r.z === 'sakha') { addZone(RU, 9, r.r, [100, 136]); addZone(RU, 10, r.r, [136, 146]); addZone(RU, 11, r.r, [146, 170]); }
    else addZone(RU, r.z, r.r);
  }
  CN = specimen('CHN', 104, 36);
  for (let z = 5; z <= 9; z++) CN.zones['s' + z] = { parts: [{ path: null, lr: [(15 * z - 7.5 - 104) * CN.k, (15 * z + 7.5 - 104) * CN.k] }] };
  IN_ = specimen('IND', 82.5, 22);
  for (const z of [5, 6]) IN_.zones['s' + z] = { parts: [{ path: null, lr: [(15 * z - 7.5 - 82.5) * IN_.k, (15 * z + 7.5 - 82.5) * IN_.k] }] };
  AU = specimen('AUS', 133.5, -27);
  for (const r of MAPS.AUS_REG) addZone(AU, r.n, r.r);
  US = specimen('US48', -96, 38);
}
const allParts = SP => Object.values(SP.zones).flatMap(z => z.parts);
// Russia: zone colour = the sky at that zone's local hour when it is utc o'clock
function paintRussia(V, p, utc, o = {}) {
  paintBase(RU, V, p.base);
  for (let z = 2; z <= 12; z++) paintLayer(RU, V, RU.zones[z].parts, skyCol(utc + z), p.zones(z), { a: .85, seed: z });
  paintFinish(RU, V, p.base, { sref: 12.4 });
}
const RU_LAB = { 2: [21, 54.6], 3: [42, 60], 4: [49, 53.2], 5: [64, 62], 6: [73.4, 56.2], 7: [90, 63], 8: [106, 58], 9: [121, 62], 10: [137, 54], 11: [152, 65], 12: [167, 64.5] };

// ======================================================================================
// HOOK (0 – 10.2): 11 zones vs 1
// ======================================================================================
const VR_HOOK = { s: 12.4, cx: 540, cy: 520 }, VC_HOOK = { s: 12.4, cx: 540, cy: 1070 };
function drawHook(t) {
  const lift = ss(seg(t, T.hookTease, T.hookTease + .8)) * 110;
  const VR = { ...VR_HOOK, cy: VR_HOOK.cy - lift }, VC = { ...VC_HOOK, cy: VC_HOOK.cy - lift };
  // Russia: 11 bands of sky (03:00 UTC: dawn in the west, afternoon in the east)
  paintRussia(VR, { base: seg(t, .2, 1.0), zones: z => seg(t, .45 + (z - 2) * .11, 1.1 + (z - 2) * .11) }, 3);
  bigNum('h11', '11', 540, 640 - lift, 250, seg(t, 1.0, 1.5));
  mono('h11l', 'TIME ZONES', 540, 700 - lift, seg(t, 1.3, 1.8), { align: 'center', size: 28, w: 500, sp: 8 });
  // China at the same scale: 5 bands of sun, then one wash floods over them
  if (t > 2.6) {
    paintBase(CN, VC, seg(t, 2.7, 3.3));
    for (let z = 5; z <= 9; z++) paintLayer(CN, VC, CN.zones['s' + z].parts, skyCol(z), seg(t, 2.9 + (z - 5) * .12, 3.5 + (z - 5) * .12), { a: .85, edge: false, seed: z });
    paintLayer(CN, VC, [{ path: null }], FLOOD, seg(t, 4.2, 5.0), { dir: -1, a: .92, seed: 4 });
    paintFinish(CN, VC, seg(t, 2.7, 3.3), { sref: 12.4 });
    drawCNExtras(VC, seg(t, 3.0, 3.6), false);
    bigNum('h1', '1', 540, 1160 - lift, 250, seg(t, 4.5, 5.0));
    mono('h1l', 'TIME ZONE', 540, 1222 - lift, seg(t, 4.8, 5.3), { align: 'center', size: 28, w: 500, sp: 8 });
    hand('hcn', 'China', 210, 960 - lift, seg(t, 3.2, 4.0), { size: 46 });
  }
  hand('hru', 'Russia', 70, 300 - lift, seg(t, .9, 1.7), { size: 46 });
  if (t > T.hookTease) drawTease(t);
}
const FLOOD = '#d79d52';
// the tease card slides up over the maps
function drawTease(t) {
  const k = eo(seg(t, T.hookTease + .1, T.hookTease + .8)), y = lerp(H + 300, 1080, k);
  ctx.save(); ctx.translate(0, y - 1080);
  withSeed(41, () => {
    washPoly(ctx, [[120, 900], [960, 892], [972, 1300], [110, 1306]], '#f7f0e2', .95, 3, 3);
    for (const [x0, y0, x1, y1] of [[118, 898], [968, 894], [968, 1302], [114, 1304]].map((p, i, A) => [...p, ...A[(i + 1) % 4]])) drawS(ctx, mk(qcurve(x0, y0, x1, y1, rnd(-4, 4), 10), 7, ACC, { prof: 'even', nb: 3, a: .7 }));
  });
  serif('tz1', 'Who has MORE', 540, 1020, 1, { size: 76, it: false, w: 600 });
  serif('tz2', 'than 11 time zones?', 540, 1105, 1, { size: 64 });
  hand('tz3', 'answer at the end', 470, 1210, seg(t, T.hookTease + 1.2, T.hookTease + 2.2), { size: 44, align: 'center', col: ACC });
  arrowDown(700, 1176, 1262, seg(t, T.hookTease + 1.8, T.hookTease + 2.6), ACC);
  ctx.restore();
  stamp('tzq', '?', 900, 905, t, T.hookTease + .9, { size: 90, rot: .12 });
}

// ======================================================================================
// ORIGIN (10.2 – 34.6): towns keep their own noon; railways; 1884
// ======================================================================================
const TOWNS = [['Bristol', 180, 10.3], ['Reading', 615, 3.9], ['London', 880, 0]];   // name, x, minutes behind London
const GROUND = 1010, RAIL = 1120;
function buildTowns() {
  TOWN = newCanvas(); const c = TOWN.getContext('2d');
  withSeed(51, () => {
    // far hills, near hills
    washPoly(c, [[-20, 990], ...Array.from({ length: 23 }, (_, i) => [i * 50, 930 - 40 * fbm(i * .3 + 2)]), [1100, 990], [1100, 1100], [-20, 1100]], '#a9b98a', .55);
    washPoly(c, [[-20, 1040], ...Array.from({ length: 23 }, (_, i) => [i * 50, 1000 - 26 * fbm(i * .4 + 9)]), [1100, 1010], [1100, 1180], [-20, 1180]], '#8fa871', .6);
    const g = c.createLinearGradient(0, 1100, 0, 1260); g.addColorStop(0, 'rgba(143,168,113,.55)'); g.addColorStop(1, 'rgba(143,168,113,0)'); c.fillStyle = g; c.fillRect(0, 1100, W, 160);
    for (let i = 0; i < 70; i++) { const x = rnd(0, W), y = rnd(1005, 1090); drawS(c, mk(qcurve(x, y, x + rnd(20, 60), y + rnd(-4, 4), rnd(-3, 3), 6), rnd(5, 10), pick(['#7f9a62', '#97ab72', '#6f8f58']), { prof: 'leaf', nb: 0, a: rnd(.25, .5) })); }
    for (const [, tx] of TOWNS) {
      // houses
      for (let h = 0; h < 5; h++) {
        const hx = tx + (h - 2) * 54 + rnd(-8, 8), hw = rnd(40, 56), hh = rnd(46, 70), by = GROUND - 8 + rnd(-6, 6);
        washPoly(c, [[hx - hw / 2, by], [hx - hw / 2, by - hh], [hx + hw / 2, by - hh], [hx + hw / 2, by]], pick(['#e2cfae', '#d9c19c', '#e6d6bb']), .9, 3, 2);
        washPoly(c, [[hx - hw / 2 - 6, by - hh], [hx, by - hh - rnd(26, 40)], [hx + hw / 2 + 6, by - hh]], pick(['#b0604a', '#9a5442', '#a86a50']), .85, 3, 2);
        drawS(c, mk(qcurve(hx - hw / 2, by - hh, hx - hw / 2, by, 0, 4), 2.5, '#4a3b2e', { prof: 'even', nb: 0, a: .55 }));
        for (let w = 0; w < 2; w++) drawS(c, mk(qcurve(hx - 10 + w * 20, by - hh + 18, hx - 10 + w * 20, by - hh + 32, 0, 3), 8, '#5f7486', { prof: 'even', nb: 0, a: .6 }));
      }
      // the clock tower
      const tw = 96, top = 800;
      washPoly(c, [[tx - tw / 2, GROUND], [tx - tw / 2, top], [tx + tw / 2, top], [tx + tw / 2, GROUND]], '#cdb38c', .95, 3, 2);
      washPoly(c, [[tx - tw / 2 - 8, top], [tx, top - 110], [tx + tw / 2 + 8, top]], '#7a6a5a', .85, 3, 2);
      c.save(); c.globalAlpha = .7; drawS(c, edgeOf(mk(qcurve(tx, top, tx, GROUND, 0, 8), tw, '#000'), 1, 3, '#4a3b2e')); drawS(c, edgeOf(mk(qcurve(tx, top, tx, GROUND, 0, 8), tw, '#000'), -1, 2, '#4a3b2e')); c.restore();
      washPoly(c, [[tx - 14, GROUND], [tx - 14, GROUND - 40], [tx + 14, GROUND - 40], [tx + 14, GROUND]], '#5a4636', .7, 2, 1);
    }
    // the railway (painted later in time, kept separate)
  });
  TRAIN = newCanvas(980, 230); const k = TRAIN.getContext('2d');
  withSeed(52, () => {
    const car = (x, w, col) => { washPoly(k, [[x, 190], [x, 90], [x + w, 90], [x + w, 190]], col, .95, 3, 2); washPoly(k, [[x - 6, 92], [x + w / 2, 70], [x + w + 6, 92]], mixc(col, '#2b2520', .35), .9, 3, 2);
      for (let i = 0; i < 4; i++) washPoly(k, [[x + 18 + i * (w - 30) / 4, 112], [x + 18 + i * (w - 30) / 4, 140], [x + 6 + (i + 1) * (w - 30) / 4, 140], [x + 6 + (i + 1) * (w - 30) / 4, 112]], '#f2e6c8', .9, 2, 1); };
    // locomotive faces left (it travels right → left)
    washPoly(k, [[40, 190], [40, 120], [250, 120], [250, 190]], '#3f5f50', .95, 3, 2);          // boiler
    washPoly(k, [[200, 190], [200, 60], [300, 60], [300, 190]], '#35503f', .95, 3, 2);          // cab
    washPoly(k, [[70, 120], [70, 64], [100, 64], [100, 120]], '#2b2520', .9, 3, 2);            // chimney
    washPoly(k, [[22, 190], [44, 150], [44, 190]], '#c8442a', .85, 2, 1);                      // cow-catcher
    car(330, 290, '#8a4a3a'); car(650, 290, '#7d5a3e');
    for (const x of [80, 150, 230, 380, 560, 700, 880]) { k.beginPath(); k.arc(x, 196, x < 300 ? 26 : 20, 0, 7); k.fillStyle = 'rgba(43,37,32,.85)'; k.fill(); k.beginPath(); k.arc(x, 196, 7, 0, 7); k.fillStyle = 'rgba(200,68,42,.8)'; k.fill(); }
  });
}
// London time on the sheet, in minutes after 12:00: runs fast while the Sun crosses, then slows
const LON_MIN = t => 2 * (Math.min(t, 20) - 13.6) + .3 * Math.max(0, t - 20);
const sunX = t => 880 - LON_MIN(t) * 68;
function drawOrigin(t) {
  const pull = ss(seg(t, T.pull, T.pull + 2.6));
  // the town scene shrinks into London's dot on the globe
  const G = originGlobe(t), L = gproj(G, 51.5, -.13);
  const sc = lerp(1, .02, pull), fx = lerp(880, L[0], pull), fy = lerp(GROUND - 200, L[1], pull);
  if (t > T.pull + .2) { const ga = ss(seg(t, T.pull + .2, T.pull + 1.8)); G.alpha = ga; drawGlobe(ctx, G); drawOriginGlobeMarks(t, G); }
  if (pull < .995) {
    ctx.save(); ctx.globalAlpha = 1 - ss(seg(pull, .55, .95));
    ctx.translate(fx, fy); ctx.scale(sc, sc); ctx.translate(-880, -(GROUND - 200));
    drawTownScene(t);
    ctx.restore();
  }
}
function drawTownScene(t) {
  const m = ctx.getTransform();
  // sky and the Sun
  const sx = sunX(t), sy = 430 + Math.pow((sx - 540) / 540, 2) * 130, sa = seg(t, 11.0, 11.6) * (1 - seg(t, 19.6, 20.4));
  if (sa > 0) { ctx.save(); ctx.globalAlpha *= sa; const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, 150); g.addColorStop(0, 'rgba(236,190,110,.55)'); g.addColorStop(1, 'rgba(236,190,110,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 150, sy - 150, 300, 300);
    stroke(61, Array.from({ length: 30 }, (_, i) => { const a = i / 29 * Math.PI * 2.1; return [sx + Math.cos(a) * 36, sy + Math.sin(a) * 36]; }), 30, ACC, { prof: 'even', nb: 4, a: .85 }, 1); ctx.restore(); }
  // the painted town, revealed by a brush-edge wipe
  const wp = seg(t, 10.7, 12.4);
  if (wp > 0) { ctx.save(); ctx.beginPath(); ctx.moveTo(-50, 0); const ex = lerp(-80, W + 80, eo(wp)); for (let y = 0; y <= H; y += 40) ctx.lineTo(ex + 40 * Math.sin(y / 90) + 30 * vnoise(y / 60), y); ctx.lineTo(-50, H); ctx.closePath(); ctx.clip(); ctx.drawImage(TOWN, 0, 0); ctx.restore(); }
  // clocks on the towers: local solar time; after 1840 they all show London time
  const sync = ss(seg(t, 24.0, 24.9));
  TOWNS.forEach(([name, x, behind], i) => {
    const lt = 12 + (LON_MIN(t) - behind * (1 - sync)) / 60;
    clockFace('ck' + i, x, 742, 54, lt, seg(t, 11.4 + i * .25, 12.4 + i * .25), { rim: '#3d3129' });
    hand('tn' + i, name, x, 1068, seg(t, 12.0 + i * .3, 12.8 + i * .3), { size: 40, align: 'center', w: 600 });
    mono('tt' + i, hhmm(lt), x, 1128, seg(t, 12.3 + i * .3, 12.9 + i * .3), { align: 'center', size: 28, w: 500, sp: 2, pass: true });   // a ticking readout
    // noon flag: when the Sun stands over the town
    const nn = Math.abs(sx - x) < 70 && t < 20 ? 1 : 0, noonT = 13.6 + behind / 2;
    if (t > noonT - .4 && t < noonT + 2.0) hand('nn' + i, 'noon!', x, 650, seg(t, noonT - .4, noonT + .1) * (1 - seg(t, noonT + 1.6, noonT + 2.0)), { size: 40, align: 'center', col: ACC, w: 600 });
  });
  // Bristol: ten minutes behind London
  if (t > 17.4 && t < 23.6) {
    const a = seg(t, 17.4, 18.0) * (1 - seg(t, 23.0, 23.6)); ctx.save(); ctx.globalAlpha *= a;
    stroke(71, qcurve(200, 1190, 860, 1190, -26, 20), 5, ACC, { prof: 'even', nb: 0, a: .8 }, seg(t, 17.4, 18.4)); arrowHead(860, 1190, -.08, 18, ACC, seg(t, 18.2, 18.5));
    hand('b10', '10 minutes apart', 530, 1240, seg(t, 17.8, 18.8), { size: 42, align: 'center', col: ACC });
    ctx.restore();
  }
  // the railway: rails painted, then the train races through
  const rp = seg(t, 19.2, 19.9);
  if (rp > 0) { stroke(81, [[-20, RAIL + 52], [W + 20, RAIL + 52]], 7, '#4a3b2e', { prof: 'even', nb: 2, a: .8 }, rp); for (let x = -10; x < W * rp; x += 46) stroke(82 + x, [[x, RAIL + 46], [x + 22, RAIL + 60]], 5, '#6b5440', { prof: 'even', nb: 0, a: .6 }, 1); }
  const tx = lerp(1180, -1080, seg(t, T.train + .3, T.train + 3.2));
  if (t > T.train + .2 && t < T.train + 3.4) {
    // steam: soft grey puffs left behind
    for (let i = 0; i < 9; i++) { const px = tx + 85 + i * 70, py = RAIL - 90 - i * 10 - 20 * vnoise(i + t), r = 30 + i * 8; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fillStyle = `rgba(150,145,140,${.22 * (1 - i / 10)})`; ctx.fill(); }
    ctx.drawImage(TRAIN, tx, RAIL - 140 + Math.sin(t * 40) * 1.5);
  }
  // the clocks argue: ?!
  if (t > T.train + .8 && t < T.rail + .3) TOWNS.forEach(([, x], i) => { const t0 = T.train + .9 + i * .35; hand('qq' + i, '?!', x + 72, 700, seg(t, t0, t0 + .3) * (1 - seg(t, T.rail - .2, T.rail + .3)), { size: 52, col: ACC, w: 600 }); });
  // 1840: railway time
  if (t > 24.3) {
    stamp('rt', 'RAILWAY TIME · 1840', 540, 470, t, 24.6, { size: 34, rot: -.05, a: 1 - seg(t, T.pull, T.pull + .6) });
    hand('rt2', 'all clocks on London time', 540, 1240, seg(t, 24.7, 25.4) * (1 - seg(t, 28.0, 28.4)), { size: 42, align: 'center' });
  }
  ctx.setTransform(m);
}
function originGlobe(t) {
  return { cx: 540, cy: 780, R: 400, e: lerp(32, 28, seg(t, 27, 34)) * D2R, a: 0, lonC: lerp(-38, 0, eio(seg(t, 29.6, 32.0))), sun: [0, .35, .94], night: 0, reveal: seg(t, T.pull + .3, T.pull + 2.6), revealFrom: [51.5, 0], zones: 0 };
}
// Washington, then the Greenwich meridian
function drawOriginGlobeMarks(t, G) {
  if (t < 34.6) {
    const wa = seg(t, 28.6, 29.2) * (1 - seg(t, 32.4, 33.0)), P = gproj(G, 38.9, -77.0);
    if (wa > 0 && P[2] > .1) { ctx.save(); ctx.globalAlpha *= wa; ctx.beginPath(); ctx.arc(P[0], P[1], 9, 0, 7); ctx.fillStyle = rgba(INK, .85); ctx.fill(); ctx.restore(); hand('wdc', 'Washington, 1884', P[0] - 20, P[1] + 50, seg(t, 28.8, 29.8) * (1 - seg(t, 32.4, 33.0)), { size: 40, align: 'center', col: INK }); }
    stamp('n25', '25 NATIONS', 540, 300, t, 29.3, { size: 32, rot: .04, a: 1 - seg(t, 33.8, 34.4) });
  }
  drawMeridian(t, G, seg(t, 30.8, 32.2));
  const L = gproj(G, 51.5, 0);
  if (t > 31.6) hand('gr0', '0° · Greenwich', L[0] + 40, L[1] - 70, seg(t, 31.6, 32.6) * (1 - seg(t, 38.6, 39.2)), { size: 44, w: 600 });
}
function drawMeridian(t, G, p, lon = 0, col = INK) {
  if (p <= 0) return;
  const pts = []; for (let la = 90; la >= -90; la -= 3) { const P = gproj(G, la, lon); if (P[2] > 0) pts.push([P[0], P[1]]); }
  if (pts.length > 2) stroke(91 + lon, pts, 6, col, { prof: 'even', nb: 2, a: .85 }, p);
}

// ======================================================================================
// RULES (34.6 – 59.3)
// ======================================================================================
function rulesGlobe(t) {
  const up = eio(seg(t, T.ruler - .2, T.ruler + .8));
  return { cx: 540, cy: lerp(780, 600, up), R: lerp(400, 300, up), e: 28 * D2R, a: 0, lonC: 0 + 70 * eio(seg(t, 39.4, 45.0)) + 14 * Math.max(0, t - 45), sun: [0, .35, .94], night: 0, zones: seg(t, 39.8, 42.6) };
}
function drawRules(t) {
  const G = rulesGlobe(t);
  drawGlobe(ctx, G);
  drawMeridian(t, G, 1, 0);
  const ta = (a, b) => seg(t, a, a + .5) * (1 - seg(t, b - .4, b));
  if (t < 39.2) { const L = gproj(G, 51.5, 0); hand('gr0', '0° · Greenwich', L[0] + 40, L[1] - 70, 1 - seg(t, 38.6, 39.2), { size: 44, w: 600 }); }
  // UTC
  serif('utc', 'UTC', 540, 300, ta(35.0, 39.4), { size: 150, it: false, w: 600 });
  hand('utc2', 'Coordinated Universal Time', 540, 345, seg(t, 35.6, 36.8) * (1 - seg(t, 39.0, 39.4)), { size: 42, align: 'center' });
  // rule 1
  if (t > 39.4 && t < T.ruler + .2) {
    serif('r1', 'Rule 1', 540, 290, ta(39.5, T.ruler), { size: 84, it: false, w: 600 });
    mono('r1a', '360° ÷ 24 h = 15° per hour', 540, 1262, ta(41.0, T.ruler), { align: 'center', size: 32, w: 500, sp: 3 });
  }
  // rule 2: the ruler of offsets
  if (t > T.ruler && t < T.bend + .4) {
    const a = ta(T.ruler + .2, T.bend + .4);
    serif('r2', 'Rule 2', 540, 1010, a, { size: 72, it: false, w: 600 });
    drawRuler(t, a);
  }
  // rule 3: straight lines bend into borders
  if (t > T.bend && t < T.half + .4) {
    const a = ta(T.bend + .1, T.half + .4);
    serif('r3', 'Rule 3', 540, 1010, a, { size: 72, it: false, w: 600 });
    drawBend(t, a);
  }
  // half hours: India and Nepal
  if (t > T.half) {
    const a = seg(t, T.half + .2, T.half + .7) * (1 - seg(t, T.page2 - .1, T.page2 + .4));
    ctx.save(); ctx.globalAlpha *= a;
    clockFace('in', 300, 1120, 118, 5.5, seg(t, T.half + 1.2, T.half + 2.2), { wedge: [0, 30], label: 'INDIA', read: 'UTC+5:30', ldy: 36, rdy: 76 });
    clockFace('np', 780, 1120, 118, 5.75, seg(t, T.half + 3.0, T.half + 4.0), { wedge: [0, 45], label: 'NEPAL', read: 'UTC+5:45', ldy: 36, rdy: 76 });
    ctx.restore();
    hand('hh', 'half and quarter hours', 540, 960, seg(t, T.half + .6, T.half + 1.6) * (1 - seg(t, T.page2 - .1, T.page2 + .4)), { size: 44, align: 'center' });
  }
}
function drawRuler(t, a) {
  const x0 = 80, x1 = 1000, y = 1160, n = 26, dx = (x1 - x0) / n, p = seg(t, T.ruler + .3, T.ruler + 1.6);
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < n; i++) {
    const cp = seg(p, i / n * .8, i / n * .8 + .2); if (cp <= 0) continue;
    const off = i - 12, col = rgba('#' + ZONEC[((off % 2) + 2) % 2].map(v => v.toString(16).padStart(2, '0')).join(''), .55);
    ctx.fillStyle = col; ctx.globalAlpha = a * cp; ctx.fillRect(x0 + i * dx + 1, y - 34, dx - 2, 68);
  }
  ctx.globalAlpha = a;
  stroke(101, [[x0, y + 36], [x0 + (x1 - x0) * p, y + 36]], 4, INK, { prof: 'even', nb: 0, a: .8 }, 1);
  for (let i = 0; i <= n; i++) { if (i / n > p) break; const x = x0 + i * dx, big = (i - 12) % 6 === 0 || i === 0 || i === n; ctx.fillStyle = rgba(INK, .8); ctx.fillRect(x - 1, y + 36, 2, big ? 18 : 9); }
  ctx.restore();
  const lab = [[0, '–12'], [6, '–6'], [12, '0'], [18, '+6'], [26, '+14']];
  for (const [i, s] of lab) mono('rl' + i, s, x0 + i * dx, y + 80, a * seg(p, i / n, i / n + .1), { align: 'center', size: 28, w: 500, sp: 1 });
  hand('rl_k', 'Kiribati', x1 - 10, y - 74, a * seg(t, T.ruler + 1.8, T.ruler + 2.8), { size: 38, align: 'right', col: INKB });
  hand('rl_b', 'Baker Island', x0 - 6, y - 74, a * seg(t, T.ruler + 1.5, T.ruler + 2.5), { size: 38, align: 'left', col: INKB });
  mono('rl_u', 'UTC', x0 + 12 * dx, y - 70, a * seg(t, T.ruler + 1.2, T.ruler + 1.8), { align: 'center', size: 24, w: 500 });
}
// five meridians: straight, then bent along borders
function drawBend(t, a) {
  const k = eio(seg(t, T.bend + 1.0, T.bend + 2.4)), y0 = 1060, y1 = 1300;
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 180, pts = [];
    for (let j = 0; j <= 16; j++) {
      const y = lerp(y0, y1, j / 16), zig = ((vnoise(i * 5.3 + j * .45) - .5) * 150 + (hash(i * 7 + j) - .5) * 26) * Math.sin(Math.PI * j / 16);
      pts.push([x + zig * k, y]);
    }
    stroke(111 + i, pts, 6, i === 2 ? ACC : INK, { prof: 'even', nb: 2, a: .85 }, seg(t, T.bend + .2 + i * .08, T.bend + .8 + i * .08));
  }
  ctx.restore();
  hand('bd', 'drawn by governments', 540, 1355, a * seg(t, T.bend + 1.2, T.bend + 2.0), { size: 40, align: 'center' });
}

// ======================================================================================
// RUSSIA (59.3 – 80.6): 11 zones, a whole day of sky; the quiz
// ======================================================================================
const ruFocus = monotone([[59.3, 32], [60.2, 34], [65.6, 158], [67.6, 105], [200, 105]]);
const ruScale = monotone([[59.3, 26], [65.4, 26], [67.6, 12.4], [200, 12.4]]);
const ruCy = monotone([[59.3, 640], [67.6, 620], [T.quiz, 620], [T.quiz + .8, 560], [200, 560]]);
function ruView(t) { const s = ruScale(t), f = ruFocus(t); return { s, cx: 540 - U(RU, f) * s, cy: ruCy(t) - Vv(RU, 60) * s + Vv(RU, 62) * s }; }
function drawRussia(t) {
  const V = ruView(t);
  // each zone paints in as the camera reaches its west edge
  const zt = z => 59.9 + (z - 2) * .52;
  paintRussia(V, { base: seg(t, 59.6, 65.8), zones: z => seg(t, zt(z), zt(z) + .7) }, 6);
  for (let z = 2; z <= 12; z++) {
    const [lo, la] = RU_LAB[z], [x, y] = toScr(RU, V, lo, la);
    mono('rz' + z, (z === 2 ? 'UTC+' : '+') + z, x + (z === 2 ? 10 : 0), y + (z === 2 ? -40 : 0), seg(t, zt(z) + .3, zt(z) + .8) * (1 - seg(t, T.quiz + 2, T.quiz + 2.6)), { align: 'center', size: Math.round(clamp(V.s * 2.1, 24, 40)), w: 500, sp: 1, pass: true });
  }
  // the day across one country
  hand('rmorn', 'morning in the west…', 70, 920, seg(t, 65.8, 66.6) * (1 - seg(t, T.quiz + .4, T.quiz + .8)), { size: 44 });
  hand('reve', '…evening in the east', 1010, 990, seg(t, 66.4, 67.2) * (1 - seg(t, T.quiz + .4, T.quiz + .8)), { size: 44, align: 'right' });
  if (t > T.quiz) drawQuiz(t, V);
}
function drawQuiz(t, V) {
  const out = 1 - seg(t, T.page3 - .1, T.page3 + .4);
  stamp('qz', 'QUICK QUIZ', 540, 900, t, T.quiz + .3, { size: 36, rot: -.05 });
  const [mx, my] = toScr(RU, V, 37.6, 55.75), [vx, vy] = toScr(RU, V, 131.9, 43.1);
  for (const [x, y, k] of [[mx, my, 0], [vx, vy, 1]]) { const a = seg(t, T.quiz + .6 + k * .5, T.quiz + 1 + k * .5); ctx.beginPath(); ctx.arc(x, y, 9 * a, 0, 7); ctx.fillStyle = rgba(INK, .9); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 16 * a, 0, 7); ctx.strokeStyle = rgba(INK, .6); ctx.lineWidth = 2; ctx.stroke(); }
  leader(290, 1020, mx, my, seg(t, T.quiz + .7, T.quiz + 1.4), -30, .6);
  leader(790, 1020, vx, vy, seg(t, T.quiz + 1.2, T.quiz + 1.9), 30, .6);
  clockFace('qm', 290, 1150, 112, 9, seg(t, T.quiz + .9, T.quiz + 1.9), { label: 'MOSCOW', read: '09:00', ldy: 36, rdy: 74 });
  // Vladivostok: a question mark, then the hands spin to 16:00
  const rev = seg(t, T.answer, T.answer + .5), hv = 9 + 7 * eio(seg(t, T.answer + .1, T.answer + 1.0));
  clockFace('qv', 790, 1150, 112, hv, seg(t, T.quiz + 1.4, T.quiz + 2.4), { q: 1 - rev, label: 'VLADIVOSTOK', read: rev > .5 ? '16:00' : '??:??', ldy: 36, rdy: 74 });
  // countdown: a vermilion ring drains, 3 · 2 · 1
  if (t > T.count && t < T.answer + .3) {
    const p = seg(t, T.count, T.answer), ca = seg(t, T.count, T.count + .2) * (1 - seg(t, T.answer, T.answer + .3));
    ctx.save(); ctx.globalAlpha *= ca; ctx.beginPath(); ctx.arc(790, 1150, 136, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); ctx.strokeStyle = rgba(ACC, .8); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
    const n = 3 - Math.min(2, Math.floor(p * 3)), f = p * 3 % 1;
    bigNum('cd', String(n), 540, 1200, 130, ca * (f < .85 ? 1 : 1 - (f - .85) / .15), { col: ACC, pass: true });
    hand('pz', 'pause & guess', 540, 1290, ca, { size: 40, align: 'center', col: ACC });
  }
  if (t > T.answer) {
    hand('p7', '+7 hours', 540, 1150, seg(t, T.answer + .8, T.answer + 1.6) * out, { size: 54, align: 'center', col: ACC, w: 600 });
    stroke(121, qcurve(mx, my, vx, vy, -60, 24), 5, ACC, { prof: 'even', nb: 0, a: .8 }, seg(t, T.answer + .4, T.answer + 1.3));
  }
}

// ======================================================================================
// AUSTRALIA (80.6 – 90.0)
// ======================================================================================
const VAU = { s: 23, cx: 540, cy: 640 };
const AU_STD = { 'Western Australia': 8, 'Northern Territory': 9.5, 'South Australia': 9.5, 'Queensland': 10 };
const AU_DST = { 'Western Australia': 8, 'Northern Territory': 9.5, 'South Australia': 10.5, 'Queensland': 10 };
const auOff = (n, dst) => (dst ? AU_DST : AU_STD)[n] ?? (dst ? 11 : 10);
function drawAustralia(t) {
  const V = VAU, UTC = 20, sm = ss(seg(t, T.summer + .6, T.summer + 1.6));
  paintBase(AU, V, seg(t, 80.9, 81.6));
  for (const r of MAPS.AUS_REG) {
    const z = AU.zones[r.n], c0 = skyCol(UTC + auOff(r.n, 0)), c1 = skyCol(UTC + auOff(r.n, 1));
    paintLayer(AU, V, z.parts, mixc(c0, c1, sm), seg(t, 81.2, 82.6), { a: .85, seed: 5 });
  }
  paintFinish(AU, V, seg(t, 80.9, 81.6), { sref: 23 });
  const la = (lo, lat, s, t0, t1) => { const [x, y] = toScr(AU, V, lo, lat); mono('au' + lo + s, s, x, y, seg(t, t0, t0 + .5) * (1 - seg(t, t1 - .3, t1)), { align: 'center', size: 32, w: 500, sp: 1 }); };
  la(121, -25, 'UTC+8', 82.0, 200); la(133.5, -20, '+9:30', 82.3, 200); la(145, -23, '+10', 82.6, 200);
  la(135.5, -30.5, '+10:30', T.summer + 1.2, 200); la(146.2, -33.4, '+11', T.summer + 1.4, 200);
  // clocks: three in winter, five in summer
  const w = 1 - sm;
  if (w > 0) { ctx.save(); ctx.globalAlpha *= w; [[8, 250, 'UTC+8'], [9.5, 540, '+9:30'], [10, 830, '+10']].forEach(([o, x, l], i) => clockFace('ac' + i, x, 1175, 92, UTC + o - 24, seg(t, 82.8 + i * .4, 83.8 + i * .4), { wedge: o % 1 ? [0, 30] : null, read: l, rdy: 44 })); ctx.restore(); }
  if (sm > 0) {
    ctx.save(); ctx.globalAlpha *= sm;
    [[8, 'WA'], [9.5, 'NT'], [10.5, 'SA'], [10, 'QLD'], [11, 'NSW·VIC·TAS']].forEach(([o, l], i) => clockFace('as' + i, 120 + i * 210, 1175, 70, UTC + o - 24, seg(t, T.summer + 1.0 + i * .2, T.summer + 1.8 + i * .2), { read: l, rdy: 40, rsize: 22 }));
    ctx.restore();
    hand('a5', '5 clocks in summer', 540, 1068, seg(t, T.summer + 2.0, T.summer + 3.0), { size: 46, align: 'center', col: ACC, w: 600 });
  }
  if (t > T.summer) stamp('sum', 'SUMMER', 230, 300, t, T.summer + .3, { size: 34, rot: .06 });
}

// ======================================================================================
// CHINA (90.0 – 102.2) and INDIA (102.2 – 106.8)
// ======================================================================================
const VCN = { s: 18.8, cx: 540, cy: 640 };
// Taiwan and Hainan are in the country shape; Diaoyu Islands with Chiwei Yu as dots; South China Sea in an inset
function drawCNExtras(V, a, inset = true, col = FLOOD) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (const [lo, la, r] of SCS_ISLANDS.slice(-2)) { const [x, y] = toScr(CN, V, lo, la); ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * V.s / 12), 0, 7); ctx.fillStyle = rgba(col, .9); ctx.fill(); ctx.strokeStyle = rgba(INK, .6); ctx.lineWidth = 1; ctx.stroke(); }
  if (!inset) {                                                  // no room for an inset: islands and dashed line where they are
    for (const [lo, la, r] of SCS_ISLANDS.slice(0, -2)) { const [x, y] = toScr(CN, V, lo, la); ctx.beginPath(); ctx.arc(x, y, Math.max(1.4, r * V.s / 16), 0, 7); ctx.fillStyle = rgba(col, .95); ctx.fill(); ctx.strokeStyle = rgba(INK, .55); ctx.lineWidth = .8; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(90,70,52,.9)'; ctx.lineWidth = Math.max(1.4, V.s / 6); ctx.lineCap = 'round';
    for (const [[a1, b1], [a2, b2]] of SCS_DASH) { const [x1, y1] = toScr(CN, V, a1, b1), [x2, y2] = toScr(CN, V, a2, b2); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  }
  ctx.restore();
  if (!inset) return;
  const bx = 868, by = 890, bw = 170, bh = 232, IV = { s: 10.5, cx: 0, cy: 0 };
  IV.cx = bx + bw / 2 - U(CN, 114) * IV.s; IV.cy = by + bh / 2 - Vv(CN, 12.5) * IV.s;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = rgba('#f4ecdc', .96); ctx.fillRect(bx, by, bw, bh);
  ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
  // neighbouring coasts, pale, no borders
  ctx.save(); applyView(IV); const P = new Path2D();
  for (const r of LAND) { let near = false; for (const [lo, la] of r) if (lo > 95 && lo < 135 && la > -5 && la < 30) { near = true; break; } if (!near) continue; r.forEach(([lo, la], i) => i ? P.lineTo(U(CN, lo), Vv(CN, la)) : P.moveTo(U(CN, lo), Vv(CN, la))); P.closePath(); }
  ctx.fillStyle = 'rgba(215,205,185,.8)'; ctx.fill(P, 'evenodd'); ctx.strokeStyle = 'rgba(80,70,60,.4)'; ctx.lineWidth = 1 / IV.s; ctx.stroke(P);
  ctx.fillStyle = rgba(col, .9); ctx.fill(CN.country); ctx.strokeStyle = 'rgba(43,37,32,.5)'; ctx.stroke(CN.country);
  ctx.restore();
  for (const [lo, la, r] of SCS_ISLANDS) { const [x, y] = toScr(CN, IV, lo, la); ctx.beginPath(); ctx.arc(x, y, r * .9 + .6, 0, 7); ctx.fillStyle = rgba(col, .95); ctx.fill(); ctx.lineWidth = .8; ctx.strokeStyle = 'rgba(43,37,32,.6)'; ctx.stroke(); }
  ctx.strokeStyle = 'rgba(90,70,52,.95)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [[a1, b1], [a2, b2]] of SCS_DASH) { const [x1, y1] = toScr(CN, IV, a1, b1), [x2, y2] = toScr(CN, IV, a2, b2); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = rgba(INK, .7); ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh); ctx.restore();
}
function drawChina(t) {
  const V = VCN, UTC = 0;
  paintBase(CN, V, seg(t, 90.4, 91.1));
  for (let z = 5; z <= 9; z++) paintLayer(CN, V, CN.zones['s' + z].parts, skyCol(UTC + z), seg(t, 90.8 + (z - 5) * .25, 91.5 + (z - 5) * .25), { a: .85, edge: false, seed: z });
  paintLayer(CN, V, [{ path: null }], FLOOD, seg(t, T.flood, T.flood + 1.6), { dir: -1, a: .92, seed: 4 });
  paintFinish(CN, V, seg(t, 90.4, 91.1), { sref: 18.8 });
  drawCNExtras(V, seg(t, 91.0, 91.8));
  // the five sun bands, labelled along the top
  const ba = seg(t, 92.0, 92.6) * (1 - seg(t, T.flood, T.flood + .6));
  for (let z = 5; z <= 9; z++) { const [x] = toScr(CN, V, 15 * z, 0); if (x > 40 && x < 1040) mono('cb' + z, '+' + z, Math.min(1000, Math.max(80, x)), 270, ba, { align: 'center', size: 30, w: 500, sp: 1 }); }
  hand('c5', '5 zones of sunlight', 540, 1075, seg(t, 92.4, 93.4) * (1 - seg(t, T.flood - .2, T.flood + .3)), { size: 46, align: 'center' });
  // one clock
  mono('cbj', 'UTC+8 · BEIJING TIME', 470, 1075, seg(t, T.flood + .8, T.flood + 1.3) * (1 - seg(t, T.kashgar + .1, T.kashgar + .5)), { align: 'center', size: 34, w: 500, sp: 3 });
  // Kashgar: the Sun peaks at about three in the afternoon
  if (t > T.kashgar) {
    const [kx, ky] = toScr(CN, V, 75.99, 39.47), a = seg(t, T.kashgar, T.kashgar + .4);
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(kx, ky, 10, 0, 7); ctx.fillStyle = rgba(INK, .9); ctx.fill(); ctx.restore();
    leader(300, 1040, kx, ky, seg(t, T.kashgar + .2, T.kashgar + .8), -20, .6);
    clockFace('kc', 300, 1160, 104, 15, seg(t, T.kashgar + .4, T.kashgar + 1.4), { label: 'KASHGAR', read: 'SUN HIGHEST ~ 15:00', ldy: 34, rdy: 70, rsize: 24 });
    // a small vermilion Sun at the top of its arc
    const sx = 520, sy = 1112; ctx.save(); ctx.globalAlpha *= seg(t, T.kashgar + 1.2, T.kashgar + 1.8); stroke(131, Array.from({ length: 24 }, (_, i) => { const q = i / 23 * Math.PI * 2.1; return [sx + Math.cos(q) * 20, sy + Math.sin(q) * 20]; }), 18, ACC, { prof: 'even', nb: 3, a: .85 }, 1);
    stroke(132, qcurve(430, 1200, 610, 1200, -120, 20), 4, ACC, { prof: 'even', nb: 0, a: .55 }, 1); ctx.restore();
    hand('ksun', 'the Sun', 520, 1236, seg(t, T.kashgar + 1.4, T.kashgar + 2), { size: 36, align: 'center', col: ACC });
  }
}
const VIN = { s: 26, cx: 540, cy: 650 };
function drawIndia(t) {
  const V = VIN, UTC = 0;
  paintBase(IN_, V, seg(t, T.india + .2, T.india + .8));
  for (const z of [5, 6]) paintLayer(IN_, V, IN_.zones['s' + z].parts, skyCol(UTC + z), seg(t, T.india + .4 + (z - 5) * .3, T.india + 1.1 + (z - 5) * .3), { a: .85, edge: false, seed: z });
  paintLayer(IN_, V, [{ path: null }], '#cf8f6c', seg(t, T.india + 1.9, T.india + 3.0), { dir: 1, a: .9, seed: 8 });
  paintFinish(IN_, V, seg(t, T.india + .2, T.india + .8), { sref: 26 });
  // the 82.5° E meridian the clock is set by
  const [mx, my0] = toScr(IN_, V, 82.5, 36), [, my1] = toScr(IN_, V, 82.5, 7);
  const mp = seg(t, T.india + 1.5, T.india + 2.3);
  if (mp > 0) { ctx.save(); ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(mx, my0); ctx.lineTo(mx, lerp(my0, my1, mp)); ctx.strokeStyle = rgba(INK, .75); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  mono('i825', '82.5° E', mx + 14, my0 + 14, seg(t, T.india + 2.0, T.india + 2.6), { size: 26, w: 500 });
  mono('i530', 'UTC+5:30', 540, 1130, seg(t, T.india + 2.2, T.india + 2.6), { align: 'center', size: 34, w: 500, sp: 3 });
  hand('i2', '2 zones of sunlight', 540, 1210, seg(t, T.india + .9, T.india + 1.7), { size: 44, align: 'center' });
}

// ======================================================================================
// VERDICT (106.8 – 114.5): width vs clocks
// ======================================================================================
const ROWS = [['Russia', 'RUS', 171, 12, 11], ['USA (lower 48)', 'US48', 58, 4, 4], ['China', 'CHN', 62, 5, 1], ['Australia', 'AUS', 40, 3, 3], ['India', 'IND', 29, 2, 1]];
function drawVerdict(t) {
  const t0 = T.page5 + .3;
  serif('vt', 'width vs. clocks', 540, 270, seg(t, t0, t0 + .6), { size: 76 });
  ROWS.forEach(([name, code, deg, ns, nc], i) => {
    const y = 420 + i * 178, a = seg(t, t0 + .4 + i * .45, t0 + 1.0 + i * .45);
    if (a <= 0) return;
    const SP = { RUS: RU, US48: US, CHN: CN, AUS: AU, IND: IN_ }[code], sw = SP.bb[2] - SP.bb[0], sh = SP.bb[3] - SP.bb[1];
    const s = Math.min(150 / sw, 110 / sh), V = { s, cx: 110 - (SP.bb[0] + SP.bb[2]) / 2 * s, cy: y + 20 - (SP.bb[1] + SP.bb[3]) / 2 * s };
    ctx.save(); ctx.globalAlpha *= a;
    ctx.save(); applyView(V); ctx.fillStyle = rgba(code === 'CHN' || code === 'IND' ? FLOOD : '#a9b98a', .85); ctx.fill(SP.country); ctx.strokeStyle = rgba(INK, .6); ctx.lineWidth = 1.2 / s; ctx.stroke(SP.country); ctx.restore();
    if (code === 'CHN') drawCNExtras(V, 1, false);
    ctx.restore();
    hand('vn' + i, `${name} · ${deg}°`, 215, y - 30, a, { size: 40, w: 600 });
    stroke(141 + i, [[215, y + 14], [215 + deg * 4.6 * eo(a), y + 14]], 22, '#c9a56a', { prof: 'even', nb: 4, a: .8 }, 1);
    // ○ = width ÷ 15°, ● = clocks used
    for (let j = 0; j < ns; j++) {
      const x = 232 + j * 60, yy = y + 70, ja = seg(t, t0 + .9 + i * .45 + j * .05, t0 + 1.2 + i * .45 + j * .05);
      if (ja <= 0) continue;
      ctx.beginPath(); ctx.arc(x, yy, 18 * ja, 0, 7); ctx.strokeStyle = rgba(INK, .55); ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
      if (j < nc) { ctx.beginPath(); ctx.arc(x, yy, 15 * ja, 0, 7); ctx.fillStyle = rgba(BLUE, .85); ctx.fill(); }
    }
  });
  const la = seg(t, t0 + 3.2, t0 + 4);
  ctx.save(); ctx.globalAlpha *= la; ctx.beginPath(); ctx.arc(200, 1300, 15, 0, 7); ctx.strokeStyle = rgba(INK, .55); ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(590, 1300, 13, 0, 7); ctx.fillStyle = rgba(BLUE, .85); ctx.fill(); ctx.restore();
  mono('vl1', 'WIDTH ÷ 15°', 228, 1300, la, { size: 24, w: 500, sp: 2 });
  mono('vl2', 'CLOCKS USED', 616, 1300, la, { size: 24, w: 500, sp: 2 });
  // after the silence: the gap between sun and clock
  if (t > T.govt) { const g = seg(t, T.govt + .2, T.govt + 1); hand('vg1', '1 of 5', 520, 846, g, { size: 46, col: ACC, w: 600 }); hand('vg2', '1 of 2', 340, 1202, g, { size: 46, col: ACC, w: 600 }); }
}

// ======================================================================================
// THE ANSWER (114.5 – end): France, then the question to the viewer
// ======================================================================================
const FR = [[2.3, 48.9, '+1'], [-61.5, 16.2, '–4'], [-61.0, 14.6, ''], [-53.1, 3.9, '–3'], [-56.3, 46.9, ''], [55.5, -21.1, '+4'], [45.1, -12.8, '+3'], [69.3, -49.3, '+5'], [166.0, -21.5, '+11'], [-176.2, -13.3, '+12'], [-149.5, -17.6, '–10'], [-139.5, -9.0, '–9:30'], [-134.9, -23.1, '–9'], [-109.2, 10.3, '–8']];
const MAPY = 560, MAPH = 540;
const mapXY = (lo, la) => [(lo + 180) / 360 * W, MAPY + (90 - la) / 180 * MAPH];
function drawAnswer(t) {
  const t0 = T.page6 + .3, out = 1 - seg(t, T.cta, T.cta + .8);
  if (out > 0) {
    const wp = seg(t, t0, t0 + 1.0);
    ctx.save(); ctx.globalAlpha *= out; ctx.beginPath(); const ex = lerp(-60, W + 60, eo(wp)); ctx.moveTo(-60, MAPY - 20); for (let y = MAPY - 20; y <= MAPY + MAPH + 20; y += 30) ctx.lineTo(ex + 30 * Math.sin(y / 70), y); ctx.lineTo(-60, MAPY + MAPH + 20); ctx.closePath(); ctx.clip();
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(TEX, 0, MAPY, W, MAPH); ctx.restore();
    ctx.save(); ctx.globalAlpha *= out * wp; ctx.strokeStyle = rgba(INK, .5); ctx.lineWidth = 2; ctx.strokeRect(0, MAPY, W, MAPH); ctx.restore();
    serif('aq', 'Who has the most?', 540, 245, seg(t, t0, t0 + .5) * out, { size: 60 });
    bigNum('fr', 'France', 540, 400, 120, seg(t, 116.2, 116.7) * out);
    // twelve time zones (fourteen dots: some zones hold two territories)
    FR.forEach(([lo, la, lab], i) => {
      const ti = 116.6 + i * .16, [x, y] = mapXY(lo, la), a = seg(t, ti, ti + .2) * out;
      if (a <= 0) return;
      ctx.beginPath(); ctx.arc(x, y, 30 * (1 - a) + 11, 0, 7); ctx.fillStyle = rgba(ACC, .9 * a); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.strokeStyle = rgba(ACC, .5 * a); ctx.lineWidth = 2; ctx.stroke();
      if (lab) mono('fl' + i, lab, x + (x > 900 ? -10 : 0), y + (i % 2 ? 40 : -38), a, { align: x > 960 ? 'right' : 'center', size: 22, w: 500, sp: 0, pass: true });
    });
    bigNum('f12', '12', 540, 1335, 200, seg(t, 117.9, 118.3) * out, { col: ACC });
    mono('f12l', 'TIME ZONES', 540, 1148, seg(t, 118.0, 118.4) * out, { align: 'center', size: 28, w: 500, sp: 8 });
  }
  if (t > T.cta) {
    const a = seg(t, T.cta + .4, T.cta + 1.2);
    // the clock keeps real time on the sheet: what time is it where you are?
    clockFace('end', 540, 760, 230, 10 + (t - T.cta) * .05, seg(t, T.cta + .3, T.cta + 1.5), { rim: '#3d3129' });
    serif('cta1', 'What’s your UTC?', 540, 1130, a, { size: 92, it: false, w: 600 });
    hand('cta2', 'tell me in the comments', 540, 1220, seg(t, T.cta + 1.2, T.cta + 2.2), { size: 50, align: 'center', col: ACC, w: 600 });
    arrowDown(540, 1252, 1345, seg(t, T.cta + 2.0, T.cta + 2.8), ACC);
    hand('cta3', '11 · 1 · 12', 540, 470, seg(t, T.cta + 2.6, T.cta + 3.4), { size: 44, align: 'center', col: INKB });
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
    const y0 = L.length === 1 ? 1452 : 1424;
    L.forEach((l, i) => { ctx.fillText(l, 540, y0 + i * size * 1.18); ctx.fillText(l, 540, y0 + i * size * 1.18); });
    ctx.restore();
  }
}

// ---------- the frame ----------
function render(t) {
  TXT = [];
  paper();
  // scenes, joined by page turns (a page turn draws the next scene on the new sheet)
  const SC = [[0, drawHook], [T.page1, drawOrigin], [T.rules, drawRules], [T.page2, drawRussia], [T.page3, drawAustralia], [T.page4, drawChina], [T.india, drawIndia], [T.page5, drawVerdict], [T.page6, drawAnswer]];
  const TURN = { [T.page1]: .7, [T.page2]: .7, [T.page3]: .7, [T.page4]: .7, [T.india]: .6, [T.page5]: .7, [T.page6]: .7 };
  let i = 0; while (i + 1 < SC.length && t >= SC[i + 1][0]) i++;
  const [ts, fn] = SC[i], d = TURN[ts];
  if (i > 0 && d && t < ts + d) {
    SC[i - 1][1](t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    pageTurn(t, ts, d, () => fn(t));
  } else if (ts === T.rules && t < T.rules + .6) {          // origin → rules is one continuous globe
    fn(t);
  } else fn(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  drawChapter(t);
  drawCaptions(t);
}
window.render = render;
window.TEXTS = t => { render(t); return TXT; };
(async () => {
  ctx = document.getElementById('c').getContext('2d');
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  await Promise.all(['italic 500 48px "Cormorant Garamond"', '500 48px "Cormorant Garamond"', '600 48px "Cormorant Garamond"', '500 40px Caveat', '600 40px Caveat', '400 26px "IBM Plex Mono"', '500 26px "IBM Plex Mono"'].map(f => document.fonts.load(f, 'Abc 0123456789')));
  buildTexture(); buildPigment(); buildSpecimens(); buildTowns();
  window.READY = true;
})();
