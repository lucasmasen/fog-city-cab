"""Turn raw OpenStreetMap + elevation downloads into compact game files.
Usage: preprocess.py <raw_dir> <out_dir>
Writes meta.json, dem.bin (int16 decimetres), cover.bin (uint8), roads.json, buildings.bin (float32 x6)."""
import sys, os, json, math, struct, zlib, glob, heapq, array

RAW, OUT = sys.argv[1], sys.argv[2]
S, W, N, E = 37.700, -122.520, 37.845, -122.295
LAT0, LON0 = 37.7725, -122.4075
KX = 111320.0 * math.cos(math.radians(LAT0)); KZ = 110990.0
def XY(lat, lon): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)

# ------------------------------------------------------------ elevation
def read_png(path):
    d = open(path, 'rb').read(); pos = 8; idat = b''; w = h = ct = 0
    while pos < len(d):
        ln, typ = struct.unpack('>I4s', d[pos:pos + 8]); body = d[pos + 8:pos + 8 + ln]; pos += 12 + ln
        if typ == b'IHDR': w, h, bd, ct = struct.unpack('>IIBB', body[:10]); assert bd == 8 and ct in (2, 6), (bd, ct)
        elif typ == b'IDAT': idat += body
    bpp = 3 if ct == 2 else 4; raw = zlib.decompress(idat); stride = w * bpp; out = bytearray(h * stride); prev = bytearray(stride); p = 0
    for y in range(h):
        f = raw[p]; line = bytearray(raw[p + 1:p + 1 + stride]); p += 1 + stride
        if f == 1:
            for i in range(bpp, stride): line[i] = (line[i] + line[i - bpp]) & 255
        elif f == 2:
            for i in range(stride): line[i] = (line[i] + prev[i]) & 255
        elif f == 3:
            for i in range(stride): line[i] = (line[i] + ((line[i - bpp] if i >= bpp else 0) + prev[i]) // 2) & 255
        elif f == 4:
            for i in range(stride):
                a = line[i - bpp] if i >= bpp else 0; b = prev[i]; c = prev[i - bpp] if i >= bpp else 0
                pa = abs(b - c); pb = abs(a - c); pc = abs(a + b - 2 * c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        out[y * stride:(y + 1) * stride] = line; prev = line
    return w, h, bpp, out

Z = 13
tiles = sorted(glob.glob(os.path.join(RAW, f'dem_{Z}_*.png')))
txs = sorted({int(os.path.basename(t).split('_')[2]) for t in tiles}); tys = sorted({int(os.path.basename(t).split('_')[3].split('.')[0]) for t in tiles})
TX0, TY0 = txs[0], tys[0]; MW, MH = len(txs) * 256, len(tys) * 256
mosaic = array.array('f', [0.0]) * (MW * MH)
for t in tiles:
    tx = int(os.path.basename(t).split('_')[2]); ty = int(os.path.basename(t).split('_')[3].split('.')[0])
    w, h, bpp, px = read_png(t); ox, oy = (tx - TX0) * 256, (ty - TY0) * 256
    for y in range(256):
        row = (oy + y) * MW + ox; q = y * 256 * bpp
        for x in range(256): mosaic[row + x] = px[q] * 256.0 + px[q + 1] + px[q + 2] / 256.0 - 32768.0; q += bpp
print('dem mosaic', MW, MH)
def dem_ll(lat, lon):
    n = 2 ** Z
    fx = (lon + 180) / 360 * n * 256 - TX0 * 256 - 0.5
    fy = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n * 256 - TY0 * 256 - 0.5
    fx = min(max(fx, 0), MW - 1.001); fy = min(max(fy, 0), MH - 1.001)
    i, j = int(fx), int(fy); u, v = fx - i, fy - j; o = j * MW + i
    return (mosaic[o] * (1 - u) + mosaic[o + 1] * u) * (1 - v) + (mosaic[o + MW] * (1 - u) + mosaic[o + MW + 1] * u) * v

CS = 25.0
GX0, GZ0 = XY(N, W); gx1, gz1 = XY(S, E)
NX = int(math.ceil((gx1 - GX0) / CS)) + 1; NZ = int(math.ceil((gz1 - GZ0) / CS)) + 1
dem = array.array('f', [0.0]) * (NX * NZ)
for j in range(NZ):
    lat = LAT0 - (GZ0 + j * CS) / KZ
    for i in range(NX): dem[j * NX + i] = dem_ll(lat, LON0 + (GX0 + i * CS) / KX)
print('grid', NX, NZ)
def dem_xz(x, z):
    u = min(max((x - GX0) / CS, 0), NX - 1.001); v = min(max((z - GZ0) / CS, 0), NZ - 1.001)
    i, j = int(u), int(v); fu, fv = u - i, v - j; o = j * NX + i
    return (dem[o] * (1 - fu) + dem[o + 1] * fu) * (1 - fv) + (dem[o + NX] * (1 - fu) + dem[o + NX + 1] * fu) * fv

# ------------------------------------------------------------ land cover
cover = bytearray(NX * NZ)
def fill(ring, cls):
    if len(ring) < 3: return
    zs = [p[1] for p in ring]; j0 = max(0, int(math.ceil((min(zs) - GZ0) / CS))); j1 = min(NZ - 1, int((max(zs) - GZ0) / CS)); n = len(ring)
    for j in range(j0, j1 + 1):
        z = GZ0 + j * CS; xs = []
        for k in range(n):
            a = ring[k]; b = ring[(k + 1) % n]
            if (a[1] <= z < b[1]) or (b[1] <= z < a[1]): xs.append(a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0]))
        xs.sort()
        for k in range(0, len(xs) - 1, 2):
            i0 = max(0, int(math.ceil((xs[k] - GX0) / CS))); i1 = min(NX - 1, int((xs[k + 1] - GX0) / CS))
            for i in range(i0, i1 + 1): cover[j * NX + i] = cls
def stitch(parts):
    parts = [list(p) for p in parts if len(p) > 1]; rings = []
    while parts:
        cur = parts.pop()
        while True:
            if len(cur) > 2 and abs(cur[0][0] - cur[-1][0]) < 0.5 and abs(cur[0][1] - cur[-1][1]) < 0.5: break
            hit = False
            for k, p in enumerate(parts):
                if abs(p[0][0] - cur[-1][0]) < 0.5 and abs(p[0][1] - cur[-1][1]) < 0.5: cur += p[1:]; parts.pop(k); hit = True; break
                if abs(p[-1][0] - cur[-1][0]) < 0.5 and abs(p[-1][1] - cur[-1][1]) < 0.5: cur += p[-2::-1]; parts.pop(k); hit = True; break
            if not hit: break
        rings.append(cur)
    return rings
def cls_of(t):
    if t.get('natural') == 'water': return 4
    if t.get('natural') in ('beach', 'sand'): return 3
    if t.get('natural') in ('wood', 'scrub') or t.get('landuse') == 'forest': return 2
    return 1
gp = os.path.join(RAW, 'green.json'); todo = []
if os.path.exists(gp):
    for el in json.load(open(gp))['elements']:
        t = el.get('tags', {}); c = cls_of(t)
        if el['type'] == 'way' and 'geometry' in el: todo.append((c, [XY(g['lat'], g['lon']) for g in el['geometry']]))
        elif el['type'] == 'relation':
            parts = [[XY(g['lat'], g['lon']) for g in m['geometry']] for m in el.get('members', []) if m.get('type') == 'way' and m.get('role') != 'inner' and 'geometry' in m]
            for r in stitch(parts): todo.append((c, r))
for order in (1, 2, 3, 4):
    for c, r in todo:
        if c == order: fill(r, c)
# the same polygons again on a 5 m grid, saved as a small palette PNG the game uses to colour the ground sharply
FS = 5.0; FNX = int((NX - 1) * CS / FS) + 1; FNZ = int((NZ - 1) * CS / FS) + 1; fine = bytearray(FNX * FNZ)
def fill_fine(ring, cls):
    if len(ring) < 3: return
    zs = [p[1] for p in ring]; j0 = max(0, int(math.ceil((min(zs) - GZ0) / FS))); j1 = min(FNZ - 1, int((max(zs) - GZ0) / FS)); n = len(ring)
    for j in range(j0, j1 + 1):
        z = GZ0 + j * FS; xs = []
        for k in range(n):
            a = ring[k]; b = ring[(k + 1) % n]
            if (a[1] <= z < b[1]) or (b[1] <= z < a[1]): xs.append(a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0]))
        xs.sort()
        for k in range(0, len(xs) - 1, 2):
            i0 = max(0, int(math.ceil((xs[k] - GX0) / FS))); i1 = min(FNX - 1, int((xs[k + 1] - GX0) / FS))
            if i1 >= i0: fine[j * FNX + i0: j * FNX + i1 + 1] = bytes([cls]) * (i1 - i0 + 1)
for order in (1, 2, 3, 4):
    for c, r in todo:
        if c == order: fill_fine(r, c)
def write_png(path, w, h, data, palette):
    import zlib, struct
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    raw = b''.join(b'\x00' + bytes(data[j * w:(j + 1) * w]) for j in range(h))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 3, 0, 0, 0)) + chunk(b'PLTE', bytes(palette)) + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b''))
write_png(os.path.join(OUT, 'cover.png'), FNX, FNZ, fine, [150, 147, 139, 111, 168, 90, 79, 138, 82, 217, 203, 160, 47, 127, 163])
print('cover polygons', len(todo))

# ------------------------------------------------------------ roads
CLS = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link']
DEF_LANES = {'motorway': (3, 3), 'trunk': (4, 2), 'primary': (4, 3), 'secondary': (4, 2), 'tertiary': (2, 2), 'residential': (2, 1), 'unclassified': (2, 1), 'living_street': (1, 1)}
ways = []; use = {}
for el in json.load(open(os.path.join(RAW, 'roads.json')))['elements']:
    if el['type'] != 'way' or 'geometry' not in el: continue
    t = el.get('tags', {}); hw = t.get('highway')
    if hw not in CLS or t.get('area') == 'yes' or t.get('access') in ('private', 'no'): continue
    geo = el['geometry']; ids = el['nodes']
    if not any(S <= g['lat'] <= N and W <= g['lon'] <= E for g in geo): continue
    link = hw.endswith('_link')
    ow = t.get('oneway'); one = ow in ('yes', '1', 'true', '-1') or (ow is None and (hw == 'motorway' or link or t.get('junction') == 'roundabout'))
    if ow == '-1': geo = geo[::-1]; ids = ids[::-1]
    try: lanes = int(float(t.get('lanes', '').split(';')[0]))
    except Exception: lanes = 1 if link else DEF_LANES[hw][1 if one else 0]
    lanes = max(1, min(lanes, 6))
    width = lanes * 3.3 + (1.5 if hw in ('motorway', 'trunk') or link else 4.2 if not one else 3.0)
    bridge = t.get('bridge', 'no') != 'no'
    tunnel = t.get('tunnel') == 'yes' and not bridge
    if bridge or tunnel:   # long spans are mapped with very few points: add one every 40 m so the deck can arch
        g2 = [geo[0]]; i2 = [ids[0]]
        for k in range(1, len(geo)):
            a = geo[k - 1]; b = geo[k]; L = math.dist(XY(a['lat'], a['lon']), XY(b['lat'], b['lon'])); parts = int(L // 40)
            for q in range(1, parts + 1):
                if q / (parts + 1) < 1: g2.append(dict(lat=a['lat'] + (b['lat'] - a['lat']) * q / (parts + 1), lon=a['lon'] + (b['lon'] - a['lon']) * q / (parts + 1))); i2.append('x%d_%d_%d' % (el['id'], k, q))
            g2.append(b); i2.append(ids[k])
        geo = g2; ids = i2
    try: layer = int(t.get('layer', '1' if bridge else '0'))
    except Exception: layer = 1
    w = dict(ids=ids, pts=[XY(g['lat'], g['lon']) for g in geo], cls=CLS.index(hw), one=one, width=round(min(max(width, 5.5), 24), 1), bridge=bridge, tunnel=tunnel, layer=max(layer, 1), name=t.get('name') or t.get('ref') or '')
    ways.append(w)
    for k, i in enumerate(ids): use[i] = use.get(i, 0) + (2 if k in (0, len(ids) - 1) else 1)
print('ways', len(ways))

# bridge deck heights: interpolate between the ends, then lift for clearance
badj = {}; bnodes = {}; nonb = set(); blayer = {}
for w in ways:
    if w['bridge']:
        for k, i in enumerate(w['ids']):
            bnodes[i] = w['pts'][k]; blayer[i] = max(blayer.get(i, 1), w['layer'])
            if k: a = w['ids'][k - 1]; L = math.dist(w['pts'][k - 1], w['pts'][k]) + 0.01; badj.setdefault(a, []).append((i, L)); badj.setdefault(i, []).append((a, L))
    else:
        nonb.update(w['ids'])
bh = {}
seen = set()
for start in bnodes:
    if start in seen: continue
    comp = []; st = [start]; seen.add(start)
    while st:
        a = st.pop(); comp.append(a)
        for b, L in badj.get(a, []):
            if b not in seen: seen.add(b); st.append(b)
    fixed = {i for i in comp if i in nonb or len(badj.get(i, [])) <= 1}
    if not fixed: fixed = {comp[0]}
    dist = {i: 0.0 for i in fixed}; near = {i: dem_xz(*bnodes[i]) for i in fixed}; pq = [(0.0, i) for i in fixed]; heapq.heapify(pq)
    while pq:
        d, a = heapq.heappop(pq)
        if d > dist[a]: continue
        for b, L in badj.get(a, []):
            if d + L < dist.get(b, 1e18): dist[b] = d + L; near[b] = near[a]; heapq.heappush(pq, (d + L, b))
    h = {i: max(near[i], 0.0) for i in comp}; free = [i for i in comp if i not in fixed]
    for sweep in range(min(40000, 3 * len(free) * len(free) + 50)):
        mx = 0.0
        for i in free:
            sw = 0.0; sh = 0.0
            for b, L in badj[i]: sw += 1 / L; sh += h[b] / L
            v = sh / sw; mx = max(mx, abs(v - h[i])); h[i] = v
        if mx < 0.003: break
    total = sum(L for i in comp for b, L in badj.get(i, [])) / 2
    wet = sum(L for i in comp for b, L in badj.get(i, []) if dem_xz(*bnodes[i]) <= 0.2 and dem_xz(*bnodes[b]) <= 0.2) / 2
    for i in comp:
        cap = (62.0 if wet > 1500 else 28.0) if wet > 500 else 6.5 * blayer.get(i, 1)
        lift = min(dist[i] * 0.045, cap)
        bh[i] = max(max(h[i], lift) if wet > 500 else h[i] + lift, dem_xz(*bnodes[i]) + 0.4, 1.5)
print('bridge nodes', len(bh))

# tunnels: the road runs straight between its two mouths, under the hill; only bores with real cover count
tadj = {}; tnodes = {}; nont = set(); th = {}
for w in ways:
    if w['tunnel']:
        for k, i in enumerate(w['ids']):
            tnodes[i] = w['pts'][k]
            if k: a = w['ids'][k - 1]; L = math.dist(w['pts'][k - 1], w['pts'][k]) + 0.01; tadj.setdefault(a, []).append((i, L)); tadj.setdefault(i, []).append((a, L))
    else:
        nont.update(w['ids'])
seen = set(); ntun = 0
for start in tnodes:
    if start in seen: continue
    comp = []; st = [start]; seen.add(start)
    while st:
        a = st.pop(); comp.append(a)
        for b, L in tadj.get(a, []):
            if b not in seen: seen.add(b); st.append(b)
    fixed = {i for i in comp if i in nont or len(tadj.get(i, [])) <= 1}
    if not fixed: continue
    h = {i: max(dem_xz(*tnodes[i]), 1.5) for i in comp}; free = [i for i in comp if i not in fixed]
    lo = min(h[i] for i in fixed)
    for i in free: h[i] = lo
    for sweep in range(20000):
        mx = 0.0
        for i in free:
            sw = 0.0; sh = 0.0
            for b, L in tadj[i]: sw += 1 / L; sh += h[b] / L
            v = sh / sw; mx = max(mx, abs(v - h[i])); h[i] = v
        if mx < 0.003: break
    tcov = 0.0
    for i in comp:
        for b, L in tadj.get(i, []):
            for q in range(0, 11): 
                f = q / 10; x = tnodes[i][0] + (tnodes[b][0] - tnodes[i][0]) * f; z = tnodes[i][1] + (tnodes[b][1] - tnodes[i][1]) * f
                tcov = max(tcov, dem_xz(x, z) - (h[i] + (h[b] - h[i]) * f))
    if tcov < 9.0: continue
    for i in free: h[i] = min(h[i], dem_xz(*tnodes[i]) - 9.0)   # dip under the hill so streets above clear the roof
    for sweep in range(60):   # only ever lowers: turns a one-node dip into an even grade from each portal
        for i in free:
            sw = 0.0; sh = 0.0
            for b, L in tadj[i]: sw += 1 / L; sh += h[b] / L
            h[i] = min(h[i], 0.5 * h[i] + 0.5 * sh / sw)
    ntun += 1
    for i in comp: th[i] = h[i]
print('tunnels', ntun, 'nodes', len(th))

# split ways into edges at junctions
nodes = []; nidx = {}; names = []; nmi = {}; edges = []
def node(i, p):
    if i not in nidx: nidx[i] = len(nodes); nodes.append([round(p[0], 1), round(p[1], 1), 0])
    return nidx[i]
for w in ways:
    ids = w['ids']; pts = w['pts']; s = 0
    if w['name'] not in nmi: nmi[w['name']] = len(names); names.append(w['name'])
    for k in range(1, len(ids)):
        if use[ids[k]] >= 2 or k == len(ids) - 1:
            if ids[s] == ids[k] and k - s < 2: s = k; continue
            seg = pts[s:k + 1]; e = dict(a=node(ids[s], pts[s]), b=node(ids[k], pts[k]), c=w['cls'], o=1 if w['one'] else 0, w=w['width'], n=nmi[w['name']], p=[round(v, 1) for q in seg for v in q])
            if w['bridge']: e['h'] = [round(bh[i], 1) for i in ids[s:k + 1]]
            elif w['tunnel'] and all(i in th for i in ids[s:k + 1]): e['h'] = [round(th[i], 1) for i in ids[s:k + 1]]; e['t'] = 1
            edges.append(e); s = k
sp = os.path.join(RAW, 'signals.json'); nsig = 0
if os.path.exists(sp):
    cell = {}
    for k, nd in enumerate(nodes): cell.setdefault((int(nd[0] // 40), int(nd[1] // 40)), []).append(k)
    deg = [0] * len(nodes)
    for e in edges: deg[e['a']] += 1; deg[e['b']] += 1
    for el in json.load(open(sp))['elements']:
        if el['type'] != 'node': continue
        x, z = XY(el['lat'], el['lon']); best = None; bd = 32.0
        if el['id'] in nidx and deg[nidx[el['id']]] >= 3: best = nidx[el['id']]
        else:
            ci, cj = int(x // 40), int(z // 40)
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    for k in cell.get((ci + di, cj + dj), []):
                        d = math.hypot(nodes[k][0] - x, nodes[k][1] - z)
                        if d < bd and deg[k] >= 3: bd = d; best = k
        if best is not None and not nodes[best][2]: nodes[best][2] = 1; nsig += 1
json.dump(dict(nodes=nodes, edges=edges, names=names), open(os.path.join(OUT, 'roads.json'), 'w'), separators=(',', ':'))
print('nodes', len(nodes), 'edges', len(edges), 'signals', nsig)

# ------------------------------------------------------------ buildings as fitted boxes
out = array.array('f'); seen = set(); nb = 0
for path in sorted(glob.glob(os.path.join(RAW, 'bld_*.json'))):
    for el in json.load(open(path))['elements']:
        if el['type'] != 'way' or 'geometry' not in el or el['id'] in seen: continue
        seen.add(el['id']); t = el.get('tags', {})
        if t.get('building') in ('no', 'roof') or t.get('location') == 'underground': continue
        pts = [XY(g['lat'], g['lon']) for g in el['geometry']]
        if len(pts) < 4: continue
        area = abs(sum(pts[k][0] * pts[k + 1][1] - pts[k + 1][0] * pts[k][1] for k in range(len(pts) - 1))) / 2
        if area < 14: continue
        best = 0; ang = 0.0
        for k in range(len(pts) - 1):
            L = math.dist(pts[k], pts[k + 1])
            if L > best: best = L; ang = math.atan2(pts[k + 1][1] - pts[k][1], pts[k + 1][0] - pts[k][0])
        ca, sa = math.cos(ang), math.sin(ang); us = [p[0] * ca + p[1] * sa for p in pts]; vs = [-p[0] * sa + p[1] * ca for p in pts]
        w = max(us) - min(us); d = max(vs) - min(vs)
        if w < 2 or d < 2: continue
        cu = (max(us) + min(us)) / 2; cv = (max(vs) + min(vs)) / 2; ratio = area / (w * d)
        if ratio < 0.92: s = math.sqrt(max(ratio, 0.3)); w *= s; d *= s
        h = None
        try: h = float(str(t.get('height', '')).replace('m', '').strip())
        except Exception: pass
        if h is None:
            try: h = float(t.get('building:levels')) * 3.4
            except Exception: h = 6.5 + (el['id'] % 7) * 0.6 + (4 if area > 600 else 0)
        h = min(max(h, 3.0), 330.0)
        out.extend([cu * ca - cv * sa, cu * sa + cv * ca, w, d, ang, h]); nb += 1
open(os.path.join(OUT, 'buildings.bin'), 'wb').write(out.tobytes())
print('buildings', nb)

open(os.path.join(OUT, 'dem.bin'), 'wb').write(array.array('h', [int(max(-3000, min(30000, round(v * 10)))) for v in dem]).tobytes())
open(os.path.join(OUT, 'cover.bin'), 'wb').write(bytes(cover))
json.dump(dict(lat0=LAT0, lon0=LON0, kx=KX, kz=KZ, gx0=GX0, gz0=GZ0, cs=CS, nx=NX, nz=NZ, classes=CLS, buildings=nb, fs=FS, fnx=FNX, fnz=FNZ), open(os.path.join(OUT, 'meta.json'), 'w'))
print('DONE')
