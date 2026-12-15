# Natural Earth (public domain) → maps.js: country shapes (China view) and time-zone regions for Russia and Australia.
# usage: python3 tools/extract_maps.py   (expects vendor/raw/*.geojson, fetched by tools/fetch_maps.sh)
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = lambda f: json.load(open(f'{HERE}/vendor/raw/{f}.geojson'))

def dp(pts, tol):
    if len(pts) < 4: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True; st = [(0, len(pts) - 1)]
    while st:
        a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]; dx, dy = bx - ax, by - ay; L = (dx * dx + dy * dy) ** .5 or 1e-9
        best, bi = -1, -1
        for i in range(a + 1, b):
            d = abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L
            if d > best: best, bi = d, i
        if best > tol: keep[bi] = True; st += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]

def rings(geom, tol, unwrap=False, minpts=3):
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    out = []
    for poly in polys:
        for ring in poly:
            r = [[x + 360 if unwrap and x < -100 else x, y] for x, y in ring]
            h = len(r) // 2; s = dp(r[:h + 1], tol)[:-1] + dp(r[h:], tol)   # closed ring: simplify two halves
            if len(s) >= minpts: out.append([[round(x, 3), round(y, 3)] for x, y in s])
    return out

C = {f['properties']['ADM0_A3']: f for f in R('ne_10m_admin_0_countries_chn')['features']}
COUNTRY = {k: rings(C[k]['geometry'], .03, unwrap=(k == 'RUS')) for k in ('RUS', 'CHN', 'IND', 'AUS')}
# United States: the lower 48 only (for the width chart silhouette)
us = [r for r in rings(C['USA']['geometry'], .05) if all(-126 < x < -66 and 24 < y < 50 for x, y in r)]
COUNTRY['US48'] = us

# Russia's regions → standard offset (UTC+h), as of 2020 (Volgograd back on +3). Sakha is split by meridian below.
RUSZ = {
 'Kaliningrad': 2,
 'Samara': 4, 'Udmurt': 4, "Astrakhan'": 4, 'Saratov': 4, "Ul'yanovsk": 4,
 'Bashkortostan': 5, 'Chelyabinsk': 5, 'Kurgan': 5, 'Orenburg': 5, "Perm'": 5, 'Sverdlovsk': 5, "Tyumen'": 5, 'Khanty-Mansiy': 5, 'Yamal-Nenets': 5,
 'Omsk': 6,
 'Novosibirsk': 7, 'Tomsk': 7, 'Altay': 7, 'Gorno-Altay': 7, 'Kemerovo': 7, 'Krasnoyarsk': 7, 'Khakass': 7, 'Tuva': 7,
 'Irkutsk': 8, 'Buryat': 8,
 'Chita': 9, 'Amur': 9,
 "Primor'ye": 10, 'Khabarovsk': 10, 'Yevrey': 10,
 'Maga Buryatdan': 11, 'Sakhalin': 11,
 'Kamchatka': 12, 'Chukchi Autonomous Okrug': 12,
}
A1 = R('ne_50m_admin_1_states_provinces')['features']
RUS_REG, AUS_REG, missing = [], [], []
for f in A1:
    p = f['properties']; nm = p['name']
    if p['adm0_a3'] == 'RUS':
        if nm in ('Crimea', 'Sevastopol'): continue          # disputed: left out (the China-view country shape leaves it out too)
        z = 'sakha' if nm.startswith('Sakha') else RUSZ.get(nm, 3)
        if nm not in RUSZ and z == 3: missing.append(nm)
        RUS_REG.append({'n': nm, 'z': z, 'r': rings(f['geometry'], .03, unwrap=True)})
    if p['adm0_a3'] == 'AUS':
        z, dst = {'Western Australia': (8, 0), 'Northern Territory': (9.5, 0), 'South Australia': (9.5, 1), 'Queensland': (10, 0)}.get(nm, (10, 1))
        AUS_REG.append({'n': nm, 'z': z, 'dst': dst, 'r': rings(f['geometry'], .03)})
print('Russia regions on +3 by default:', len(missing))
js = 'window.MAPS=' + json.dumps({'COUNTRY': COUNTRY, 'RUS_REG': RUS_REG, 'AUS_REG': AUS_REG}, separators=(',', ':')) + ';\n'
open(f'{HERE}/maps.js', 'w').write(js)
print('maps.js', len(js) // 1024, 'KB', {k: sum(len(r) for r in v) for k, v in COUNTRY.items()})
