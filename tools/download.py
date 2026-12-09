"""Download San Francisco map data (OpenStreetMap via Overpass) and elevation tiles. Usage: download.py <out_dir>"""
import sys, os, time, json, math, urllib.request, urllib.parse
OUT = sys.argv[1]
UA = {'User-Agent': 'fog-city-cab-game/0.1'}
S, W, N, E = 37.700, -122.520, 37.845, -122.295
EPS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
def overpass(q, name):
    path = os.path.join(OUT, name)
    if os.path.exists(path) and os.path.getsize(path) > 200: print('have', name); return
    for attempt in range(6):
        ep = EPS[attempt % len(EPS)]
        try:
            req = urllib.request.Request(ep, data=urllib.parse.urlencode({'data': q}).encode(), headers=UA)
            with urllib.request.urlopen(req, timeout=400) as r: data = r.read()
            json.loads(data)   # must parse
            open(path, 'wb').write(data); print('ok', name, len(data)); time.sleep(3); return
        except Exception as e:
            print('retry', name, attempt, repr(e)[:120]); time.sleep(15 + attempt * 15)
    print('FAILED', name)
bb = f'({S},{W},{N},{E})'
HW = 'motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link'
overpass(f'[out:json][timeout:300];way["highway"~"^({HW})$"]{bb};out geom;', 'roads.json')
overpass(f'[out:json][timeout:120];node["highway"="traffic_signals"]{bb};out;', 'signals.json')
overpass(f'[out:json][timeout:300];(way["leisure"~"^(park|golf_course|nature_reserve|garden|pitch)$"]{bb};relation["leisure"~"^(park|golf_course|nature_reserve)$"]{bb};way["landuse"~"^(grass|forest|cemetery|recreation_ground|meadow)$"]{bb};way["natural"~"^(wood|scrub|beach|sand|water|grassland)$"]{bb};relation["natural"~"^(water|wood|beach)$"]{bb};relation["boundary"="national_park"]{bb};);out geom;', 'green.json')
# elevation: terrarium tiles, zoom 13
Z = 13
def tile(lat, lon):
    n = 2 ** Z; x = int((lon + 180) / 360 * n); y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n); return x, y
x0, y0 = tile(N, W); x1, y1 = tile(S, E)
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        p = os.path.join(OUT, f'dem_{Z}_{x}_{y}.png')
        if os.path.exists(p): continue
        for attempt in range(4):
            try:
                req = urllib.request.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', headers=UA)
                with urllib.request.urlopen(req, timeout=60) as r: open(p, 'wb').write(r.read())
                break
            except Exception as e: print('dem retry', x, y, repr(e)[:80]); time.sleep(5)
print('dem tiles', x0, x1, y0, y1)
# buildings, in a 4 x 4 grid of requests
bS, bW, bN, bE = 37.705, -122.517, 37.835, -122.355
for a in range(4):
    for b in range(4):
        s = bS + (bN - bS) * a / 4; n = bS + (bN - bS) * (a + 1) / 4; w = bW + (bE - bW) * b / 4; e = bW + (bE - bW) * (b + 1) / 4
        overpass(f'[out:json][timeout:300];way["building"]({s},{w},{n},{e});out geom;', f'bld_{a}_{b}.json')
print('DONE')
