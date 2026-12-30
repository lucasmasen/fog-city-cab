"""Every place where one road passes over or under another, and how much room there is. Usage: python3 tools/check_crossings.py [--all] [--json FILE]
Counts, for freeways, ramps and bridges: roads that cut straight through each other (under 1 m apart, no junction there) and gaps too low to drive under."""
import collections, json, math, os, struct, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data'); m = json.load(open(os.path.join(D, 'meta.json'))); R = json.load(open(os.path.join(D, 'roads.json')))
E, names, cls = R['edges'], R['names'], m['classes']; nx, nz = m['nx'], m['nz']; dem = struct.unpack('<%dh' % (nx * nz), open(os.path.join(D, 'dem.bin'), 'rb').read()[:nx * nz * 2])
def ground(x, z):
    u = min(max((x - m['gx0']) / m['cs'], 0), nx - 1.001); v = min(max((z - m['gz0']) / m['cs'], 0), nz - 1.001); i, j = int(u), int(v); fu, fv = u - i, v - j; o = j * nx + i; a, b, d, e = (dem[k] / 10 for k in (o, o + 1, o + nx, o + nx + 1))
    return max(a + (b - a) * fu + (d - a) * fv if fu + fv <= 1 else e + (d - e) * (1 - fu) + (b - e) * (1 - fv), 1.2)
where = lambda x, z: '%.5f, %.5f' % (m['lat0'] - z / m['kz'], m['lon0'] + x / m['kx'])
def y(i, k, t, x, z): h = E[i].get('h'); return h[k] + (h[k + 1] - h[k]) * t if h else ground(x, z)
CELL = 50.0; cells = collections.defaultdict(list); segs = []
for i, e in enumerate(E):
    p = e['p']
    for k in range(len(p) // 2 - 1):
        q = p[2 * k:2 * k + 4]; s = len(segs); segs.append((i, k, *q))
        for a in range(int(min(q[0], q[2]) // CELL), int(max(q[0], q[2]) // CELL) + 1):
            for b in range(int(min(q[1], q[3]) // CELL), int(max(q[1], q[3]) // CELL) + 1): cells[a, b].append(s)
out = []; seen = set()
for l in cells.values():
    for n, s in enumerate(l):
        for q in l[n + 1:]:
            A, B = segs[s], segs[q]
            if A[0] == B[0] or (min(s, q), max(s, q)) in seen or not ('h' in E[A[0]] or 'h' in E[B[0]]): continue
            if {E[A[0]]['a'], E[A[0]]['b']} & {E[B[0]]['a'], E[B[0]]['b']}: continue
            ux, uz, vx, vz = A[4] - A[2], A[5] - A[3], B[4] - B[2], B[5] - B[3]; c = ux * vz - uz * vx
            if abs(c) < 1e-6: continue
            wx, wz = B[2] - A[2], B[3] - A[3]; t = (wx * vz - wz * vx) / c; u = (wx * uz - wz * ux) / c
            if not (0 <= t <= 1 and 0 <= u <= 1): continue
            seen.add((min(s, q), max(s, q))); x, z = A[2] + ux * t, A[3] + uz * t; ya, yb = y(A[0], A[1], t, x, z), y(B[0], B[1], u, x, z); up, lo = (A[0], B[0]) if ya >= yb else (B[0], A[0])
            out.append(dict(gap=round(abs(ya - yb), 2), up=up, lo=lo, x=round(x, 1), z=round(z, 1), sin=round(abs(c) / (math.hypot(ux, uz) * math.hypot(vx, vz)), 2), at=where(x, z), yu=round(max(ya, yb), 1), gr=round(ground(x, z), 1)))
nm = lambda i: names[E[i]['n']] or cls[E[i]['c']]
bad = sorted((o for o in out if o['gap'] < 4.4), key=lambda o: o['gap'])
print('%d crossings: %d cut through each other, %d too low to drive under (1 to 4.4 m), %d fine' % (len(out), sum(o['gap'] < 1 for o in out), sum(1 <= o['gap'] < 4.4 for o in out), sum(o['gap'] >= 4.4 for o in out)))
for o in (bad if '--all' in sys.argv else bad[:12]): print('  %4.1f m  %s [%s%s] x %s [%s%s]  sin %.2f  %s' % (o['gap'], nm(o['up']), cls[E[o['up']]['c']], '' if 'h' not in E[o['up']] else ' g%s' % E[o['up']].get('g'), nm(o['lo']), cls[E[o['lo']]['c']], '' if 'h' not in E[o['lo']] else ' g%s' % E[o['lo']].get('g'), o['sin'], o['at']))
if '--json' in sys.argv: json.dump(out, open(sys.argv[sys.argv.index('--json') + 1], 'w'))
