// Builds land.js (coastline rings only, no borders) from world-atlas 2.0.2 land-50m (Natural Earth 1:50m, public domain).
import fs from 'fs';
import { createRequire } from 'module';
const { feature } = createRequire(import.meta.url)('./vendor/topojson-client.min.cjs');
const topo = JSON.parse(fs.readFileSync('vendor/land-50m.json', 'utf8'));
const f = feature(topo, topo.objects.land);
const geoms = f.type === 'FeatureCollection' ? f.features.map(x => x.geometry) : [f.geometry];
const rings = [];
for (const g of geoms) {
  const polys = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
  for (const p of polys) for (const r of p) {
    // thin the ring to ~0.15° spacing; keep small islands as they are
    const out = []; let last = null;
    for (const [x, y] of r) { if (!last || Math.hypot(x - last[0], y - last[1]) > .15) { out.push([+x.toFixed(2), +y.toFixed(2)]); last = [x, y]; } }
    if (out.length >= 3) rings.push(out);
  }
}
fs.writeFileSync('land.js', 'window.LAND=' + JSON.stringify(rings) + ';\n');
console.log('rings', rings.length, 'points', rings.reduce((s, r) => s + r.length, 0));
