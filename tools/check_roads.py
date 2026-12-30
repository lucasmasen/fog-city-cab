"""How drivable are the freeways? Reads data/ only (no network) and prints what is wrong, with places.
Usage: python3 tools/check_roads.py            exit code 0 when every limit is met, 1 when not.
Pieces within EDGE metres of the map's edge are left out: the map stops there, so they cannot be right."""
import collections, json, math, os, struct, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
EDGE = 600; STEP = 8.0; MAX_GRADE = {'motorway': 0.07, 'trunk': 0.12, 'motorway_link': 0.10, 'trunk_link': 0.12}; MAX_JUMP = 0.3
m = json.load(open(os.path.join(D, 'meta.json'))); r = json.load(open(os.path.join(D, 'roads.json')))
N, E, names, cls = r['nodes'], r['edges'], r['names'], m['classes']; nx, nz = m['nx'], m['nz']
dem = struct.unpack('<%dh' % (nx * nz), open(os.path.join(D, 'dem.bin'), 'rb').read()[:nx * nz * 2])
def ground(x, z):            # the same triangles the game draws
    u = min(max((x - m['gx0']) / m['cs'], 0), nx - 1.001); v = min(max((z - m['gz0']) / m['cs'], 0), nz - 1.001)
    i, j = int(u), int(v); fu, fv = u - i, v - j; o = j * nx + i; a, b, d, e = (dem[k] / 10 for k in (o, o + 1, o + nx, o + nx + 1))
    return a + (b - a) * fu + (d - a) * fv if fu + fv <= 1 else e + (d - e) * (1 - fu) + (b - e) * (1 - fv)
where = lambda x, z: '%.5f, %.5f' % (m['lat0'] - z / m['kz'], m['lon0'] + x / m['kx'])
X1, Z1 = m['gx0'] + (nx - 1) * m['cs'], m['gz0'] + (nz - 1) * m['cs']
inside = lambda x, z: min(x - m['gx0'], X1 - x, z - m['gz0'], Z1 - z) > EDGE
steep, ends, total = [], collections.defaultdict(list), 0
for e in E:
    p, h, n = e['p'], e.get('h'), len(e['p']) // 2; k = cls[e['c']]
    H = h if h else [max(ground(p[2 * i], p[2 * i + 1]), 1.2) for i in range(n)]
    ends[e['a']].append((H[0], k, e['n'])); ends[e['b']].append((H[-1], k, e['n']))
    if k not in MAX_GRADE or not all(inside(p[2 * i], p[2 * i + 1]) for i in range(n)): continue
    total += 1; worst = 0; prev = None
    for i in range(n - 1):
        L = math.dist(p[2 * i:2 * i + 2], p[2 * i + 2:2 * i + 4]); parts = max(1, math.ceil(L / STEP))
        for s in range(parts + 1):
            t = s / parts; x = p[2 * i] + (p[2 * i + 2] - p[2 * i]) * t; z = p[2 * i + 1] + (p[2 * i + 3] - p[2 * i + 1]) * t
            y = H[i] + (H[i + 1] - H[i]) * t if h else max(ground(x, z), 1.2)
            if prev is not None and s and L / parts > 2: worst = max(worst, abs(y - prev) / (L / parts))
            prev = y
    if worst > MAX_GRADE[k]: steep.append((worst / MAX_GRADE[k], worst, k, names[e['n']] or '(ramp)', where(p[0], p[1])))
jumps = []
for nd, l in ends.items():
    if len(l) > 1 and any(t[1] in MAX_GRADE for t in l) and inside(*N[nd][:2]):
        d = max(t[0] for t in l) - min(t[0] for t in l)
        if d > MAX_JUMP: jumps.append((d, names[l[0][2]] or '(ramp)', where(*N[nd][:2])))
print('freeway and ramp pieces checked: %d' % total)
print('too steep: %d' % len(steep))
for s in sorted(steep, reverse=True)[:15]: print('   %3d%%  %-14s %-34s %s' % (s[1] * 100, s[2], s[3], s[4]))
print('height jumps over %.1f m where pieces join: %d' % (MAX_JUMP, len(jumps)))
for j in sorted(jumps, reverse=True)[:15]: print('   %.1f m  %-34s %s' % j)
sys.exit(1 if steep or jumps else 0)
