// Drives the freeways and ramps in a hidden Chrome with the game's own physics and prints what went wrong.
// Usage: PLAYWRIGHT=<path to playwright-core> CHROME=<path to Chrome> node tools/drive_test.mjs [routes] [repo folder]
//   routes: any of 101,280,central,bay,gate,on,off (comma separated; default all). OUT=<folder> saves pictures along the way. MAXMS = hard stop (default 170000).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core');
const ROOT = path.resolve(process.argv[3] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')), WANT = (process.argv[2] || '101,280,central,bay,gate,on,off').split(','), OUT = process.env.OUT;
const TOP = 34, NRAMP = +(process.env.RAMPS || 12);            // metres a second (76 mph); how many ramps each way
// ---- routes, from the map itself
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f))), M = J('meta.json'), { nodes: N, edges: E, names } = J('roads.json');
const XZ = (la, lo) => [(lo - M.lon0) * M.kx, -(la - M.lat0) * M.kz], LL = (x, z) => (M.lat0 - z / M.kz).toFixed(5) + ', ' + (M.lon0 + x / M.kx).toFixed(5);
const len = e => { let s = 0; for (let i = 2; i < e.p.length; i += 2) s += Math.hypot(e.p[i] - e.p[i - 2], e.p[i + 1] - e.p[i - 1]); return s; }, LEN = E.map(len), FREE = e => e.c <= 1 || e.c === 8 || e.c === 9;
const outOf = N.map(() => []), into = N.map(() => []); E.forEach((e, i) => { if (!FREE(e)) return; outOf[e.a].push([i, 1]); into[e.b].push([i, 1]); if (!e.o) { outOf[e.b].push([i, -1]); into[e.a].push([i, -1]); } });
const endOf = (i, d) => d > 0 ? E[i].b : E[i].a;
function route(starts, done, max = 25000) { const D = new Map(starts.map(k => [k, 0])), from = new Map(), Q = [...D].map(([k]) => [0, k]);
  while (Q.length) { Q.sort((a, b) => b[0] - a[0]); const [d, k] = Q.pop(); if (d > D.get(k)) continue; if (d > max) break; if (done(k) && from.has(k)) { const r = []; for (let q = k; from.has(q);) { const [i, dir, p] = from.get(q); r.unshift([i, dir]); q = p; } return r; }
    for (const [i, dir] of outOf[k]) { const q = endOf(i, dir), nd = d + LEN[i] * (E[i].c <= 1 ? 1 : 1.3); if (nd < (D.get(q) ?? 1e9)) { D.set(q, nd); from.set(q, [i, dir, k]); Q.push([nd, q]); } } } return null; }
const near = (ll, list, r) => { const [x, z] = XZ(...ll); return N.map((n, k) => k).filter(k => Math.hypot(N[k][0] - x, N[k][1] - z) < r && list[k].some(([i]) => E[i].c <= 1 && E[i].c === 0 || E[i].c === 1)); };
const between = (A, B) => { const to = new Set(near(B, into, 260)); return route(near(A, outOf, 260), k => to.has(k)); };
const line = r => { const P = []; for (const [i, d] of r) { const e = E[i], n = e.p.length / 2; for (let q = 0; q < n; q++) { const k = d > 0 ? q : n - 1 - q; if (q === 0 && P.length) continue; P.push([e.p[k * 2], e.p[k * 2 + 1], e.h ? e.h[k] : null]); } } return P; };
const GO = { 101: ['101 James Lick / Bayshore', [37.7110, -122.3950], [37.7675, -122.4060]], 280: ['280 Foran / Southern Embarcadero', [37.7100, -122.4690], [37.7735, -122.3965]], central: ['Central Freeway', [37.7680, -122.4060], [37.7715, -122.4225]], bay: ['80 onto the Bay Bridge', [37.7705, -122.4070], [37.8205, -122.3300], [37.8230, -122.3215]], gate: ['Presidio Parkway onto the Golden Gate Bridge', [37.8030, -122.4500], [37.8310, -122.4805]] };
const runs = [];
for (const k of WANT) if (GO[k]) { const [n, A, B, B2] = GO[k]; for (const [a, b, w] of [[A, B, 'out'], [B2 || B, A, 'back']]) { const r = between(a, b); if (r) runs.push({ n: n + ' (' + w + ')', P: line(r) }); else console.log('no route: ' + n + ' ' + w); } }
const city = N.map(() => false); E.forEach(e => { if (e.c >= 2 && e.c <= 7) city[e.a] = city[e.b] = true; });
const inCity = k => { const [la, lo] = LL(...N[k]).split(', ').map(Number); return la > 37.712 && la < 37.81 && lo > -122.48 && lo < -122.38; }, onFwy = k => outOf[k].some(([i]) => E[i].c === 0), offFwy = k => into[k].some(([i]) => E[i].c === 0);
function ramps(on) { const all = []; for (let k = 0; k < N.length; k++) { if (!inCity(k)) continue;
    if (on) { if (!city[k] || !outOf[k].some(([i]) => E[i].c === 8)) continue; const r = route([k], q => onFwy(q), 1500); if (!r || !r.every(([i]) => E[i].c === 8)) continue; let L = 0, q = endOf(...r[r.length - 1]); while (L < 200) { const o = outOf[q].find(([i]) => E[i].c === 0); if (!o) break; r.push(o); L += LEN[o[0]]; q = endOf(...o); } all.push({ k, r }); }
    else { if (!offFwy(k) || !outOf[k].some(([i]) => E[i].c === 8)) continue; const first = outOf[k].filter(([i]) => E[i].c === 8)[0], r1 = city[endOf(...first)] ? [] : route([endOf(...first)], q => city[q], 1500); if (!r1 || !r1.every(([i]) => E[i].c === 8)) continue; const r = [first, ...r1]; let L = 0, q = k; while (L < 150) { const o = into[q].find(([i]) => E[i].c === 0); if (!o) break; r.unshift(o); L += LEN[o[0]]; q = o[1] > 0 ? E[o[0]].a : E[o[0]].b; } all.push({ k, r }); } }
  const pick = [all[0]]; while (pick.length < Math.min(NRAMP, all.length)) { let b = null, bd = -1; for (const a of all) { const d = Math.min(...pick.map(p => Math.hypot(N[a.k][0] - N[p.k][0], N[a.k][1] - N[p.k][1]))); if (d > bd) { bd = d; b = a; } } pick.push(b); }            // spread over the whole city
  return pick.map(({ k, r }) => ({ n: (on ? 'on' : 'off') + '-ramp ' + LL(...N[k]), P: line(r), ramp: 1 })); }
if (WANT.includes('on')) runs.push(...ramps(true)); if (WANT.includes('off')) runs.push(...ramps(false));
// ---- a small server and one hidden browser, both closed at the end whatever happens
const TYPES = { '.html': 'text/html', '.json': 'application/json', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html'))); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  if (/index\.html$/.test(f) && !process.env.TRAFFIC) { s.end(fs.readFileSync(f, 'utf8').replace('NT = 84', 'NT = 0').replace('if (SAVE.noPolice ||', 'if (true ||')); return; }            /* an empty road by default: this tests the road, not the other drivers */
  fs.createReadStream(f).pipe(s); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const br = await chromium.launch({ executablePath: process.env.CHROME, headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const guard = setTimeout(() => { console.log('TIME UP: closing the browser'); br.close().finally(() => process.exit(2)); }, +(process.env.MAXMS || 170000));
try {
  const pg = await (await br.newContext({ viewport: { width: 1100, height: 640 } })).newPage(), errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); }); pg.on('pageerror', e => errs.push('pageerror ' + e.message.slice(0, 200)));
  await pg.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => window.__hold ? 0 : raf(f); });            // same traffic every time; the test runs the clock itself
  const load = async () => { const t0 = Date.now(); await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.__drive, null, { timeout: 60000 }); if (!load.n) console.log('loaded in ' + (Date.now() - t0) + ' ms'); load.n = 1; await pg.waitForTimeout(800);
  await pg.mouse.click(550, 320); await pg.waitForTimeout(500); await pg.evaluate(() => { window.__hold = true; window.__draw = window.__drive.gl.renderer.render; }); }; await load(); const tot = { km: 0, air: 0, crash: 0, car: 0, bump: 0, fall: 0, lost: 0 };
  for (const [ri, run] of runs.entries()) { if (ri && (!run.ramp || ri % 6 === 0)) await load();            /* a fresh cab */
    const r = await pg.evaluate(({ P, TOP, shots }) => new Promise(done => { const D = window.__drive, R = D.gl.renderer; R.render = () => {};
      const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1];
      const at = s => { s = Math.max(0, Math.min(L - 0.01, s)); let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; } const t = (s - S[lo]) / (S[hi] - S[lo] || 1), a = P[lo], b = P[hi], x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return { x, z, y: a[2] === null || b[2] === null ? null : a[2] + (b[2] - a[2]) * t, th: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
      const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), vmax = s => { let v = TOP; for (let d = 0; d < 110; d += 8) { const a = at(s + d - 9), b = at(s + d), c = at(s + d + 9), t = Math.abs(wrap(Math.atan2(c.x - b.x, c.z - b.z) - Math.atan2(b.x - a.x, b.z - a.z))) / 9; v = Math.min(v, Math.sqrt(6.5 / Math.max(t, 1e-4) + 2 * 7 * d)); } return Math.max(v, 6); };
      const o = { km: L / 1000, top: 0, air: 0, longest: 0, crash: 0, car: 0, bump: 0, fall: 0, lost: 0, spots: [] }, put = s => { const a = at(s); D.tp(a.x, a.z, a.th, a.y === null ? 9999 : a.y + 1); }, note = (w, q) => { if (o.spots.length < 40) o.spots.push([w, q.x, q.z]); };
      let s = 1, flying = 0, still = 0, down = 0, pv = null, n = 0; put(s); const marks = shots.map(f => f * L), saved = [];
      while (s < L - 8 && n < 40000) { const q = D.pv(), v = Math.hypot(q.vx, q.vz); let bs = s, bd = 1e9; for (let d = -4; d < 14; d += 0.5) { const a = at(s + d), e = Math.hypot(a.x - q.x, a.z - q.z); if (e < bd) { bd = e; bs = s + d; } } s = Math.max(s, bs);
        const a = at(s), g = at(s + 7 + v * 0.45), e = wrap(Math.atan2(g.x - q.x, g.z - q.z) - q.th), want = vmax(s); D.key('KeyA', e > 0.018); D.key('KeyD', e < -0.018); D.key('KeyW', v < want); D.key('KeyS', v > want + 2.5); D.step(2); n += 2;
        const p = D.pv(), st = D.state(), v2 = Math.hypot(p.vx, p.vz); o.top = Math.max(o.top, v2); if (st.mode !== 'play') { o.stopped = st.mode; break; }
        if (st.air > 0) { if (!flying) { o.air++; note('air', p); } flying = Math.max(flying, st.air); o.longest = Math.max(o.longest, st.air); } else flying = 0;
        if (v - v2 > 3) { if (D.cars().some(c => Math.hypot(c.x - p.x, c.z - p.z) < 9)) { o.car++; } else { o.crash++; note('crash', p); } }
        if (p.y - q.y > 0.35 + v * 0.0334 * 0.15) { o.bump++; note('bump ' + (p.y - q.y).toFixed(1), p); }            /* a step up in the road, or the ground coming through it */
        const ry = a.y === null ? D.h(a.x, a.z) : a.y; if (bd < 5 && p.y < ry - 2.5 && !flying) { if (!down) { o.fall++; note('fell ' + (ry - p.y).toFixed(1), p); } down = 1; } else down = 0;
        still = v2 < 1.5 ? still + 2 : 0; if (bd > 14 || still > 240) { o.lost++; note('lost', p); s += 40; still = 0; down = 0; put(s); }
        if (marks.length && s > marks[0]) { marks.shift(); saved.push([s, p.x, p.y, p.z, p.th]); } }
      for (const k of ['KeyA', 'KeyD', 'KeyW', 'KeyS']) D.key(k, false); o.sec = n / 60; o.saved = saved; if (n >= 40000) o.stopped = 'time'; R.render = window.__draw; done(o); }), { P: run.P, TOP, shots: OUT ? (run.ramp ? [0.5] : [0.12, 0.3, 0.5, 0.7, 0.88]) : [] });
    for (const k in tot) tot[k] += r[k];
    console.log(`${run.n.padEnd(52)} ${r.km.toFixed(1)} km  top ${(r.top * 2.237).toFixed(0)} mph  air ${r.air} (longest ${r.longest.toFixed(1)} s)  crashes ${r.crash}  steps ${r.bump}  fell ${r.fall}  reset ${r.lost}  hit cars ${r.car}${r.stopped ? '  STOPPED: ' + r.stopped : ''}`);
    if (process.env.SPOTS) for (const [w, x, z] of r.spots) console.log('      ' + w.padEnd(10) + LL(x, z));
    if (OUT) { fs.mkdirSync(OUT, { recursive: true }); for (const [i, [s, x, y, z, th]] of r.saved.entries()) { await pg.evaluate(([x, y, z, th]) => window.__drive.view(x - Math.sin(th) * 16, y + 7, z - Math.cos(th) * 16, x + Math.sin(th) * 30, y, z + Math.cos(th) * 30), [x, y, z, th]); await pg.screenshot({ path: path.join(OUT, `${run.n.replace(/[^a-z0-9.-]+/gi, '_').slice(0, 40)}-${i}.jpg`), type: 'jpeg', quality: 80 }); } }
  }
  console.log(`ALL: ${tot.km.toFixed(1)} km  air ${tot.air}  crashes ${tot.crash}  steps ${tot.bump}  fell ${tot.fall}  reset ${tot.lost}  hit cars ${tot.car}`); console.log('page errors: ' + (errs.length ? errs.slice(0, 8).join(' | ') : 'none'));
} catch (e) { console.log('ERROR ' + e.message.split('\n').slice(0, 4).join(' / ')); process.exitCode = 1; }
finally { clearTimeout(guard); await br.close(); srv.close(); }
