"""Give every freeway and ramp one smooth height profile, so they can be driven at speed.
Usage: python3 tools/smooth_roads.py [--report]      reads and rewrites data/roads.json (no network, no installs)

Run it after preprocess.py. It is safe to run again: the untouched points and heights of every piece it changes are kept in
tools/backups/roads_before_smoothing.json, and each run starts from those, so the result never drifts.

What it does: all motorways, trunk bridges and ramps are cut into points a few metres apart, and pieces that meet share a point. Each
point starts at today's height, then all of them are solved together:
  - no steeper than GRADE;
  - ends that join a city street stay at that street's height;
  - CLEAR metres between a freeway and any road it crosses over or under (city bridges over a freeway may rise a little to help);
  - lanes that lie side by side (merges, the two halves of a freeway) end up level with each other;
  - tunnels stay under their hill;
  - where tools/overpasses.json says which road is on top (read from the public map, because preprocess.py drops short underpasses), that is
    the way it is built: the street below dips, together with the streets that lead into it, or the street above climbs ("move": "top").
Changed pieces get `h` (metres at every point) and `g`: 1 = lies on the ground (the game shapes the hill to meet it), 0 = bridge or tunnel.
Trunk roads with traffic lights (Van Ness, 19th Avenue, Lombard...) are city streets: they are left lying on the ground, without `h`."""
import collections, heapq, json, math, os, struct, sys
T = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(T, '..', 'data'); KEEP = os.path.join(T, 'backups', 'roads_before_smoothing.json')
STEP = 12.0; CLEAR = 6.2; DECKS = 7.0; SIDE = 1.5; FREE = {'motorway', 'trunk', 'motorway_link', 'trunk_link'}
GRADE = {'motorway': 0.055, 'trunk': 0.06, 'motorway_link': 0.088, 'trunk_link': 0.088}; STREET_GRADE = 0.12; UNDER = 5.2; LEAD = 130.0            # a dug street needs less room than a freeway; and how far back a street may start to dip or climb
m = json.load(open(os.path.join(D, 'meta.json'))); R = json.load(open(os.path.join(D, 'roads.json')))
N, E, names, cls = R['nodes'], R['edges'], R['names'], m['classes']; nx, nz = m['nx'], m['nz']
dem = struct.unpack('<%dh' % (nx * nz), open(os.path.join(D, 'dem.bin'), 'rb').read()[:nx * nz * 2])
def ground(x, z):            # the same triangles the game draws, never lower than a road by the water
    u = min(max((x - m['gx0']) / m['cs'], 0), nx - 1.001); v = min(max((z - m['gz0']) / m['cs'], 0), nz - 1.001)
    i, j = int(u), int(v); fu, fv = u - i, v - j; o = j * nx + i; a, b, d, e = (dem[k] / 10 for k in (o, o + 1, o + nx, o + nx + 1))
    return max(a + (b - a) * fu + (d - a) * fv if fu + fv <= 1 else e + (d - e) * (1 - fu) + (b - e) * (1 - fv), 1.2)
where = lambda x, z: '%.5f, %.5f' % (m['lat0'] - z / m['kz'], m['lon0'] + x / m['kx'])

# ------------------------------------------------------------ start from the untouched pieces
keep = json.load(open(KEEP)) if os.path.exists(KEEP) else {}
for i, e in enumerate(E):
    if 'g' not in e: continue
    p, h = keep[str(i)]; e['p'] = p; del e['g']
    if h: e['h'] = h
    else: e.pop('h', None)
kind = [cls[e['c']] for e in E]; had = [e.get('h') is not None for e in E]
width = [max(e['w'] * 1.25, 11) if e['c'] <= 1 else max(e['w'] * 1.15, 6.5) if k.endswith('_link') and k in FREE else e['w'] for e, k in zip(E, kind)]            # the game widens freeways and ramps
inc = collections.defaultdict(list)
for i, e in enumerate(E): inc[e['a']].append(i); inc[e['b']].append(i)
solve = {i for i, e in enumerate(E) if 'h' in e or kind[i] in FREE and kind[i] != 'trunk'}

# every straight bit of road in 60 m cells, to find what crosses or runs beside what
CELL = 60.0; cells = collections.defaultdict(list); segs = []
for i, e in enumerate(E):
    p = e['p']
    for k in range(len(p) // 2 - 1):
        x1, z1, x2, z2 = p[2 * k:2 * k + 4]; r = width[i] / 2 + 12; s = len(segs); segs.append((i, k, x1, z1, x2, z2))
        for a in range(int((min(x1, x2) - r) // CELL), int((max(x1, x2) + r) // CELL) + 1):
            for b in range(int((min(z1, z2) - r) // CELL), int((max(z1, z2) + r) // CELL) + 1): cells[a, b].append(s)
def old(i, k, t, x, z): h = E[i].get('h'); return h[k] + (h[k + 1] - h[k]) * t if h else ground(x, z)
crossings = []; seen = set()
for l in cells.values():
    for s in l:
        for q in l:
            if s >= q: continue
            A, B = segs[s], segs[q]; key = (min(s, q), max(s, q))
            if A[0] == B[0] or key in seen: continue
            ux, uz, vx, vz = A[4] - A[2], A[5] - A[3], B[4] - B[2], B[5] - B[3]; c = ux * vz - uz * vx
            if abs(c) < 1e-6: continue
            wx, wz = B[2] - A[2], B[3] - A[3]; t = (wx * vz - wz * vx) / c; u = (wx * uz - wz * ux) / c
            if not (0 <= t <= 1 and 0 <= u <= 1) or {E[A[0]]['a'], E[A[0]]['b']} & {E[B[0]]['a'], E[B[0]]['b']}: continue
            if A[0] not in solve and B[0] in solve: A, B, t, u = B, A, u, t            # the first one is always solved
            seen.add(key); x, z = A[2] + (A[4] - A[2]) * t, A[3] + (A[5] - A[3]) * t; crossings.append((A[0], A[1], t, B[0], B[1], u, x, z, abs(c) / (math.hypot(ux, uz) * math.hypot(vx, vz) or 1)))
# which road is on top, from the public map
name = lambda i: names[E[i]['n']] or kind[i]
def bearing(i, k): p = E[i]['p']; return math.degrees(math.atan2(p[2 * k + 2] - p[2 * k], -(p[2 * k + 3] - p[2 * k + 1]))) % 180
apart = lambda a, b: min((a - b) % 180, (b - a) % 180)
LIST = json.load(open(os.path.join(T, 'overpasses.json'))); TOP, RULE = {}, {}; dig = []
for o in LIST:
    ox, oz = (o['at'][1] - m['lon0']) * m['kx'], -(o['at'][0] - m['lat0']) * m['kz']; best = None
    for A, k, t, B, q, u, x, z, sn in crossings:
        d = math.hypot(x - ox, z - oz)
        if d > 9: continue
        for top, kt, low, kl in ((A, k, B, q), (B, q, A, k)):
            if name(top) != o['top'] or name(low) != o['under']: continue
            sc = d + 0.4 * (apart(bearing(top, kt), o['top_bearing']) + apart(bearing(low, kl), o['under_bearing'])) + (4 if (A, B) in TOP or (B, A) in TOP else 0)
            if best is None or sc < best[0]: best = (sc, top, low, x, z)
    if best is None or best[0] > 18: sys.exit('overpasses.json: no such crossing any more: %s' % o)
    _, top, low, x, z = best; TOP[top, low] = TOP[low, top] = top; RULE[top, low] = RULE[low, top] = o; move = o.get('move', 'under')
    if move != 'top' and kind[low] not in FREE - {'trunk'}: dig.append((low, x, z))
    if move != 'under' and kind[top] not in FREE - {'trunk'}: dig.append((top, x, z))
def chain(i, x, z):            # this street and the ones that lead straight into it, so the slope has room
    got = {i}; todo = [E[i]['a'], E[i]['b']]; done = set()
    while todo:
        nd = todo.pop()
        if nd in done or math.dist(N[nd][:2], (x, z)) >= LEAD: continue
        done.add(nd)
        if len(inc[nd]) > 2 and not all(kind[j].endswith('_link') or j in solve and kind[j] in FREE for j in inc[nd]): continue            # a real street corner stays where it is
        for j in inc[nd]:
            if j not in got: got.add(j); todo.append(E[j]['b'] if E[j]['a'] == nd else E[j]['a'])
    return got
for q in dig: solve |= chain(*q)
crossings = [c if c[0] in solve else (c[3], c[4], c[5], c[0], c[1], c[2], *c[6:]) for c in crossings if c[0] in solve or c[3] in solve]
solve = sorted(solve); insolve = set(solve)

# ------------------------------------------------------------ points
X, Z, tgt, lo, hi, adj, pull = [], [], [], [], [], [], []; nodept = {}; pts = {}; fixed = {}
def point(x, z, h): X.append(x); Z.append(z); tgt.append(h); lo.append(-1e9); hi.append(1e9); adj.append([]); pull.append(0.0); return len(X) - 1
for i in solve:
    e = E[i]; p = e['p']; h = e.get('h'); n = len(p) // 2; row = []; g = GRADE.get(kind[i], STREET_GRADE); s = 0.0
    for k in range(n):
        x, z = p[2 * k], p[2 * k + 1]; y = h[k] if h else ground(x, z)
        if k in (0, n - 1):
            nd = e['a'] if k == 0 else e['b']
            if nd not in nodept: nodept[nd] = point(x, z, y)
            v = nodept[nd]
        else: v = point(x, z, y)
        if k:
            x0, z0 = p[2 * k - 2], p[2 * k - 1]; L = math.dist((x0, z0), (x, z)); parts = max(1, math.ceil(L / STEP)); y0 = h[k - 1] if h else 0
            for q in range(1, parts): t = q / parts; xx, zz = x0 + (x - x0) * t, z0 + (z - z0) * t; row.append((point(xx, zz, y0 + (y - y0) * t if h else ground(xx, zz)), k - 1, t))
        row.append((v, k, 0.0))
    pts[i] = row
    for (a, _, _), (b, _, _) in zip(row, row[1:]): L = max(math.dist((X[a], Z[a]), (X[b], Z[b])), 0.3); adj[a].append((b, L, g * L)); adj[b].append((a, L, g * L))
    loose = e.get('t') and min(len(inc[e['a']]), len(inc[e['b']])) == 1; big = names[e['n']] == 'Golden Gate Bridge'            # loose: a tunnel cut off by the edge of the map, so its far end is a guess
    for v, _, _ in row: pull[v] = max(pull[v], 0.0 if loose or (big and tgt[v] < 60) else 0.25 if h else 1.0)            # how strongly today's height counts: real ground more than a guessed deck, and the big bridge's false dips over the bluffs not at all
    if e.get('t') and not loose:            # a tunnel may not come up through its hill, nor wander off downwards
        for v, k, t in row: hi[v] = min(hi[v], max(tgt[v], ground(X[v], Z[v]) - 9)); lo[v] = max(lo[v], tgt[v] - 5)
for nd, v in nodept.items():
    out = [j for j in inc[nd] if j not in insolve]
    if out or (len(inc[nd]) > 2 and any(2 <= E[j]['c'] <= 7 for j in inc[nd])): y = E[out[0]]['h'][0 if E[out[0]]['a'] == nd else -1] if out and all('h' in E[j] for j in out) else ground(X[v], Z[v]); lo[v] = hi[v] = tgt[v] = y; fixed[v] = y
for i in solve:
    if not E[i].get('t'):
        for v, _, _ in pts[i]:
            if v not in fixed: lo[v] = max(lo[v], 1.2)            # nothing is dug below the bay
print('pieces solved %d, points %d, ends held at street height %d' % (len(solve), len(X), len(fixed)))
def locate(i, k, t):            # the two solved points around a spot on a piece
    row = pts[i]; f = k + t
    for (a, k1, t1), (b, k2, t2) in zip(row, row[1:]):
        if k1 + t1 - 1e-9 <= f <= k2 + t2 + 1e-9: return a, b, (f - k1 - t1) / max(k2 + t2 - k1 - t1, 1e-9)
    return row[-1][0], row[-1][0], 0.0

# ------------------------------------------------------------ what must clear what, and what must be level
clear, level, flat, over = [], [], [], collections.defaultdict(list)            # clear: (upper spot, lower spot or a set height); level: (point, spot)
def rank(i): return -1 if E[i].get('t') else 1 if 'h' in E[i] else 0
for A, k, t, B, q, u, x, z, sn in crossings:
    ya, yb = old(A, k, t, x, z), old(B, q, u, x, z)
    listed = TOP.get((A, B)); o = RULE.get((A, B))
    if listed is None and rank(A) == rank(B) == 0: flat.append((abs(ya - yb), name(A), name(B), where(x, z), B in insolve)); continue            # nobody knows: left as it is
    up = listed == A if listed is not None else ya > yb if abs(ya - yb) > 1 or rank(A) == rank(B) else rank(A) > rank(B); sa, sb = locate(A, k, t), locate(B, q, u) if B in insolve else yb
    over[A, B].append((x, z, up)); over[B, A].append((x, z, not up)); hi_, lo_ = (A, B) if up else (B, A)
    gap = UNDER if o and kind[lo_] not in FREE - {'trunk'} else CLEAR; share = 0.0 if o and o['layers'][1] < 0 and o.get('move') is None else 1.0 if o and o.get('move') == 'top' else None
    clear.append((sa, sb, True, A, B, gap, share) if up else (sb, sa, True, B, A, gap, share))
# the next piece of the same road counts as crossing too, or it would be pulled level right beside the overpass
for (A, B), l in list(over.items()):
    for i in (A,):
        for nd in (E[i]['a'], E[i]['b']):
            if len(inc[nd]) != 2: continue
            j = next((j for j in inc[nd] if j != i), i)
            if j != i and j != B: over[j, B] += l; over[B, j] += [(x, z, not up) for x, z, up in l]
pairs = collections.defaultdict(list); hold = []            # hold: a ramp point whose middle is still under a lane of the freeway it leaves, and the spot of that lane it must stay level with
for i in solve:
    if kind[i] not in FREE: continue
    row = pts[i]
    for r, (v, k, t) in enumerate(row):
        a, b = row[max(r - 1, 0)][0], row[min(r + 1, len(row) - 1)][0]; dx, dz = X[b] - X[a], Z[b] - Z[a]; dl = math.hypot(dx, dz) or 1; best = {}
        for s in cells.get((int(X[v] // CELL), int(Z[v] // CELL)), ()):
            j, q, x1, z1, x2, z2 = segs[s]
            if j == i or j not in insolve or kind[j] not in FREE: continue
            ux, uz = x2 - x1, z2 - z1; l2 = ux * ux + uz * uz
            if l2 < 1e-6 or abs(ux * dx + uz * dz) < 0.88 * dl * math.sqrt(l2): continue
            w = ((X[v] - x1) * ux + (Z[v] - z1) * uz) / l2
            if not 0 <= w <= 1: continue
            d = math.hypot(x1 + ux * w - X[v], z1 + uz * w - Z[v])
            if d < (width[i] + width[j]) / 2 + SIDE and (j not in best or d < best[j][0]): best[j] = (d, q, w)
        for j, (d, q, w) in best.items():
            sp = locate(j, q, w)
            if v not in sp[:2]: pairs[i, j].append((v, d, old(j, q, w, X[v], Z[v]), sp, dx / dl, dz / dl))
# double decks: the two directions of one freeway drawn right on top of each other (bay bridge, the end of 280). one direction is the top deck all the way
facing = lambda q: q[4] * (X[q[3][1]] - X[q[3][0]]) + q[5] * (Z[q[3][1]] - Z[q[3][0]])            # below 0: the other road runs the opposite way
double = {ij for ij, l in pairs.items() if facing(l[len(l) // 2]) < 0 and names[E[ij[0]]['n']] == names[E[ij[1]]['n']] != '' and kind[ij[0]] == kind[ij[1]] == 'motorway' and sorted(q[1] for q in l)[len(l) // 2] < 0.42 * (width[ij[0]] + width[ij[1]]) / 2}
ref, score = {}, collections.Counter(); top = lambda i, q: (1 if q[4] * ref[names[E[i]['n']]][0] + q[5] * ref[names[E[i]['n']]][1] > 0 else -1)
for i, j in sorted(double):
    for q in pairs[i, j]: ref.setdefault(names[E[i]['n']], q[4:6]); score[names[E[i]['n']]] += (tgt[q[0]] - q[2]) * top(i, q)
moved = {}
for (i, j), l in sorted(pairs.items()):
    half = (width[i] + width[j]) / 2; bridge = names[E[i]['n']] == names[E[j]['n']] == 'Golden Gate Bridge'
    for q in l:
        v, d, y, sp = q[:4]; diff = tgt[v] - y; me, it = (v, v, 0.0), sp
        if (i, j) in double:
            up = top(i, q) * score[names[E[i]['n']]] > 0; clear.append((me, it, False, i, j, DECKS) if up else (it, me, False, j, i, DECKS)); moved[v] = max(tgt[v], y) - (0 if up else DECKS); continue
        near = [o for o in over[i, j] if math.dist(o[:2], (X[v], Z[v])) < 90]            # close to where one passes over the other, so not level lanes
        if near or (abs(diff) > 8 and not bridge):
            if d < 0.7 * half: clear.append((me, it, False, i, j) if (near[0][2] if near else diff > 0) else (it, me, False, j, i))
        elif bridge or d < 0.6 * half or (kind[i] != kind[j] and abs(diff) < 6 and d < max(width[i], width[j]) / 2 + 1) or (abs(diff) < 3.5 and kind[i] == kind[j]):
            ramp = kind[i].endswith('_link') and kind[j] in ('motorway', 'trunk')
            if ramp and d < width[j] / 2 + 1.0 and abs(diff) < 6: hold.append((v, sp, j))            # stays at the lane's height until it is clear of the lane, then lets down gently
            if not (kind[j].endswith('_link') and kind[i] in ('motorway', 'trunk')): level.append((v, sp))            # a freeway never follows its ramp            # a ramp still on top of the lane it leaves, or two halves of one road
count = collections.Counter(v for v, _, _ in hold); first = {v: j for v, _, j in hold if count[v] == 1}            # under two decks at once (a ramp between double decks) there is no one lane to follow
hold = []
for i in solve:            # only the stretch that starts where the ramp leaves (or joins) that freeway: the same road's ends meet there
    if not kind[i].endswith('_link'): continue
    for row, nd in ((pts[i], E[i]['a']), (pts[i][::-1], E[i]['b'])):
        for v, _, _ in row:
            if v == nodept.get(nd): continue            # the joining point is the freeway's own
            sp = next((q[3] for q in pairs[i, first[v]] if q[0] == v), None) if v in first and first[v] in inc[nd] else None
            if sp is None: break
            hold.append((v, sp))
for v, y in moved.items():
    if v not in fixed: tgt[v] = y
print('crossings to keep clear %d, side by side points %d' % (len(clear), len(level)))

# ------------------------------------------------------------ solve
def envelope(val, sign):            # sign 1: highest profile under every val + grade * distance; sign -1: lowest profile over every val - grade * distance
    d = [sign * v for v in val]; pq = [(v, i) for i, v in enumerate(d) if v < 1e8]; heapq.heapify(pq)
    while pq:
        v, i = heapq.heappop(pq)
        if v > d[i]: continue
        for j, _, c in adj[i]:
            if v + c < d[j]: d[j] = v + c; heapq.heappush(pq, (v + c, j))
    return [sign * v for v in d]
beside = collections.defaultdict(list)
for v, (a, b, w) in level:
    beside[v].append((a, b, w))
    if w < 0.5: beside[a].append((v, v, 0.0))
    else: beside[b].append((v, v, 0.0))
SMOOTH = 60.0            # metres: bumps shorter than this are ironed out
def fit(sweeps):
    U = envelope(hi, 1); L = envelope(lo, -1); tight = [i for i in range(len(X)) if L[i] > U[i] + 0.02]
    for i in tight: L[i] = U[i] = (L[i] + U[i]) / 2
    cut = lambda h: [min(max(y, a), b) for y, a, b in zip(h, L, U)]
    ease = lambda h: [(a + b) / 2 for a, b in zip(envelope(h, 1), envelope(h, -1))]
    h = cut(tgt); ties = [(i, j, c, *((0, 1) if i in fixed else (1, 0) if j in fixed else (0.5, 0.5))) for i in range(len(X)) for j, _, c in adj[i] if i < j and not (i in fixed and j in fixed)]
    for s in range(400):            # nearest profile to today's heights that keeps the grade: share out every too steep step, pull gently back, repeat
        for i, j, c, a, b in (ties if s % 2 else reversed(ties)):
            d = h[i] - h[j]
            if d > c: h[i] -= (d - c) * a; h[j] += (d - c) * b
            elif d < -c: h[i] += (-c - d) * a; h[j] -= (-c - d) * b
        for v, (i, j, w) in level:            # lanes side by side: meet in the middle
            d = h[i] + (h[j] - h[i]) * w - h[v]
            if abs(d) > 0.1 and v not in fixed: h[v] += d * 0.5
            if abs(d) > 0.1 and i not in fixed and j not in fixed: h[i] -= d * 0.5 * (1 - w); h[j] -= d * 0.5 * w
        for v, (a, b, w) in hold:
            if v not in fixed: h[v] = min(max(h[a] + (h[b] - h[a]) * w, L[v]), U[v])
        back = 0.12 * (1 - s / 400) ** 2; h = [min(max(y + back * w * (t - y), l), u) for y, w, t, l, u in zip(h, pull, tgt, L, U)]
    base = h = cut(ease(h)); h = h[:]
    for s in range(sweeps):
        for i in (range(len(X)) if s % 2 == 0 else range(len(X) - 1, -1, -1)):
            if i in fixed: continue
            sw = sh = 0.0; ls = 0.0
            for j, l, _ in adj[i]: sw += 1 / l; sh += h[j] / l; ls += l
            w = ls / 2 / SMOOTH ** 2 * max(pull[i], 0.05); sw += w; sh += w * base[i]
            for a, b, t in beside.get(i, ()): sw += 2.0; sh += 2.0 * (h[a] + (h[b] - h[a]) * t)
            y = sh / sw; h[i] = min(max(y, L[i]), U[i])
        for v, (a, b, w) in hold:
            if v not in fixed: h[v] = min(max(h[a] + (h[b] - h[a]) * w, L[v]), U[v])
        if s % 10 == 9: h = cut(ease(h))
    h = cut(ease(h))
    for v, (a, b, w) in hold:
        if v not in fixed: h[v] = min(max(h[a] + (h[b] - h[a]) * w, L[v]), U[v])
    pinned = {v for v, _ in hold}
    for s in range(3):            # round off the corners where a limit stopped the curve
        n = h[:]
        for i in range(len(X)):
            if i in fixed or i in pinned or len(adj[i]) != 2: continue
            (a, la, _), (b, lb, _) = adj[i]; n[i] = 0.5 * h[i] + 0.5 * (h[a] * lb + h[b] * la) / (la + lb)
        h = n
    return h, L, U, tight
at = lambda h, s: s if isinstance(s, float) else h[s[0]] + (h[s[1]] - h[s[0]]) * s[2]
clear = [(q[0] if isinstance(q[0], tuple) else float(q[0]), q[1] if isinstance(q[1], tuple) else float(q[1]), *q[3:5], q[5] if len(q) > 5 else CLEAR, q[6] if len(q) > 6 else None) for q in clear]
for turn in range(14):
    last = turn == 13; h, L, U, tight = fit(120 if last else 40); short = 0; worst = 0
    if last: break
    for u, l, a, b, gap, give in clear:            # where the gap is too small, lift the upper road and lower the other, as far as each can go
        need = gap - (at(h, u) - at(h, l))
        if need <= 0.03: continue
        short += 1; worst = max(worst, need); yu, yl = at(h, u), at(h, l); room = max(0.0, min(U[u[0]], U[u[1]]) - yu) if isinstance(u, tuple) else 0.0; drop = max(0.0, yl - max(L[l[0]], L[l[1]])) if isinstance(l, tuple) else 0.0
        share = give if give is not None else 0.7 if E[a].get('h') else 0.5; du = min(room, need * share); dl = min(drop, need - du); du = min(room, need - dl)
        if du > 0:
            for v in u[:2]:
                if v not in fixed: lo[v] = max(lo[v], min(yu + du + (h[v] - yu), hi[v]))
        if dl > 0:
            for v in l[:2]:
                if v not in fixed: hi[v] = min(hi[v], max(yl - dl + (h[v] - yl), lo[v]))
    print('  pass %d: %d crossings short, worst %.1f m' % (turn + 1, short, worst))
    if not short and turn < 12: h, L, U, tight = fit(120); break

# a ramp that cannot follow its freeway's lane without a steep step (a freeway climbing away from it, a merge squeezed into a few metres) goes back to letting down at once
held = {v for v, _ in hold}; broken = set()
for i in solve:
    g = GRADE.get(kind[i], STREET_GRADE)
    if any(a in held or b in held for (a, _, _), (b, _, _) in zip(pts[i], pts[i][1:]) if abs(h[a] - h[b]) > 1.05 * g * max(math.dist((X[a], Z[a]), (X[b], Z[b])), 0.3)): broken.add(i)
if broken:
    own = {v for i in broken for v, _, _ in pts[i]}; hold = [q for q in hold if q[0] not in own]; print('ramps that could not hold the lane: %d' % len(broken)); h, L, U, tight = fit(120)
# ------------------------------------------------------------ write back: the old points, plus only as many new ones as the curve needs
store = {}; added = 0; FREEWAY = {cls.index(q) for q in ('motorway', 'motorway_link')}; ends = collections.defaultdict(list)
for A, k, t, B, q, u, x, z, sn in crossings:            # a road on the ground that passes over another becomes a bridge there: give it a point where each end of that bridge stands
    for i, j in ((A, B), (B, A)): ends[i].append((x, z, (width[j] / 2 + 3.7) / max(sn, 0.25) + width[i] / 2 * math.sqrt(1 - min(sn, 1) ** 2) / max(sn, 0.25)))
def stand(P, H, x, z, off):
    S = [0.0]; best = (9e9, 0)
    for k in range(1, len(H)):
        ax, az, bx, bz = P[2 * k - 2:2 * k + 2]; L = math.hypot(bx - ax, bz - az); t = max(0, min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L or 1))); d = math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z)
        if d < best[0]: best = (d, S[-1] + L * t)
        S.append(S[-1] + L)
    for s in (best[1] - off, best[1] + off):
        if not 2 < s < S[-1] - 2 or min(abs(s - q) for q in S) < 1.5: continue
        k = next(k for k in range(1, len(S)) if S[k] >= s); f = (s - S[k - 1]) / (S[k] - S[k - 1]); P[2 * k:2 * k] = [round(P[2 * k - 2] + (P[2 * k] - P[2 * k - 2]) * f, 1), round(P[2 * k - 1] + (P[2 * k + 1] - P[2 * k - 1]) * f, 1)]; H.insert(k, round(H[k - 1] + (H[k] - H[k - 1]) * f, 2)); S.insert(k, s)
for i in solve:
    e = E[i]; row = pts[i]; p0 = e['p']; store[str(i)] = [p0, e.get('h')]; P, H = [], []; start = [r for r, q in enumerate(row) if q[2] == 0.0]
    for a, b in zip(start, start[1:]):
        parts = 1; S = [math.dist((X[row[a][0]], Z[row[a][0]]), (X[row[r][0]], Z[row[r][0]])) for r in range(a, b + 1)]; Y = [h[row[r][0]] for r in range(a, b + 1)]; T_ = S[-1] or 1
        def prof(s):
            for r in range(len(S) - 1):
                if s <= S[r + 1] + 1e-9: return Y[r] + (Y[r + 1] - Y[r]) * (s - S[r]) / max(S[r + 1] - S[r], 1e-9)
            return Y[-1]
        while parts < b - a:
            K = [prof(T_ * q / parts) for q in range(parts + 1)]
            if max(abs(prof(s) - (K[min(int(s / T_ * parts), parts - 1)] * (1 - (f := s / T_ * parts - min(int(s / T_ * parts), parts - 1))) + K[min(int(s / T_ * parts), parts - 1) + 1] * f)) for s in S) < 0.05: break
            parts += 1
        x1, z1, x2, z2 = X[row[a][0]], Z[row[a][0]], X[row[b][0]], Z[row[b][0]]; added += parts - 1
        for q in range(parts): P += [round(x1 + (x2 - x1) * q / parts, 1), round(z1 + (z2 - z1) * q / parts, 1)]; H.append(round(prof(T_ * q / parts), 2))
    P += p0[-2:]; H.append(round(h[row[-1][0]], 2)); fill = [h[v] - ground(X[v], Z[v]) for v, _, _ in row]; g = 0 if had[i] or (e['c'] in FREEWAY and max(fill) > 5 and sum(fill) / len(fill) > 2.5) else 1; 
    if g:
        for q in ends[i]: stand(P, H, *q)
    e['p'] = P; e['h'] = H; e['g'] = g
for A, k, t, B, q, u, x, z, sn in crossings:            # a plain street that a dug one passes under
    if B not in insolve and TOP.get((A, B)) == B:
        e = E[B]
        if str(B) not in store: store[str(B)] = [e['p'][:], None]; e['g'] = 2
        P = e['p'][:]; H = [0.0] * (len(P) // 2); [stand(P, H, *q_) for q_ in ends[B] if math.dist(q_[:2], (x, z)) < 1]; e['p'] = P
json.dump(store, open(KEEP, 'w'), separators=(',', ':')); json.dump(R, open(os.path.join(D, 'roads.json'), 'w'), separators=(',', ':'))
print('points added %d' % added)

# ------------------------------------------------------------ what could not be met
low = sorted((at(h, u) - at(h, l), names[E[a]['n']] or kind[a], names[E[b]['n']] or kind[b], where(X[(u if isinstance(u, tuple) else l)[0]], Z[(u if isinstance(u, tuple) else l)[0]])) for u, l, a, b, gap, give in clear if at(h, u) - at(h, l) < 4.9)
print('crossings with less than 5 m: %d of %d' % (len(low), len(clear)))
steps = sorted(((abs(h[v] - at(h, s)), where(X[v], Z[v])) for v, s in level if abs(h[v] - at(h, s)) > 0.4), reverse=True)
print('side by side lanes more than 0.4 m apart in height: %d of %d' % (len(steps), len(level)))
dug = sorted(((h[v] - ground(X[v], Z[v]), where(X[v], Z[v]), names[E[i]['n']] or kind[i]) for i in solve if E[i]['g'] for v, _, _ in pts[i]))
print('ground level pieces: cut up to %.1f m, fill up to %.1f m; points moved more than 3 m: %d of %d' % (-dug[0][0], dug[-1][0], sum(abs(d[0]) > 3 for d in dug), len(dug)))
if '--report' in sys.argv:
    for l in low: print('   gap %.1f m  %s over %s  %s' % l)
    for s in steps[::8]: print('   step %.1f m  %s' % s)
    for q in dug[:12] + dug[-12:]: print('   %+.1f m  %s  %s' % q)
    for f in flat: print('   on the flat: %s x %s  %s' % f[1:4])
    for v in tight[:40]: print('   too short for the climb: %s' % where(X[v], Z[v]))
