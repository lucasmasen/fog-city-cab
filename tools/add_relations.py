"""Add multi-part (relation) building outlines to data/buildings.bin as fitted boxes.
Usage: python3 -I add_relations.py <relations_dir> <ways_dir> <data_dir>
Keeps the original as buildings.base.bin, so it can be run again safely."""
import sys, os, json, math, array, glob, shutil
REL, RAW, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
LAT0, LON0 = 37.7725, -122.4075
KX = 111320.0 * math.cos(math.radians(LAT0)); KZ = 110990.0
def XY(lat, lon): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)
SKIP = [(37.7952, -122.4028, 40), (37.7899, -122.3969, 40), (37.8024, -122.4058, 16), (37.8029, -122.4484, 60), (37.7793, -122.4193, 70), (37.7955, -122.3935, 60), (37.77841, -122.38924, 135)]
SKIP = [(*XY(a, b), r) for a, b, r in SKIP]
base = os.path.join(OUT, 'buildings.base.bin'); cur = os.path.join(OUT, 'buildings.bin')
if not os.path.exists(base): shutil.copyfile(cur, base)
seen = set()
for path in sorted(glob.glob(os.path.join(RAW, 'bld_*.json'))):
    for el in json.load(open(path))['elements']:
        if el['type'] == 'way': seen.add(el['id'])
print('known ways', len(seen))
def rings(ways):
    """stitch way point lists into closed rings"""
    segs = [list(w) for w in ways if len(w) >= 2]; out = []
    while segs:
        r = segs.pop()
        while r[0] != r[-1]:
            for k, s in enumerate(segs):
                if s[0] == r[-1]: r += s[1:]; segs.pop(k); break
                if s[-1] == r[-1]: r += s[-2::-1]; segs.pop(k); break
            else: break
        if r[0] == r[-1] and len(r) >= 4: out.append(r)
    return out
def area(p): return abs(sum(p[k][0] * p[k + 1][1] - p[k + 1][0] * p[k][1] for k in range(len(p) - 1))) / 2
out = array.array('f'); nrel = nbox = ndup = 0; names = []
for el in json.load(open(os.path.join(REL, 'bldrel.json')))['elements']:
    if el.get('type') != 'relation': continue
    t = el.get('tags', {})
    if t.get('building') in ('no', 'roof') or t.get('location') == 'underground' or t.get('layer', '0').startswith('-'): continue
    mem = [m for m in el.get('members', []) if m.get('type') == 'way' and 'geometry' in m]
    outer = [m for m in mem if m.get('role') != 'inner']; inner = [m for m in mem if m.get('role') == 'inner']
    if not outer: continue
    if any(m['ref'] in seen for m in outer): ndup += 1; continue
    conv = lambda ms: rings([[XY(g['lat'], g['lon']) for g in m['geometry']] for m in ms])
    ro = conv(outer); ri = conv(inner)
    if not ro: continue
    A = sum(map(area, ro)) - sum(map(area, ri))
    if A < 40: continue
    big = max(ro, key=area); cx = sum(p[0] for p in big) / len(big); cz = sum(p[1] for p in big) / len(big)
    if any((cx - x) ** 2 + (cz - z) ** 2 < r * r for x, z, r in SKIP): continue
    best = 0; ang = 0.0
    for k in range(len(big) - 1):
        L = math.dist(big[k], big[k + 1])
        if L > best: best = L; ang = math.atan2(big[k + 1][1] - big[k][1], big[k + 1][0] - big[k][0])
    ca, sa = math.cos(ang), math.sin(ang)
    rot = [[(p[0] * ca + p[1] * sa, -p[0] * sa + p[1] * ca) for p in r] for r in ro + ri]
    u0 = min(p[0] for r in rot for p in r); u1 = max(p[0] for r in rot for p in r)
    if u1 - u0 < 3: continue
    h = None
    try: h = float(str(t.get('height', '')).replace('m', '').strip())
    except Exception: pass
    if h is None:
        try: h = float(t.get('building:levels')) * 3.4
        except Exception: h = 7 + (el['id'] % 7) * 0.6 + (4 if A > 600 else 0) + (4 if A > 4000 else 0)
    h = min(max(h, 3.0), 330.0)
    n = max(1, round((u1 - u0) / 6)); sw = (u1 - u0) / n; strips = []
    for k in range(n):
        u = u0 + (k + 0.5) * sw; xs = []
        for r in rot:
            for j in range(len(r) - 1):
                (ax, ay), (bx, by) = r[j], r[j + 1]
                if (ax <= u) != (bx <= u): xs.append(ay + (by - ay) * (u - ax) / (bx - ax))
        xs.sort(); strips.append([(xs[j], xs[j + 1]) for j in range(0, len(xs) - 1, 2) if xs[j + 1] - xs[j] >= 2.5])
    # merge neighbouring strips whose spans line up into one box
    open_ = []; boxes = []          # open_: [ua, ub, va, vb, vamin, vamax, vbmin, vbmax]
    for k in range(n + 1):
        spans = strips[k] if k < n else []; nxt = []; used = set()
        for b in open_:
            hit = None
            for j, (va, vb) in enumerate(spans):
                if j in used: continue
                lo = min(b[4], va); hi = max(b[5], va); lo2 = min(b[6], vb); hi2 = max(b[7], vb)
                if hi - lo < 3.0 and hi2 - lo2 < 3.0: hit = j; b[1] = u0 + (k + 1) * sw; b[4], b[5], b[6], b[7] = lo, hi, lo2, hi2; break
            if hit is None: boxes.append(b)
            else: used.add(hit); nxt.append(b)
        for j, (va, vb) in enumerate(spans):
            if j not in used: nxt.append([u0 + k * sw, u0 + (k + 1) * sw, va, vb, va, va, vb, vb])
        open_ = nxt
    made = 0
    for b in boxes:
        va = (b[4] + b[5]) / 2; vb = (b[6] + b[7]) / 2; w = b[1] - b[0]; d = vb - va
        if w < 2.5 or d < 2.5: continue
        cu = (b[0] + b[1]) / 2; cv = (va + vb) / 2
        out.extend([cu * ca - cv * sa, cu * sa + cv * ca, w, d, ang, h]); made += 1
    if made: nrel += 1; nbox += made; names.append((round(A), made, round(h), t.get('name', '?')))
data = open(base, 'rb').read() + out.tobytes()
open(cur, 'wb').write(data)
m = json.load(open(os.path.join(OUT, 'meta.json'))); m['buildings'] = len(data) // 24; json.dump(m, open(os.path.join(OUT, 'meta.json'), 'w'))
print('relations added', nrel, 'boxes', nbox, 'skipped (already drawn)', ndup, 'total', len(data) // 24)
for a in sorted(names, reverse=True)[:45]: print(a)
