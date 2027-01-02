// plain node check of the date helpers inside game.src.html (no installs): node tools/test_helpers.mjs
import { readFileSync } from 'fs';
import assert from 'assert';
const src = readFileSync(new URL('./game.src.html', import.meta.url), 'utf8');
const grab = name => { const m = src.match(new RegExp('^const ' + name + ' = .*$', 'm')); assert(m, name + ' not found'); return m[0]; };
const grabBlock = name => { const m = src.match(new RegExp('^const ' + name + ' = [\\s\\S]*?;$', 'm')); assert(m, name + ' not found'); return m[0]; };
const grabIn = (name, re) => { const m = src.match(re); assert(m, name + ' not found'); return m[0]; };
const fareMultSrc = grabIn('fareMult', /const fareMult = r => [^;]*;/);
const make = new Function(fareMultSrc + '\n' + grab('rideStars') + '\n' + grab('fmtT') + '\n' + grab('RTIERS') + '\n' + grab('weekKeyOf') + '\n' + grab('clamp') + '\n' + grab('wishPct') + '\n' + grab('turnAng') + '\n' + grab('CAREER') + '\n' + grab('careerRank') + '\n' + grabBlock('FARE_EXTRAS') + '\n' + grab('fareExtras') + '\n' + grab('fareExtraMult') + '\nreturn { turnAng, orbitPos, wishPct, CAREER, careerRank, weekKeyOf, clamp, fareExtras, fareExtraMult, fareMult, rideStars, fmtT, RTIERS };');
const rollSrc = grabIn('rollJobKind', /\/\/ special rider types[\s\S]*?\nfunction rollJobKind[\s\S]*?\n}\n/);
const { rollJobKind, JOB_ROLLS } = new Function(rollSrc + '\nreturn { rollJobKind, JOB_ROLLS };')();
const { turnAng, orbitPos, wishPct, CAREER, careerRank, weekKeyOf, clamp, fareExtras, fareExtraMult, fareMult, rideStars, fmtT, RTIERS } = make();

// weeks run Monday to Sunday and are keyed by the Monday's yyyymmdd
assert.equal(weekKeyOf(new Date(2026, 11, 14)), 20261214, 'monday is its own week key');
assert.equal(weekKeyOf(new Date(2026, 11, 15)), 20261214, 'tuesday');
assert.equal(weekKeyOf(new Date(2026, 11, 20)), 20261214, 'sunday belongs to the week that began monday');
assert.equal(weekKeyOf(new Date(2026, 11, 21)), 20261221, 'next monday starts a new week');
assert.equal(weekKeyOf(new Date(2027, 0, 1)), 20261228, 'week crossing new year keeps the old monday');
assert.equal(weekKeyOf(new Date(2028, 2, 1)), 20280228, 'leap year week crossing february into march');
assert.equal(clamp(5, 0, 1), 1); assert.equal(clamp(-5, 0, 1), 0); assert.equal(clamp(0.4, 0, 1), 0.4);
// fare card bonus tags
assert.deepEqual(fareExtras({}), [], 'plain ride has no tags');
assert.deepEqual(fareExtras({ group: true, vip: true }), ['vip +60%', 'group +20%'], 'tags follow table order');
assert.deepEqual(fareExtras({ long: false, quiet: true }), ['quiet +15%'], 'falsy flags are skipped');
// pay multiplier comes from the same table: a lone flag matches its tag percent, flags multiply, no flags is 1
assert.equal(fareExtraMult({}), 1);
assert.equal(fareExtraMult({ work: true }), 1.14, 'work +14% is exactly 1.14');
assert.equal(fareExtraMult({ vip: true, group: true }), 1.6 * 1.2);
assert.equal(fareExtraMult({ errand: true }), 1.14, 'errand stop +14%'); assert.deepEqual(fareExtras({ errand: true }), ['errand +14%']);
assert(Math.abs(fareExtraMult({ long: true, hurry: true, bags: true }) - 1.3 * 1.35 * 1.18) < 1e-12);
// fare speed multiplier: slow rides floor at 0.5x, on-par pays 1x, faster than par cubes
assert.equal(fareMult(0.1), 0.5); assert.equal(fareMult(0.8), 0.8); assert.equal(fareMult(1), 1);
assert.equal(fareMult(2), 8); assert.equal(fareMult(500), 8, 'multiplier is capped'); assert(fareMult(1.5) > fareMult(1.2), 'faster never pays less');
// stars: calm and fast earns 5, rough and slow earns 1, always 1 to 5
assert.equal(rideStars(1, 1.5), 5); assert.equal(rideStars(0, 0.5), 1); assert.equal(rideStars(0.5, 1), 3);
for (let c = 0; c <= 1; c += 0.1) for (const m of [0.5, 1, 3, 50]) { const r = rideStars(c, m); assert(r >= 1 && r <= 5 && Number.isInteger(r)); }
// clock text
assert.equal(fmtT(0), '0:00'); assert.equal(fmtT(9), '0:09'); assert.equal(fmtT(75), '1:15'); assert.equal(fmtT(600.9), '10:00');
// rating tiers are sorted high to low so find() picks the best one the rating reaches
for (let i = 1; i < RTIERS.length; i++) assert(RTIERS[i - 1].min > RTIERS[i].min && RTIERS[i - 1].bonus > RTIERS[i].bonus);
assert.equal(RTIERS.find(t => 4.0 >= t.min).n, 'new driver'); assert.equal(RTIERS.find(t => 4.6 >= t.min).n, 'top rated'); assert.equal(RTIERS.find(t => 5 >= t.min).n, 'elite');
// badge list: every badge has a unique id, a name, a description and a check function (a repeated id would hide a badge)
const badgeSrc = grabIn('BADGES', /^const BADGES = \[[\s\S]*?^\];/m);
const BADGES = new Function('ST', badgeSrc.replace('const BADGES =', 'return '))(new Proxy({}, { get: () => 0 }));
assert(BADGES.length > 0);
assert.equal(new Set(BADGES.map(b => b.id)).size, BADGES.length, 'badge ids are unique');
for (const b of BADGES) assert(b.id && b.n && b.d && typeof b.f === 'function', 'badge ' + b.id + ' is complete');
console.log('helpers ok');

// day keys (yyyymmdd) used by the daily streak: run them against a fixed "today" by shadowing Date
const dayTools = today => new Function('Date', grab('dayKey') + '\n' + grab('dayKeyAgo') + '\nreturn { dayKey, dayKeyAgo };')(class extends Date { constructor(...a) { a.length ? super(...a) : super(...today); } });
{
  const mid = dayTools([2026, 11, 15, 12]);
  assert.equal(mid.dayKey(), 20261215, 'today as yyyymmdd (month is zero based in Date)');
  assert.equal(mid.dayKeyAgo(0), 20261215); assert.equal(mid.dayKeyAgo(1), 20261214, 'yesterday');
  assert.equal(dayTools([2027, 0, 1, 9]).dayKeyAgo(1), 20261231, 'streak survives new year');
  assert.equal(dayTools([2028, 2, 1, 9]).dayKeyAgo(1), 20280229, 'leap day is yesterday on march 1st 2028');
  assert.equal(dayTools([2027, 2, 1, 9]).dayKeyAgo(1), 20270228, 'no leap day in 2027');
  assert.equal(dayTools([2026, 11, 15, 0, 5]).dayKeyAgo(7), 20261208, 'a week ago');
}
console.log('day key checks ok');

// cab nickname cleaning, and the last week recap text and lookup (cab level and "today" are stubbed)
{
  const grabFn = name => grabIn(name, new RegExp('^function ' + name + '\\(\\) \\{[\\s\\S]*?^\\}', 'm'));
  const grabFn1 = name => grabIn(name, new RegExp('^function ' + name + '\\(r\\) \\{.*$', 'm'));
  const build = (today, SAVE, level) => new Function('Date', 'SAVE', 'cabLevel', grab('weekKeyOf') + '\n' + grab('goalAmt') + '\n' + grab('weekAmt') + '\n' + grabFn('lastWeekRecap') + '\n' + grabFn1('recapText') + '\nreturn { lastWeekRecap, recapText, weekAmt };')(class extends Date { constructor(...a) { a.length ? super(...a) : super(...today); } }, SAVE, () => level);
  const cleanNick = new Function('const ' + grabIn('cleanNick', /cleanNick = t => .*?;$/m) + '\nreturn cleanNick;')();
  assert.equal(cleanNick('  Big   Yellow  '), 'Big Yellow', 'spaces collapse and trim');
  assert.equal(cleanNick('<b>"Taxi"</b>&\'`'), 'bTaxi/b', 'html and quote characters are stripped');
  assert.equal(cleanNick('abcdefghijklmnopqrstuvwxyz'), 'abcdefghijklmnop', 'capped at 16 characters');
  assert.equal(cleanNick(null), ''); assert.equal(cleanNick(undefined), '');
  // level 1 goal is $150 a shift, so the weekly goal is $900; today is Tuesday 15 Dec 2026 (last Monday was 14 Dec)
  const t = build([2026, 11, 15, 12], { wk: { 20261207: 1000, 20261130: 800 }, wkn: { 20261207: 1 } }, 1);
  assert.equal(t.weekAmt(), 900);
  const r = t.lastWeekRecap();
  assert.deepEqual(r, { m: 1000, n: 1, prev: 800, won: true }, 'last week is the Monday seven days before this one');
  assert.equal(t.recapText(r), '$1000 from 1 fare · goal reached · +25% on the week before', 'singular fare, goal reached, percent change');
  assert.equal(t.recapText({ m: 450, n: 6, prev: 0, won: false }), '$450 from 6 fares · $450 short of the goal', 'no percent when the week before was empty');
  assert.equal(t.recapText({ m: 600, n: 0, prev: 800, won: false }), '$600 · $300 short of the goal · -25% on the week before', 'no fare count when unknown, negative change');
  assert.equal(build([2026, 11, 15, 12], { wk: {} }, 1).lastWeekRecap(), null, 'no recap when last week earned nothing');
  assert.equal(build([2027, 0, 5, 12], { wk: { 20261228: 700 } }, 1).lastWeekRecap().m, 700, 'last week found across new year');
}
console.log('nickname and recap checks ok');

// loading a damaged save: only real, unique cars are kept, an empty garage falls back to the city cab (index 1), money is a number
{
  const cleanSave = new Function(grab('cleanSave') + '\nreturn cleanSave;')();
  assert.deepEqual(cleanSave({ owned: [1, 3, 3, 9, -1, 2.5, 'x', 5], money: 80 }, 6).owned, [1, 3, 5], 'bad, repeated and out of range cars dropped');
  assert.deepEqual(cleanSave({ owned: [], money: 5 }, 6).owned, [1], 'empty garage gets the city cab back');
  assert.deepEqual(cleanSave({ owned: [42], money: 5 }, 6).owned, [1], 'only invalid cars gets the city cab back');
  assert.equal(cleanSave({ owned: [1], money: 'lots' }, 6).money, 1500, 'non-number money resets');
  assert.equal(cleanSave({ owned: [1], money: 5, wish: 3 }, 6).wish, 3, 'a car you can still buy stays the saving goal');
  assert.equal(cleanSave({ owned: [1, 3], money: 5, wish: 3 }, 6).wish, undefined, 'a goal you already own is dropped');
  assert.equal(cleanSave({ owned: [1], money: 5, wish: 99 }, 6).wish, undefined, 'a goal that does not exist is dropped');
  assert.equal(cleanSave({ owned: [1], money: -50 }, 6).money, 0, 'negative money floors at zero');
  assert.equal(cleanSave({ owned: [1], money: 321.5 }, 6).money, 321.5, 'good money is untouched');
}
console.log('save cleaning checks ok');

// career ranks: thresholds ascend from 0, each rank starts exactly at its fare count, the last rank has nothing next
for (let i = 1; i < CAREER.length; i++) assert(CAREER[i][0] > CAREER[i - 1][0]); assert.equal(CAREER[0][0], 0);
assert.deepEqual(careerRank(0), { i: 0, name: 'rookie', next: 'city driver', left: 10 });
assert.equal(careerRank(9).name, 'rookie'); assert.equal(careerRank(10).name, 'city driver'); assert.equal(careerRank(10).left, 20);
assert.equal(careerRank(299).name, 'veteran'); assert.deepEqual(careerRank(300), { i: 5, name: 'fog city legend', next: '', left: 0 }); assert.equal(careerRank(5000).i, 5);
console.log('career rank checks ok');

// wrapText packs items (split on 3+ spaces) into lines no wider than maxW, joined with dots; measured here at 10px per character
{
  const wrapSrc = grabIn('wrapText', /^function wrapText\(.*$/m).replace(/\s*\/\/ pack items.*$/, '');
  const wrapText = new Function('g', 'FONT', wrapSrc + '\nreturn wrapText;')({ font: '', measureText: t => ({ width: t.length * 10 }) }, 'x');
  const D = '   \u00b7   ';
  assert.deepEqual(wrapText('a     b     c', 1000, 13), ['a' + D + 'b' + D + 'c'], 'everything fits on one line');
  assert.deepEqual(wrapText('aaaa     bbbb     cccc', 150, 13), ['aaaa' + D + 'bbbb', 'cccc'], 'a full line breaks before the item that overflows');
  assert.deepEqual(wrapText('aaaa     bbbb', 10, 13), ['aaaa', 'bbbb'], 'one item per line when none fit together');
  assert.deepEqual(wrapText('one two three', 10, 13), ['one two three'], 'single spaces stay inside an item');
  assert.deepEqual(wrapText('', 100, 13), [], 'empty text gives no lines');
}
console.log('wrapText checks ok');
// car saving goal progress: 0 with nothing saved, capped at 1 once affordable, never negative (debt), free cars count as done
assert.equal(wishPct(0, 600), 0); assert.equal(wishPct(300, 600), 0.5); assert.equal(wishPct(600, 600), 1); assert.equal(wishPct(5000, 600), 1);
assert.equal(wishPct(-50, 600), 0); assert.equal(wishPct(10, 0), 1);
// nervous rider tip: x1.4 with no scares, 0.9 after one close call, 0.5 after more; the fare tag and pay bonus come from FARE_EXTRAS
const nervousTip = new Function(grab('nervousTip') + '\nreturn nervousTip;')();
assert.equal(nervousTip(0), 1.4); assert.equal(nervousTip(undefined), 1.4); assert.equal(nervousTip(1), 0.9); assert.equal(nervousTip(2), 0.5); assert.equal(nervousTip(9), 0.5);
const talkTip = new Function(grab('talkTip') + '\nreturn talkTip;')();
assert.equal(talkTip(3, 3), 1.5); assert.equal(talkTip(2, 3), 1.2); assert.equal(talkTip(1, 3), 0.9); assert.equal(talkTip(0, 3), 0.6); assert.equal(talkTip(0, 0), 1, 'no questions asked, no change');
assert.deepEqual(fareExtras({ nervous: true }), ['nervous +12%']); assert(Math.abs(fareExtraMult({ nervous: true }) - 1.12) < 1e-9);
console.log('nervous rider checks ok');

// thrill rider: +12% pay from FARE_EXTRAS, tip x1.5 after a drift on the ride, x0.9 without one
assert.deepEqual(fareExtras({ thrill: true }), ['thrill +12%']); assert(Math.abs(fareExtraMult({ thrill: true }) - 1.12) < 1e-9);
console.log('thrill rider fare tag checks ok');
assert.deepEqual(fareExtras({ talkative: true }), ['talkative +10%']); assert(Math.abs(fareExtraMult({ talkative: true }) - 1.1) < 1e-9);
console.log('talkative rider fare tag checks ok');
// job tip multiplier (pulled out of the drop-off code): plain rides keep 1, each rider type tips by its own rule
const jobTipMult = new Function(grab('jobTipMult') + '\nreturn jobTipMult;')();
assert.equal(jobTipMult({}, 0.5, false, false, 1), 1, 'plain ride');
assert.equal(jobTipMult({ gentle: true }, 0.9, 0, 0, 1), 2); assert.equal(jobTipMult({ gentle: true }, 0.8, 0, 0, 1), 0, 'gentle needs calm above 0.8');
assert.equal(jobTipMult({ vip: true }, 0.71, 0, 0, 1), 1.5); assert.equal(jobTipMult({ vip: true }, 0.7, 0, 0, 1), 0);
assert.equal(jobTipMult({ quiet: true }, 1, 0, 0, 1), 1.5); assert.equal(jobTipMult({ quiet: true, honked: true }, 1, 0, 0, 1), 0);
assert.equal(jobTipMult({ music: true }, 1, true, false, 1), 1.3); assert.equal(jobTipMult({ music: true }, 1, false, false, 1), 0.8);
assert.equal(jobTipMult({ work: true }, 1, false, true, 1), 1.3); assert.equal(jobTipMult({ work: true }, 1, false, false, 1), 0.7);
assert.equal(jobTipMult({ sleepy: true }, 1, 0, 0, 1), 1.5); assert.equal(jobTipMult({ sleepy: true, woke: true }, 1, 0, 0, 1), 0.7);
assert.equal(jobTipMult({ carsick: true, sway: 0.2 }, 1, 0, 0, 1), 1.4); assert.equal(jobTipMult({ carsick: true, sway: 1 }, 1, 0, 0, 1), 0.9); assert.equal(jobTipMult({ carsick: true, sway: 3 }, 1, 0, 0, 1), 0.5);
assert.equal(jobTipMult({ thrill: true, slid: 1 }, 1, 0, 0, 1), 1.5); assert.equal(jobTipMult({ thrill: true, slid: 0 }, 1, 0, 0, 1), 0.9);
assert.equal(jobTipMult({ nervous: true }, 1, 0, 0, 0.9), 0.9); assert.equal(jobTipMult({}, 1, 0, 0, 0.9), 1, 'nervy value ignored for other riders');
assert(Math.abs(jobTipMult({ vip: true, bags: true, pet: true }, 0.9, 0, 0, 1) - 1.5 * 1.4 * 1.3) < 1e-9, 'flags multiply');
console.log('job tip multiplier checks ok');

// fare type roll: one gate for special rides, then one weighted pick among the types that apply
const seq = vals => { let i = 0; return () => vals[i++ % vals.length]; };
// the random number that makes the weighted pick land on type k (after the gate): cumulative weights, midpoint of k's slice
const pickFor = (k, rate = 5, noLimit = false) => { const ok = JOB_ROLLS.filter(r => !r.ok || r.ok(rate, noLimit)), tot = ok.reduce((a, r) => a + r.p, 0); let c = 0; for (const r of ok) { if (r.k === k) return (c + r.p / 2) / tot; c += r.p; } throw new Error('type not eligible ' + k); };
{
  const j = { par: 100 }; assert.equal(rollJobKind(j, seq([0.99]), 5, 4), '', 'missing the gate is a plain ride'); assert.equal(j.par, 100);
  const h = { par: 100 }; assert.equal(rollJobKind(h, seq([0.01, pickFor('hurry')]), 5, 4), 'hurry'); assert(h.hurry && !h.gentle); assert(Math.abs(h.par - 72) < 1e-9);
  const g = { par: 100 }; assert.equal(rollJobKind(g, seq([0.01, pickFor('gentle')]), 5, 4), 'gentle'); assert(g.gentle && !g.hurry);
  assert.equal(rollJobKind({ par: 1 }, seq([0.01, pickFor('group', 4.5)]), 4.5, 4), 'group');
  assert.equal(rollJobKind({ par: 1 }, seq([0.01, pickFor('vip', 4.8)]), 4.8, 4), 'vip', 'vip is eligible at 4.6 stars and up');
  assert.throws(() => pickFor('vip', 4.5), /not eligible/, 'vip is not in the pool below 4.6 stars');
  const m = { par: 1 }; assert.equal(rollJobKind(m, seq([0.01, pickFor('music', 3), 0.99]), 3, 4), 'music'); assert.equal(m.music, 1 + Math.floor(0.99 * 3), 'music picks a station but never the off slot'); assert.equal(m.tune, 0);
  const t = { par: 1 }; assert.equal(rollJobKind(t, seq([0.01, pickFor('thrill', 3)]), 3, 4), 'thrill'); assert.equal(t.slid, 0);
  const odds = JOB_ROLLS.map(r => r.p); assert(odds.every(p => p > 0 && p < 0.2), 'each type stays rare');
  assert.equal(rollJobKind({ par: 1 }, seq([0.01, 0.9999]), 5, 4, true) !== '', true, 'the last eligible type is reachable');
  assert.equal(rollJobKind({ par: 1 }, seq([0.01, pickFor('stickler')]), 3, 4, false), 'stickler'); assert.throws(() => pickFor('stickler', 3, true), /not eligible/, 'no stickler when the speed limit warning is off');
  // over many seeded rolls about half the rides are plain and every type shows up
  let s1 = 12345; const rn = () => (s1 = (s1 * 1664525 + 1013904223) % 4294967296) / 4294967296; const seen = {}; let plain = 0, n = 20000; for (let i = 0; i < n; i++) { const kk = rollJobKind({ par: 1 }, rn, 5, 4, false); if (!kk) plain++; else seen[kk] = (seen[kk] || 0) + 1; }
  assert(plain / n > 0.45 && plain / n < 0.55, 'about half of rides are plain, got ' + plain / n); assert.equal(Object.keys(seen).length, JOB_ROLLS.length, 'every type can roll');
}
{
  const k = { par: 100 }; assert.equal(rollJobKind(k, seq([0.01, pickFor('talkative', 3)]), 3, 4), 'talkative'); assert.equal(k.nAsk, 0); assert.equal(k.nAns, 0); assert(Math.abs(k.par - 106) < 1e-9);
}
console.log('job roll ok');

// personal bests: higher wins by default, lower wins for times, zero never counts, ties do not repeat the toast
{ const pbNote = new Function(grab('pbNote') + '\nreturn pbNote;')(), pb = {};
  assert.equal(pbNote(pb, 'tip', 0), false); assert.deepEqual(pb, {}, 'zero is not a record');
  assert.equal(pbNote(pb, 'tip', 5), true); assert.equal(pbNote(pb, 'tip', 5), false, 'a tie is not new'); assert.equal(pbNote(pb, 'tip', 4), false); assert.equal(pbNote(pb, 'tip', 9), true); assert.equal(pb.tip, 9);
  assert.equal(pbNote(pb, 'courier', 90, true), true); assert.equal(pbNote(pb, 'courier', 120, true), false, 'slower is not a record'); assert.equal(pbNote(pb, 'courier', 75, true), true); assert.equal(pb.courier, 75);
  assert.equal(pbNote(pb, 'x', NaN), false); }
{ const nextPhotoSpot = new Function(grab('nextPhotoSpot') + '\nreturn nextPhotoSpot;')(), pl = [{ name: 'a', x: 0, z: 100 }, { name: 'b', x: 0, z: 400 }, { name: 'c', x: 900, z: 0 }];
  assert.equal(nextPhotoSpot(pl, {}, 0, 0).place.name, 'a'); assert.equal(nextPhotoSpot(pl, { a: 1 }, 0, 0).place.name, 'b'); assert.equal(nextPhotoSpot(pl, { a: 1 }, 0, 0).d, 400);
  assert.equal(nextPhotoSpot(pl, undefined, 880, 0).place.name, 'c', 'missing photo list means none taken'); assert.equal(nextPhotoSpot(pl, { a: 1, b: 1, c: 1 }, 0, 0), null); assert.equal(nextPhotoSpot([], {}, 0, 0), null); }
console.log('personal best checks ok');

// pause screen personal bests line
{
  const { pbLine } = new Function(grab('fmtT') + '\n' + grab('pbLine') + '\nreturn { pbLine };')();
  assert.equal(pbLine({}), '', 'no records, no line');
  assert.equal(pbLine({ tip: 7 }), 'bests: tip $7');
  assert.equal(pbLine({ shift: 120, tip: 7, drift: 3.45, courier: 75 }), 'bests: shift $120 \u00b7 tip $7 \u00b7 drift 3.5 s \u00b7 courier ' + fmtT(75));
  assert.equal(pbLine({ shift: NaN, tip: -2, drift: 'x' }), '', 'junk values are ignored');
}

// free roam photo spot list: unphotographed landmarks, nearest first
{
  const photoSpotList = new Function(grab('photoSpotList') + '\nreturn photoSpotList;')(), pl = [{ name: 'a', x: 0, z: 400 }, { name: 'b', x: 0, z: 100 }, { name: 'c', x: 900, z: 0 }];
  assert.deepEqual(photoSpotList(pl, {}, 0, 0).map(e => e.place.name), ['b', 'a', 'c'], 'nearest first');
  assert.deepEqual(photoSpotList(pl, { b: 1 }, 0, 0).map(e => e.place.name), ['a', 'c'], 'photographed ones drop out');
  assert.equal(photoSpotList(pl, undefined, 0, 0).length, 3, 'missing photo list means none taken');
  assert.equal(photoSpotList(pl, { a: 1, b: 1, c: 1 }, 0, 0).length, 0);
  assert.equal(photoSpotList(pl, {}, 0, 0)[0].d, 100);
  console.log('photo spot list checks ok');
}

{
  const m = /const LICENCES[\s\S]*?\nconst licenceFor = [^\n]*\n/.exec(readFileSync(new URL('./game.src.html', import.meta.url), 'utf8'));
  const { licenceFor } = new Function(m[0] + '\nreturn { licenceFor };')();
  assert.deepEqual(licenceFor(0), { i: 0, name: 'day shift', note: 'daytime fares in the city', next: 'night shift', left: 40 });
  assert.equal(licenceFor(39).name, 'day shift'); assert.equal(licenceFor(40).name, 'night shift'); assert.equal(licenceFor(40).left, 80);
  assert.equal(licenceFor(9999).next, ''); assert.equal(licenceFor(9999).left, 0);
  console.log('licence checks ok');
}

{ // night shift licence adds to night fares only
  const src = readFileSync(new URL('./game.src.html', import.meta.url), 'utf8');
  const a = /const LICENCES[\s\S]*?\nconst licenceFor = [^\n]*\n/.exec(src)[0];
  const b = /const TODB = [^\n]*\n/.exec(src)[0].replace(/\/\/.*/, '');
  const c = /const NIGHT_LICENCE_PAY[^\n]*\nconst todBonusFor = [^\n]*\n/.exec(src)[0];
  const { todBonusFor } = new Function(a + b + c + '\nreturn { todBonusFor };')();
  assert.equal(todBonusFor(2, 0), 0.1); assert.ok(Math.abs(todBonusFor(2, 40) - 0.15) < 1e-9);
  assert.equal(todBonusFor(1, 999), 0.2); assert.equal(todBonusFor(0, 999), 0);
}

// showroom turntable: the angle always wraps into 0..2pi, even for negative drags, and the orbit keeps the camera one radius from the cab
assert.equal(turnAng(0, 0), 0);
assert(Math.abs(turnAng(10, 0) - 3.5) < 1e-9, 'spins 0.35 rad per second');
for (const [t, d] of [[0, -1], [3, -50], [1e4, 7], [2, 123.4]]) { const a = turnAng(t, d); assert(a >= 0 && a < 6.2832, 'wrapped ' + t + ',' + d); }
{ const [x, z] = orbitPos(100, -40, 1.3, 7); assert(Math.abs(Math.hypot(x - 100, z + 40) - 7) < 1e-9, 'radius kept'); const [x0, z0] = orbitPos(0, 0, 0, 5); assert(Math.abs(x0) < 1e-12 && z0 === 5, 'angle 0 is straight ahead on z'); }
// dealer cars locked by licence tier: $1000+ wants the night shift licence, $2000+ the airport permit
{ const { carLicenceNeed, carLockNote } = new Function(grab('LICENCES') + '\n' + grab('licenceFor') + '\n' + grab('carLicenceNeed') + '\n' + grab('carLockNote') + '\nreturn { carLicenceNeed, carLockNote };')();
  assert.equal(carLicenceNeed(0), 0); assert.equal(carLicenceNeed(800), 0); assert.equal(carLicenceNeed(1200), 1); assert.equal(carLicenceNeed(2500), 2);
  assert.equal(carLockNote(600, 0), '', 'cheap cars are open to a new driver');
  assert.equal(carLockNote(1200, 39), 'night shift licence needed (1 more fare)', 'one fare short of the night licence');
  assert.equal(carLockNote(1200, 40), '', 'night licence unlocks the muscle sedan');
  assert.equal(carLockNote(2500, 119).startsWith('airport permit licence needed'), true);
  assert.equal(carLockNote(2500, 120), '', 'airport permit unlocks the coupe'); }

{ // long haul fares need the night shift licence
  const src = readFileSync(new URL('./game.src.html', import.meta.url), 'utf8');
  const g = n => new RegExp('const ' + n + ' =[^\\n]*\\n').exec(src)[0];
  const { longHaulChance } = new Function(/const LICENCES[\s\S]*?\nconst licenceFor = [^\n]*\n/.exec(src)[0] + g('longHaulChance') + '\nreturn { longHaulChance };')();
  assert.equal(longHaulChance(0), 0); assert.equal(longHaulChance(39), 0); assert.equal(longHaulChance(40), 0.22);
  console.log('long haul licence checks ok');
}

{ // airport permit adds very long runs among the long hauls
  const src = readFileSync(new URL('./game.src.html', import.meta.url), 'utf8');
  const g = n => new RegExp('const ' + n + ' =[^\\n]*\\n').exec(src)[0];
  const { farMinFor } = new Function(/const LICENCES[\s\S]*?\nconst licenceFor = [^\n]*\n/.exec(src)[0] + g('farMinFor') + '\nreturn { farMinFor };')();
  assert.equal(farMinFor(119, 0.1), 2600, 'no airport runs before the permit');
  assert.equal(farMinFor(120, 0.1), 6500, 'permit: some long hauls are airport runs');
  assert.equal(farMinFor(120, 0.5), 2600, 'permit: most long hauls stay normal');
  console.log('airport run checks ok');
}

// licence exam drives
{
  const g = n => new RegExp('const ' + n + ' = [^\\n]*\\n').exec(src)[0];
  const exSrc = /const EXAMS = \{[\s\S]*?\n\};\n/.exec(src)[0];
  const { EXAMS, examAvail, examVerdict } = new Function(/const LICENCES[\s\S]*?\nconst licenceFor = [^\n]*\n/.exec(src)[0] + exSrc + g('examAvail') + g('examVerdict') + '\nreturn { EXAMS, examAvail, examVerdict };')();
  assert.equal(examAvail(1, 39, {}), false, 'night shift exam needs the licence first');
  assert.equal(examAvail(1, 40, {}), true, 'night shift exam opens at 40 fares');
  assert.equal(examAvail(1, 40, { 1: 1 }), false, 'a passed exam is not offered again');
  assert.equal(examAvail(2, 119, {}), false); assert.equal(examAvail(2, 120, {}), true); assert.equal(examAvail(0, 500, {}), false, 'day shift has no exam');
  const e = EXAMS[1];
  assert.equal(examVerdict(e, 100, 0, 0), null, 'clean and in time');
  assert.equal(examVerdict(e, e.limit + 1, 0, 0), 'time'); assert.equal(examVerdict(e, 10, e.maxHull + 1, 0), 'crash'); assert.equal(examVerdict(e, 10, e.maxHull, 0), null, 'damage at the limit still passes');
  assert.equal(examVerdict(e, 999, 99, 2), 'police', 'police come first');
  console.log('licence exam checks ok');
}

// story missions: which story is offered next
const storySrc = grabIn('STORIES', /const STORIES = \[[\s\S]*?\n\];\n(?:\/\/ seconds left[^\n]*\nconst storyLeft = [^\n]*\n)?\/\/ the next story[^\n]*\nconst storyPick = [^\n]*\n/);
const storyNextSrc = grabIn('storyNext', /const storyNext = [^\n]*\n/);
const { STORIES, storyPick, storyNext, storyLeft } = new Function(storySrc + storyNextSrc + '\nreturn { STORIES, storyPick, storyNext, storyLeft };')();
assert.equal(storyPick([], 3, false), null, 'too few fares: no story yet');
assert.equal(storyPick([], 8, false).id, 'bag', 'first story unlocks at 8 fares');
assert.equal(storyPick(['bag'], 20, false), null, 'night story waits for dark');
assert.equal(storyPick(['bag'], 20, true).id, 'night3', 'night story offered after dark');
assert.equal(storyPick(['bag', 'night3'], 30, false).id, 'festival');
assert.equal(storyPick(['bag', 'night3', 'festival'], 30, false), null, 'new stories wait for their fare count');
assert.equal(storyPick(['bag', 'night3', 'festival'], 35, false).id, 'film', 'film crew unlocks at 35 fares');
assert.equal(storyPick(['bag', 'night3', 'festival', 'film'], 45, false).id, 'market', 'market morning unlocks at 45 fares');
assert.equal(storyPick(['bag', 'night3', 'festival', 'film', 'market'], 54, true), null, 'harbour pilot waits for 55 fares');
assert.equal(storyPick(['bag', 'night3', 'festival', 'film', 'market'], 55, false).id, 'harbour', 'harbour pilot unlocks at 55 fares');
assert.equal(storyPick(['bag', 'night3', 'festival', 'film', 'market', 'harbour'], 65, false).id, 'sunrise', 'sunrise unlocks at 65 fares');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'bridge' && s.id !== 'ballgame').map(s => s.id), 100, true).id, 'bridge', 'bridge day unlocks at 100 fares');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'ballgame').map(s => s.id), 114, true), null, 'ballgame day waits for 115 fares');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'ballgame').map(s => s.id), 115, false).id, 'ballgame', 'ballgame day is the last story, at 115 fares');
assert.equal(storyPick(STORIES.map(s => s.id), 130, true), null, 'all finished');
assert.equal(storyNext([], 5), 'the lost courier bag in 3 more fares');
assert.equal(storyNext(['bag'], 14), 'a night of three fares in 1 more fare');
assert.equal(storyNext(['bag'], 20), 'a night of three fares (offered after dark)');
assert.equal(storyNext(STORIES.map(s => s.id), 99), null, 'nothing left to announce');
assert.equal(storyLeft(STORIES.find(s => s.id === 'ferry'), 100), 320, 'timed story counts down from its limit');
assert.equal(storyLeft(STORIES.find(s => s.id === 'ferry'), 9999), 0, 'clock stops at zero');
assert.equal(storyLeft(STORIES[0], 50), null, 'untimed stories have no clock');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'ferry').map(s => s.id), 135, false).id, 'ferry', 'last ferry unlocks at 135 fares');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'newyear').map(s => s.id), 155, false), null, 'countdown night is offered only after dark');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'newyear').map(s => s.id), 154, true), null, 'countdown night waits for 155 fares');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'newyear').map(s => s.id), 155, true).id, 'newyear', 'countdown night unlocks at 155 fares after dark');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'kites').map(s => s.id), 175, false).id, 'kites', 'kite day unlocks at 175 fares, any hour');
assert.equal(storyPick(STORIES.filter(s => s.id !== 'kites').map(s => s.id), 174, true), null, 'kite day waits for 175 fares');
const placeBlock = src.match(/^const PLACES = \[[\s\S]*?\n\];/m)[0];
const PLACE_NAMES = [...placeBlock.matchAll(/\[(?:'([^']+)'|"([^"]+)"), *-?\d/g)].map(m => m[1] || m[2]);
assert(PLACE_NAMES.length > 30, 'parsed the landmark list');
assert(STORIES.every(s => s.steps.every(st => PLACE_NAMES.includes(st.at))), 'every story stop is a real landmark');
assert(STORIES.every(s => s.steps.length >= 3 && s.pay > 0 && s.intro), 'every story has steps, pay and intro');
assert.equal(new Set(STORIES.map(s => s.id)).size, STORIES.length, 'story ids are unique');
{ // every story stop is a real landmark
  const block = src.match(/const PLACES = \[([\s\S]*?)\]\.map\(/)[1], names = [...block.matchAll(/\[(?:'([^']+)'|"([^"]+)"), 37\./g)].map(m => m[1] || m[2]);
  assert(names.length > 30, 'found the landmark names');
  for (const s of STORIES) for (const st of s.steps) assert(names.includes(st.at), 'unknown landmark in story ' + s.id + ': ' + st.at);
  console.log('story checks ok');
}

{ // licence earned toast helper: only a tier increase over a known saved tier counts
  const src = readFileSync(new URL('./game.src.html', import.meta.url), 'utf8');
  const m = /const LICENCES[\s\S]*?\nconst licenceFor = [^\n]*\n/.exec(src)[0], g = /const licenceGained = [^\n]*\n/.exec(src)[0];
  const { licenceGained } = new Function(m + g + '\nreturn { licenceGained };')();
  assert.equal(licenceGained(-1, 500), null); assert.equal(licenceGained(0, 39), null);
  assert.equal(licenceGained(0, 40).name, 'night shift'); assert.equal(licenceGained(1, 120).name, 'airport permit'); assert.equal(licenceGained(2, 999), null);
  console.log('licence gained checks ok');
}

// festival closure: only cars driving toward the ring brake, and they stop at its edge
{ const { closureRoom } = new Function(grab('closureRoom') + '\nreturn { closureRoom };')();
  const cl = { x: 0, z: 0, r: 22 };
  assert.equal(closureRoom(null, 0, 50, 0, -1, 2), Infinity, 'no closure, no limit');
  assert.equal(closureRoom(cl, 0, 100, 0, -1, 2), Infinity, 'far away');
  assert.equal(closureRoom(cl, 0, 40, 0, 1, 2), Infinity, 'driving away');
  assert.equal(closureRoom(cl, 0, 40, 0, -1, 2), 16, 'approaching: room to the edge minus half a car');
  assert.equal(closureRoom(cl, 0, 23, 0, -1, 2), 0, 'at the edge: stop');
  assert.equal(closureRoom(cl, 0, 10, 0, -1, 2), Infinity, 'already inside: let it leave'); }

// savings account: interest is 2% rounded down, capped at $40, and never paid on nothing
{
  const { savInterest, savMove } = new Function(grab('savInterest') + '\n' + grab('savMove') + '\nreturn { savInterest, savMove };')();
  assert.equal(savInterest(0), 0); assert.equal(savInterest(49), 0, '2% of 49 rounds down to nothing'); assert.equal(savInterest(50), 1);
  assert.equal(savInterest(1000), 20); assert.equal(savInterest(100000), 40, 'interest is capped'); assert.equal(savInterest(-30), 0);
  assert.deepEqual(savMove('dep', 250, 10), { cash: 150, sav: 110, amt: 100 }, 'a deposit moves $100');
  { const r = savMove('dep', 42.6, 0); assert.equal(r.amt, 42, 'small cash moves whole dollars'); assert.equal(r.sav, 42); assert(Math.abs(r.cash - 0.6) < 1e-9); }
  assert.deepEqual(savMove('dep', -50, 5), { cash: -50, sav: 5, amt: 0 }, 'no deposit while in debt');
  assert.deepEqual(savMove('wd', 20, 75), { cash: 95, sav: 0, amt: 75 }, 'withdraw takes everything');
}

// cab loan: $100 borrowed means $110 owed, owed is capped at $330, repayments never exceed cash, cap or debt
{
  const { loanBorrow, loanPay } = new Function(grab('loanBorrow') + '\n' + grab('loanPay') + '\nreturn { loanBorrow, loanPay };')();
  assert.deepEqual(loanBorrow(0), { amt: 100, owed: 110 }); assert.deepEqual(loanBorrow(220), { amt: 100, owed: 330 });
  assert.deepEqual(loanBorrow(221), { amt: 0, owed: 221 }, 'over the limit: no loan'); assert.deepEqual(loanBorrow(330), { amt: 0, owed: 330 });
  assert.deepEqual(loanPay(500, 110, 100), { amt: 100, cash: 400, owed: 10 }, 'repay is capped at $100');
  assert.deepEqual(loanPay(30.5, 110, 100), { amt: 30, cash: 0.5, owed: 80 }, 'repay is limited by cash');
  assert.deepEqual(loanPay(500, 40, 100), { amt: 40, cash: 460, owed: 0 }, 'never repay more than owed');
  assert.deepEqual(loanPay(-20, 50, 100), { amt: 0, cash: -20, owed: 50 }, 'no repayment while in debt');
}

// pay by time of day: averages per slot, the best slot needs 3 fares
{
  const { todAvg, todBest } = new Function(grab('todAvg') + '\n' + grab('todBest') + '\nreturn { todAvg, todBest };')();
  assert.deepEqual(todAvg([30, 0, 90], [3, 0, 4]), [10, 0, 22.5], 'empty slot averages 0, no divide by zero');
  assert.equal(todBest([100, 50, 0], [2, 2, 0]), null, 'fewer than 3 fares in every slot: no best');
  assert.deepEqual(todBest([30, 90, 60], [3, 3, 3]), { i: 1, avg: 30 });
  assert.deepEqual(todBest([30, 200, 60], [3, 2, 3]), { i: 2, avg: 20 }, 'a slot with 2 fares is ignored');
  assert.deepEqual(todAvg([], undefined), [0, 0, 0]);
}

// fuel economy helper: needs 5 L and 5 km before it reports anything
{
  const fe = new Function(grab('fuelEcon') + '\nreturn fuelEcon;')();
  assert.equal(fe(4, 20000, 10), null, 'under 5 L is not enough data');
  assert.equal(fe(10, 4000, 20), null, 'under 5 km is not enough data');
  const r = fe(10, 100000, 25);
  assert(Math.abs(r.l100 - 10) < 1e-9, '10 L over 100 km is 10 L per 100 km');
  assert(Math.abs(r.d100 - 25) < 1e-9, '$25 over 100 km is $25 per 100 km');
  assert.equal(fe(10, 100000).d100, 0, 'missing spend counts as zero');
}

// weekday earnings helper: 2026-12-14 and 2026-12-21 are mondays, 2026-12-15 is a tuesday
{
  const wb = new Function(grab('weekdayBest') + '\nreturn weekdayBest;')();
  assert.equal(wb({}).best, null, 'no days, no best');
  assert.equal(wb({ 20261214: { m: 50, n: 2 }, 20261215: { m: 90, n: 3 } }).best, null, 'one day per weekday is not enough');
  const r = wb({ 20261214: { m: 40, n: 2 }, 20261221: { m: 60, n: 3 }, 20261215: { m: 30, n: 1 }, 20261222: { m: 20, n: 1 }, 20261216: { m: 0, n: 0 } });
  assert.equal(r.best, 1, 'monday averages 50, tuesday 25');
  assert.equal(r.avg[1], 50); assert.equal(r.n[1], 2); assert.equal(r.n[3], 0, 'zero-money days are skipped');
  assert.equal(wb(null).best, null, 'missing save data is safe');
}

// best drop-off spot helper: needs 3 drops at a place, picks the highest average pay
{
  const bd = new Function(grab('bestDrop') + '\nreturn bestDrop;')();
  assert.equal(bd({}), null, 'no drops, no best');
  assert.equal(bd({ a: { n: 2, m: 100 } }), null, 'two drops is not enough');
  const r = bd({ a: { n: 3, m: 30 }, b: { n: 4, m: 60 }, c: { n: 2, m: 500 }, d: { n: 3, m: 0 } });
  assert.equal(r.name, 'b'); assert.equal(r.avg, 15); assert.equal(r.n, 4);
  assert.equal(bd(null), null, 'missing save data is safe');
}

// radio stations: run each step function for 8 bars against fake note/drum recorders (no audio needed)
{
  const getFn = name => { const m = src.match(new RegExp('^function ' + name + '\\(n, t, bus\\) \\{[\\s\\S]*?\\n\\}$', 'm')); assert(m, name + ' not found'); return m[0]; };
  const consts = ['LOFI', 'POP', 'JAZZ', 'DRIVE', 'HUM_CH'].map(grabBlock2).join('\n');
  function grabBlock2(name) { const m = src.match(new RegExp('^const ' + name + ' = [\\s\\S]*?;$', 'm')); assert(m, name + ' not found'); return m[0]; }
  const lets = 'let jzLast = 72, drLast = 0, humLast = 0;';
  const stepNames = ['lofiStep', 'popStep', 'jazzStep', 'driveStep', 'ambientStep'];
  const code = lets + '\n' + consts + '\n' + stepNames.map(getFn).join('\n') + '\nreturn { ' + stepNames.join(', ') + ' };';
  const run = fn => {
    const notes = [], drums = []; const radNote = (type, m, t, dur, v) => notes.push({ type, m, t, dur, v }), radDrum = (kind, t, v) => drums.push({ kind, t, v });
    const steps = new Function('radNote', 'radDrum', 'mtof', code)(radNote, radDrum, m => m);
    for (let n = 0; n < 128; n++) steps[fn](n, n * 0.25, null);
    return { notes, drums };
  };
  for (const fn of ['lofiStep', 'popStep', 'jazzStep', 'driveStep', 'ambientStep']) {
    const { notes, drums } = run(fn);
    assert(notes.length > 20, fn + ' plays notes');
    assert(notes.every(x => x.m > 12 && x.m < 110 && x.v > 0 && x.v < 0.5 && x.dur > 0), fn + ' notes stay in range with a sane volume and length');
  }
  assert.equal(run('ambientStep').drums.length, 0, 'harbor hum is drumless');
  assert(run('popStep').drums.length > 50, 'synth pop has drums');
}
console.log('radio step checks ok');

// oil service: full pull while the oil is healthy, up to 12% less once it runs thin
{ const oilPower = new Function(grab('clamp') + '\n' + grab('oilPower') + '\nreturn oilPower;')();
  assert.equal(oilPower(100), 1); assert.equal(oilPower(31), 1); assert.equal(oilPower(30), 1);
  assert(Math.abs(oilPower(15) - 0.94) < 1e-12, 'half way through the thin band loses 6%');
  assert(Math.abs(oilPower(0) - 0.88) < 1e-12, 'empty sump loses 12%'); assert(Math.abs(oilPower(-5) - 0.88) < 1e-12, 'negative oil clamps'); }
// night market: the landmark for a date is stable, in range, and only opens at night (time index 2)
{
  const { marketIdx, marketOpen } = (() => { const m = src.match(/^function mulberry\(a\) \{.*$/m); assert(m, 'mulberry not found'); return new Function(m[0] + '\n' + grab('marketIdx') + '\n' + grab('marketOpen') + '\nreturn { marketIdx, marketOpen };')(); })();
  assert.equal(marketIdx(20261219, 40), marketIdx(20261219, 40), 'same date, same landmark');
  const seen = new Set(); for (let d = 1; d <= 28; d++) { const i = marketIdx(20261200 + d, 40); assert(i >= 0 && i < 40, 'index in range'); seen.add(i); }
  assert(seen.size > 8, 'landmark changes from day to day');
  assert(marketOpen(2) && !marketOpen(0) && !marketOpen(1) && !marketOpen(3), 'open only at night');
  assert(fareExtraMult({ market: true }) === 1.15, 'market fares pay +15%');
  assert.deepEqual(fareExtras({ market: true }), ['night market +15%']);
}

// shift recap line
const shiftRecap = new Function(grab('shiftRecap') + '\nreturn shiftRecap;')();
assert.equal(shiftRecap(120, 4, 905, 150), '$120 from 4 fares in 15 min  ($30 a fare)');
assert.equal(shiftRecap(200, 1, 60, 150), '$200 from 1 fare in 1 min  ($200 a fare)  goal met');
assert.equal(shiftRecap(-5, 0, 30, 150), '$0 from 0 fares in 0 min', 'no fares, no per-fare figure, never negative');
console.log('shift recap ok');

// pump bill estimate
const pumpBill = new Function(grab('pumpBill') + '\nreturn pumpBill;')();
const prices = { fuel: 2, rep: 3, tyre: 0.9, oil: 0.6, wash: 0.15, coffee: 0.12 };
assert.equal(pumpBill({ cap: 40, fuel: 40, hull: 100, tread: 100, oil: 100, dirt: 0, energy: 100 }, prices), 0, 'nothing to do costs nothing');
assert(Math.abs(pumpBill({ cap: 40, fuel: 30, hull: 100, tread: 100, oil: 100, dirt: 0, energy: 100 }, prices) - 20) < 1e-9, '10 L at $2');
assert(Math.abs(pumpBill({ cap: 40, fuel: 40, hull: 90, tread: 50, oil: 50, dirt: 40, energy: 50 }, prices) - (30 + 45 + 30 + 6 + 6)) < 1e-9, 'each item adds up');
assert.equal(pumpBill({ cap: 40, fuel: 45, hull: 110, tread: 120, oil: 101, dirt: -5, energy: 130 }, prices), 0, 'overfull values never go negative');
console.log('pump bill ok');

// tyre grip: full above 40% tread, falls linearly to 80% at bald, never below
{ const tireGrip = new Function('let tread = 100;' + grab('tireGrip') + '\nreturn t => { tread = t; return tireGrip(); };')();
  assert.equal(tireGrip(100), 1); assert.equal(tireGrip(41), 1); assert.equal(tireGrip(40), 1);
  assert(Math.abs(tireGrip(20) - 0.9) < 1e-12, 'half way through the worn band loses 10%');
  assert(Math.abs(tireGrip(0) - 0.8) < 1e-12, 'bald tyres lose 20%');
  for (let x = 0; x <= 100; x += 5) assert(tireGrip(x) >= 0.8 && tireGrip(x) <= 1, 'grip stays 0.8 to 1');
  console.log('tyre grip ok'); }

// scenic rider tip: easy pace wins, rushing loses
{ const scenicTip = new Function(grab('scenicTip') + '\nreturn scenicTip;')();
  assert.equal(scenicTip(90, 100), 1.5); assert.equal(scenicTip(70, 100), 1.1); assert.equal(scenicTip(30, 100), 0.7); assert.equal(scenicTip(0, 0), 1.5);
  console.log('scenicTip ok'); }

// best tipping rider personality: 3 rides minimum, highest tip share of the fare wins
{ const bestTipper = new Function(grab('bestTipper') + '\nreturn bestTipper;')();
  assert.equal(bestTipper({}), null); assert.equal(bestTipper(undefined), null);
  assert.equal(bestTipper({ chatty: { n: 2, t: 50, f: 50 } }), null, 'two rides is too few');
  assert.equal(bestTipper({ chatty: { n: 4, t: 8, f: 40 }, quiet: { n: 3, t: 9, f: 30 } }).pers, 'quiet');
  assert.deepEqual(bestTipper({ quiet: { n: 3, t: 9, f: 30 } }), { pers: 'quiet', pct: 30, n: 3 });
  assert.equal(bestTipper({ odd: { n: 5, t: 5, f: 0 } }), null, 'zero fare is skipped');
  console.log('bestTipper ok'); }

// oil range to the service line (half throttle wear is 0.0007 * 1.4 percent a metre)
{ const oilKmLeft = new Function(grab('oilKmLeft') + '\nreturn oilKmLeft;')();
  assert.equal(oilKmLeft(25), 0, 'at the service line nothing is left'); assert.equal(oilKmLeft(5), 0, 'overdue oil never goes negative');
  assert(Math.abs(oilKmLeft(100) - 75 / 0.98) < 1e-9, 'fresh oil is about 76 km');
  assert(oilKmLeft(60) < oilKmLeft(80), 'less oil, shorter range'); }

// shift pace record: needs ten minutes of driving, then dollars per hour
{
  const shiftPace = new Function(grab('shiftPace') + '\nreturn shiftPace;')();
  assert.equal(shiftPace(50, 599), 0, 'under ten minutes never counts');
  assert.equal(shiftPace(0, 3600), 0, 'no earnings no pace');
  assert.equal(shiftPace(50, 600), 300, '$50 in ten minutes is $300 an hour');
  assert.equal(shiftPace(100, 3600), 100);
  console.log('shiftPace ok');
}

// key hint strip fades after two minutes of play and disappears when tips are off
{
  const keyStripAlpha = new Function(grab('keyStripAlpha') + '\nreturn keyStripAlpha;')();
  assert.equal(keyStripAlpha(0, false), 1); assert.equal(keyStripAlpha(120, false), 1, 'full for two minutes');
  assert(keyStripAlpha(150, false) < 1 && keyStripAlpha(150, false) > 0.4, 'eases down after');
  assert.equal(keyStripAlpha(1000, false), 0.4, 'never fully gone while tips are on');
  assert.equal(keyStripAlpha(10, true), 0, 'tips off hides the strip');
  console.log('keyStripAlpha ok');
}
{
  const wxTraffic = new Function(grab('wxTraffic') + '\nreturn wxTraffic;')();
  assert.equal(wxTraffic(0), 1); assert.equal(wxTraffic(1), 1, 'cloud does not slow traffic');
  assert(wxTraffic(2) > wxTraffic(3) && wxTraffic(3) > wxTraffic(4), 'worse weather, slower cars');
  assert(wxTraffic(4) >= 0.5, 'a storm never stops traffic dead');
  console.log('wxTraffic ok');
}
{
  const { AD_EVERY, AD_LINES, adPay, adLine } = new Function(grab('AD_EVERY') + '\n' + grab('adPay') + '\nreturn { AD_EVERY, AD_LINES, adPay, adLine };')();
  assert.equal(AD_EVERY, 300); assert.equal(adPay(0), 2); assert.equal(adPay(4), 3); assert.equal(adPay(1000), 5, 'sponsor pay tops out at $5');
  for (let n = 0; n < 40; n++) assert(adLine(n).length > 10 && adPay(n) >= adPay(Math.max(0, n - 1)));
  assert.equal(adLine(0), adLine(AD_LINES.length), 'lines cycle');
  assert.equal(new Set(AD_LINES).size, AD_LINES.length, 'no duplicate ads');
  console.log('radio ads ok');
}

// pay bars chart helper: tallest bar 34px, best one lit, empty data gives nothing
{
  const pb = new Function(grab('payBars') + '\nreturn payBars;')();
  assert.equal(pb([0, 0], ['a', 'b'], -1), '', 'no pay, no chart');
  const h = pb([10, 20, 0], ['a', 'b', 'c'], 1);
  assert(h.includes('height:34px'), 'tallest bar is 34px'); assert(h.includes('height:17px'), 'half bar is 17px'); assert(h.includes('height:3px'), 'zero bar keeps a 3px stub');
  assert.equal((h.match(/pb top/g) || []).length, 1, 'exactly one best bar');
}

// taxi rank queue: 1 to 3 cabs ahead, a fixed number of seconds each, only busy landmarks
{
  const { RANKS, rankAhead, RANK_SEC } = new Function(grab('RANKS') + '\n' + grab('rankAhead').replace(/^const rankAhead/, 'const rankAhead') + '\nreturn { RANKS, rankAhead, RANK_SEC };')();
  for (let s = 0; s < 500; s++) { const n = rankAhead(s * 7919 + 3); assert(n >= 1 && n <= 3, 'between 1 and 3 cabs ahead'); }
  assert.equal(rankAhead(10), rankAhead(10), 'same rider, same queue'); assert.equal(RANK_SEC, 4);
  assert.equal(new Set(RANKS).size, RANKS.length, 'no duplicate ranks');
  for (const r of RANKS) assert(src.includes("['" + r + "',") , 'rank is a real landmark: ' + r);
  console.log('taxi rank ok');
}

// rating trend: newest half vs older half of the saved trips (newest first), needs 6 trips
{
  const st = new Function(grab('starTrend') + '\nreturn starTrend;')();
  const T = a => a.map(s => ({ s }));
  assert.equal(st(T([5, 5, 5])), null, 'under 6 trips gives no trend');
  assert.equal(st(null), null);
  assert.equal(st(T([5, 5, 5, 3, 3, 3])).dir, 'up', 'newest trips better than older ones');
  assert.equal(st(T([2, 2, 2, 5, 5, 5])).dir, 'down');
  assert.equal(st(T([4, 4, 4, 4, 4, 4])).dir, 'steady');
  assert.equal(st(T([5, 5, 5, 3, 3, 3])).now, 5);
  assert.equal(st([{ s: 5 }, { s: 0 }, { s: 9 }, { s: 4 }, { s: 4 }, { s: 4 }, { s: 4 }]), null, 'out of range stars are dropped, leaving 5 valid trips');
  assert.equal(st([{ s: 5 }, { s: 5 }, { s: 0 }, { s: 9 }, { s: 4 }, { s: 4 }, { s: 4 }, { s: 4 }]).now, 14 / 3, 'bad entries do not count');
  console.log('star trend ok');
}

// bridge tolls: empty cab pays (capped at cash), rider aboard covers it, unknown bridges are free
{
  const { bridgeToll } = new Function(grab('BRIDGE_TOLL') + '\n' + grab('bridgeToll') + '\nreturn { bridgeToll };')();
  assert.deepEqual(bridgeToll('golden gate', false, 50), { cost: 4, rider: false, short: false });
  assert.deepEqual(bridgeToll('bay bridge', false, 50), { cost: 3, rider: false, short: false });
  assert.deepEqual(bridgeToll('golden gate', true, 50), { cost: 0, rider: true, short: false }, 'rider pays');
  assert.deepEqual(bridgeToll('golden gate', false, 2.7), { cost: 2, rider: false, short: true }, 'capped at cash');
  assert.deepEqual(bridgeToll('golden gate', false, 0), { cost: 0, rider: false, short: true });
  assert.deepEqual(bridgeToll('nowhere', false, 50), { cost: 0, rider: false, short: false });
  assert.deepEqual(bridgeToll('golden gate', false, 50, 3), { cost: 0, rider: false, short: false, pass: true }, 'pass covers an empty crossing');
  assert.deepEqual(bridgeToll('golden gate', true, 50, 3), { cost: 0, rider: true, short: false }, 'rider still pays, pass kept');
  assert.deepEqual(bridgeToll('golden gate', false, 50, 0), { cost: 4, rider: false, short: false }, 'empty pass pays toll');
}

// new year's eve fireworks only on the night of Dec 31 and Jan 1, never by day or on other dates
{
  const nyeShow = new Function(grab('nyeShow') + '\nreturn nyeShow;')();
  const holiLit = new Function(grab('holiLit') + '\nreturn holiLit;')();
  assert.equal(holiLit(new Date(2026, 11, 22), 2), true, 'dec 22 night');
  assert.equal(holiLit(new Date(2026, 11, 22), 0), false, 'daytime has no bulbs');
  assert.equal(holiLit(new Date(2026, 11, 9), 2), false, 'before dec 10');
  assert.equal(holiLit(new Date(2027, 0, 2), 1), true, 'jan 2 sunset');
  assert.equal(holiLit(new Date(2027, 0, 3), 1), false, 'after jan 2');
  assert.equal(nyeShow(new Date(2026, 11, 31), 2), true, 'dec 31 night');
  assert.equal(nyeShow(new Date(2027, 0, 1), 2), true, 'jan 1 night');
  assert.equal(nyeShow(new Date(2026, 11, 31), 0), false, 'dec 31 by day');
  assert.equal(nyeShow(new Date(2026, 11, 30), 2), false, 'dec 30 night');
  assert.equal(nyeShow(new Date(2027, 0, 2), 2), false, 'jan 2 night');
}
// celebrating riders: a honk near the drop-off lifts the tip, no honk lowers it, and the +10% tag matches
{
  const { partyTip, partyNear } = new Function(grab('partyTip') + '\n' + grab('partyNear') + '\nreturn { partyTip, partyNear };')();
  assert.equal(partyTip(true), 1.5); assert.equal(partyTip(false), 0.8);
  assert(partyNear(59, 'drop')); assert(!partyNear(61, 'drop')); assert(!partyNear(10, 'pickup'), 'only counts while riding to the drop-off');
  assert.deepEqual(fareExtras({ party: true }), ['celebrating +10%']); assert(Math.abs(fareExtraMult({ party: true }) - 1.1) < 1e-9);
  { const { puncTip } = new Function(grab('puncTip') + '\nreturn { puncTip };')();
    assert.equal(puncTip(100, 100), 1.5); assert.equal(puncTip(86, 100), 1.5); assert.equal(puncTip(114, 100), 1.5); assert.equal(puncTip(80, 100), 0.9); assert.equal(puncTip(130, 100), 0.9);
    assert.deepEqual(fareExtras({ punctual: true }), ['punctual +10%']); assert(Math.abs(fareExtraMult({ punctual: true }) - 1.1) < 1e-9); }
  { const { fussTip } = new Function(grab('fussTip') + '\nreturn { fussTip };')();
    assert.equal(fussTip(false), 1.5); assert.equal(fussTip(true), 0.6);
    assert.deepEqual(fareExtras({ fussy: true }), ['fussy +10%']); assert(Math.abs(fareExtraMult({ fussy: true }) - 1.1) < 1e-9); }
  { const { ecoTip } = new Function(grab('ecoTip') + '\nreturn { ecoTip };')();
    assert.equal(ecoTip(0, 60), 1.5); assert.equal(ecoTip(20, 60), 0.7); assert.equal(ecoTip(3, 4), 1);
    assert.deepEqual(fareExtras({ eco: true }), ['eco +10%']); assert(Math.abs(fareExtraMult({ eco: true }) - 1.1) < 1e-9); }
  { const { stickTip } = new Function(grab('stickTip') + '\nreturn { stickTip };')();
    assert.equal(stickTip(false), 1.5); assert.equal(stickTip(true), 0.7);
    assert.deepEqual(fareExtras({ stickler: true }), ['stickler +10%']); assert(Math.abs(fareExtraMult({ stickler: true }) - 1.1) < 1e-9); }
  console.log('celebrating rider checks ok');
}
{ // every special rider type that can roll must show a fare tag, pay its bonus and have a row in the phone rider guide
  const guideName = { pet: 'dog', work: 'business', vip: 'VIP', long: 'long haul', bags: 'heavy bags' };
  for (const r of JOB_ROLLS) {
    if (r.k !== 'gentle' && r.k !== 'music') {   // gentle pays through a double tip; music's bonus is applied in fareFor while their station plays
      const tags = fareExtras({ [r.k]: true });
      assert(tags.length === 1 && /\+\d+%$/.test(tags[0]), 'no fare tag for rider type ' + r.k);
      assert(fareExtraMult({ [r.k]: true }) > 1, 'no pay bonus for rider type ' + r.k);
    }
    assert(src.includes("  ['" + (guideName[r.k] || r.k) + "', '"), 'no rider guide row for ' + r.k);
  }
  console.log('rider types all have tag, bonus and guide row ok');
}

// christmas eve and day: tips x1.15, no other day
{
  const xmasTip = new Function(grab('xmasTip') + '\nreturn xmasTip;')();
  assert.equal(xmasTip(new Date(2026, 11, 24)), 1.15, 'dec 24');
  assert.equal(xmasTip(new Date(2026, 11, 25)), 1.15, 'dec 25');
  assert.equal(xmasTip(new Date(2026, 11, 26)), 1, 'dec 26');
  assert.equal(xmasTip(new Date(2026, 11, 31)), 1.15, 'new year\'s eve'); assert.equal(xmasTip(new Date(2027, 0, 1)), 1.15, 'new year\'s day'); assert.equal(xmasTip(new Date(2027, 0, 2)), 1, 'jan 2'); assert.equal(xmasTip(new Date(2026, 11, 30)), 1, 'dec 30');
  assert.equal(xmasTip(new Date(2026, 10, 24)), 1, 'nov 24');
}

// fare receipt: one chunk per bonus that changed the fare, none for x1
{
  const receiptParts = new Function(grab('receiptParts') + '\nreturn receiptParts;')();
  assert.deepEqual(receiptParts({}), [], 'no bonuses, no chunks');
  assert.deepEqual(receiptParts({ speed: 1, rating: 1, rest: 1, time: 1, weather: 1, holiday: 1, extras: 1, music: 1, hot: 1 }), [], 'x1 everywhere is empty');
  assert.deepEqual(receiptParts({ speed: 1.3, streak: 3, time: 1.2, weather: 1.1 }), ['speed +30%', 'streak x3', 'time of day +20%', 'weather +10%'], 'order follows the fare card');
  assert.deepEqual(receiptParts({ speed: 0.7, streak: 1 }), ['speed -30%'], 'slow rides show a cut; a streak of 1 is hidden');
  assert.deepEqual(receiptParts({ extras: 1.6 * 1.2, hot: 1.2 }), ['rider type +92%', 'hot spot +20%'], 'stacked rider bonuses show the product');
}

// street hail: the hail point sits straight ahead of the cab, and a hail adds an 8% fare tag
{
  const hailAhead = new Function(grab('hailAhead') + '\nreturn hailAhead;')();
  const a = hailAhead(10, 20, 0, 200); assert(Math.abs(a.x - 10) < 1e-9 && Math.abs(a.z - 220) < 1e-9, 'heading 0 runs along +z');
  const b = hailAhead(0, 0, Math.PI / 2, 100); assert(Math.abs(b.x - 100) < 1e-9 && Math.abs(b.z) < 1e-9, 'heading pi/2 runs along +x');
  assert.deepEqual(fareExtras({ hail: true }), ['street hail +8%']); assert(Math.abs(fareExtraMult({ hail: true }) - 1.08) < 1e-9);
  console.log('street hail ok');
}

// police chase tips: no chase is x1, grumpy riders almost stop tipping, chatty ones barely mind
{
  const { chaseTip, MOODW, driftPayJS } = new Function(grab('chaseTip') + '\n' + grab('MOODW') + '\n' + grab('driftPayJS') + '\nreturn { chaseTip, MOODW, driftPayJS };')();
  assert.equal(chaseTip({}), 1, 'no chase leaves the tip alone');
  assert.equal(chaseTip({ chased: true, pers: 'chatty' }), 1.1); assert.equal(chaseTip({ chased: true, pers: 'grumpy' }), 0.2);
  assert.equal(chaseTip({ chased: true, pers: 'something new' }), 0.6, 'unknown personalities use the default cut');
  // rider mood word steps down at 4.5, 3.5, 2.5 and 1.5 stars
  assert.equal(MOODW(5), 'happy'); assert.equal(MOODW(4.5), 'happy'); assert.equal(MOODW(4.4), 'fine'); assert.equal(MOODW(3.5), 'fine');
  assert.equal(MOODW(2.5), 'nervous'); assert.equal(MOODW(1.5), 'angry'); assert.equal(MOODW(1.4), 'furious'); assert.equal(MOODW(0), 'furious');
  // drift pay needs a slide longer than 1.2 s, then pays about $14 a second
  assert.equal(driftPayJS(1.2), 0, 'exactly 1.2 s pays nothing'); assert.equal(driftPayJS(1.21), 17); assert.equal(driftPayJS(5), 70);
  for (let t = 1.3; t < 20; t += 0.7) assert(driftPayJS(t + 0.7) >= driftPayJS(t), 'a longer slide never pays less');
  console.log('chase tip, mood word and drift pay ok');
}

// 0-60 timer: waits for a standing start, counts to 26.8 m/s, ignores later runs, restarts after a stop
{
  const { accelStep, ACC_GOAL } = new Function(grab('ACC_GOAL') + '\n' + grabIn('accelStep', /^function accelStep.*$/m) + '\nreturn { accelStep, ACC_GOAL };')();
  let a = { t: -1, done: 0 };
  accelStep(a, 20, 0.1); assert.equal(a.t, -1, 'rolling past at speed does not start the timer');
  accelStep(a, 0.2, 0.1); accelStep(a, 0.3, 0.1); assert.equal(a.t, -0.5, 'standing still readies the timer');
  accelStep(a, 5, 0.1); assert.equal(a.t, 0, 'pulling away starts the clock');
  for (let i = 0; i < 40; i++) accelStep(a, 5 + i, 0.25);
  assert.equal(a.done, 5.75, 'finished at the first sample past 60 mph');
  const d = a.done; accelStep(a, 0, 0.1); accelStep(a, 30, 5); assert.equal(a.done, d, 'a finished timer is kept');
  let b = { t: -1, done: 0 }; accelStep(b, 0, 0.1); accelStep(b, 8, 0.1); accelStep(b, 12, 1); accelStep(b, 0.1, 0.1); assert.equal(b.t, -0.5, 'stopping again resets an unfinished run');
  assert.equal(ACC_GOAL, 26.8);
  console.log('0-60 timer ok');
}

// 60-0 braking: counts distance from dropping under 60 mph to a stop, restarts if the car speeds back up
{
  const { brakeStep, ACC_GOAL } = new Function(grab('ACC_GOAL') + '\n' + grabIn('brakeStep', /^function brakeStep.*$/m) + '\nreturn { brakeStep, ACC_GOAL };')();
  let b = { on: false, d: 0, done: 0 };
  brakeStep(b, 10, 0.1); assert.equal(b.on, false, 'slow driving does not arm it');
  brakeStep(b, ACC_GOAL + 1, 0.1); assert.equal(b.on, true, 'reaching 60 arms it');
  brakeStep(b, 20, 1); brakeStep(b, 10, 1); assert.equal(b.d, 30, 'distance adds speed times time');
  brakeStep(b, ACC_GOAL, 0.1); assert.equal(b.d, 0, 'back to 60 restarts the count');
  brakeStep(b, 20, 1); brakeStep(b, 0.2, 1); assert.equal(b.done, 20.2); assert.equal(b.on, false);
  const d = b.done; brakeStep(b, 30, 1); brakeStep(b, 0, 1); assert.equal(b.done, d, 'a finished stop is kept');
  console.log('60-0 braking ok');
}

// quarter mile: needs a standing start, counts time to 402.3 m, keeps the first finished run
{
  const { qmStep, QM_LEN } = new Function(grab('QM_LEN') + '\n' + grabIn('qmStep', /^function qmStep.*$/m) + '\nreturn { qmStep, QM_LEN };')();
  let q = { arm: false, on: false, d: 0, t: 0, done: 0 };
  qmStep(q, 20, 0.1); assert.equal(q.on, false, 'rolling past does not start a run');
  qmStep(q, 0.2, 0.1); qmStep(q, 10, 1); assert.equal(q.on, true, 'pulling away from a stop starts it'); assert.equal(q.d, 10);
  qmStep(q, 0.1, 1); assert.equal(q.d, 0, 'stopping again resets an unfinished run');
  qmStep(q, 10, 1); for (let i = 0; i < 100 && !q.done; i++) qmStep(q, 40, 0.5);
  assert(q.done > 10 && q.done < 30, 'finishes after 402.3 m'); const d = q.done; qmStep(q, 0, 1); qmStep(q, 30, 5); assert.equal(q.done, d, 'a finished run is kept');
  assert.equal(QM_LEN, 402.3);
  console.log('quarter mile ok');
}

// lap timer
{
  const lapStep = new Function(grabIn('lapStep', /^function lapStep.*$/m) + '\nreturn lapStep;')();
  const l = {}; lapStep(l, 100, 100, 0.1);
  assert.equal(l.gx, 100, 'first call sets the gate');
  lapStep(l, 110, 100, 5); assert.equal(l.n, 0, 'near the gate without leaving is no lap');
  lapStep(l, 300, 100, 10); lapStep(l, 105, 100, 10);
  assert.equal(l.n, 1); assert.equal(l.best, 25); assert.equal(l.t, 0, 'timer restarts');
  lapStep(l, 300, 100, 5); lapStep(l, 100, 100, 5); assert.equal(l.best, 10, 'faster lap becomes best');
  lapStep(l, 300, 100, 30); lapStep(l, 100, 100, 30); assert.equal(l.best, 10, 'slower lap keeps best'); assert.equal(l.n, 3);
  console.log('lap timer ok');
}

{ // peak cornering g from the change in travel direction
  const gStep = new Function(grabIn('gStep', /^function gStep.*$/m) + '\nreturn gStep;')();
  const o = {}; gStep(o, 20, 0, 0.1); gStep(o, 20, 0, 0.1); assert(!o.peak, 'straight line has no cornering g');
  const w = 0.5; let a = 0; const c = {}; for (let i = 0; i < 20; i++) { a += w * 0.05; gStep(c, 20 * Math.cos(a), 20 * Math.sin(a), 0.05); }
  assert(Math.abs(c.peak - 0.5 * 20 / 9.81) < 0.01, 'steady turn at 0.5 rad/s and 20 m/s is about 1.02 g, got ' + c.peak);
  const s = {}; gStep(s, 3, 0, 0.1); gStep(s, 0, 3, 0.1); assert(!s.peak, 'creeping speed is ignored');
  const wr = {}; gStep(wr, -20, 0.5, 0.1); gStep(wr, -20, -0.5, 0.1); assert(Math.abs(wr.peak - 1.02) < 0.05, 'a small turn across pi reads as a small angle, not a 2pi spike, got ' + wr.peak);
  console.log('gStep ok');
}
// test drive personal bests: first result is just recorded, only beating an old one counts as new
{
  const k = grabIn('TB_KEYS', /^const TB_KEYS = .*$/m), f = grabIn('noteTestBests', /^function noteTestBests.*$/m);
  const note = new Function(k + '\n' + f + '\nreturn noteTestBests;')();
  const tb = {};
  assert.deepEqual(note(tb, { acc: 9, top: 40, g: 0.8 }), [], 'first run records quietly');
  assert.equal(tb.acc, 9); assert.equal(tb.top, 40);
  assert.deepEqual(note(tb, { acc: 8.5, top: 38, g: 0.9 }), ['0-60', 'cornering g'], 'faster 0-60 and higher g are bests, lower top speed is not');
  assert.equal(tb.top, 40, 'worse result keeps old best'); assert.equal(tb.acc, 8.5);
  assert.deepEqual(note(tb, { acc: 0, qm: 0 }), [], 'zero means no result and is ignored');
}
// compass: the cab's forward is (sin th, cos th) and north is -z, so th = pi faces north and th = pi/2 faces east
{
  const cs = grabIn('COMPASS', /^const COMPASS = .*$/m), cd = grabIn('compassDir', /^function compassDir\(\) \{.*$/m);
  const dirAt = th => new Function('P', cs + '\n' + cd + '\nreturn compassDir();')({ th });
  const want = [[Math.PI, 'N'], [Math.PI * 0.75, 'NE'], [Math.PI / 2, 'E'], [Math.PI / 4, 'SE'], [0, 'S'], [-Math.PI / 4, 'SW'], [-Math.PI / 2, 'W'], [-Math.PI * 0.75, 'NW'], [3 * Math.PI, 'N']];
  for (const [th, d] of want) assert.equal(dirAt(th), d, 'heading ' + th.toFixed(2) + ' faces ' + d);
}

// the pay guide explains every label the fare receipt can print
{
  const guideSrc = grabIn('PAY_GUIDE', /^const PAY_GUIDE = \[[\s\S]*?\n\];/m);
  const PAY_GUIDE = new Function(guideSrc + '\nreturn PAY_GUIDE;')();
  const receiptParts = new Function(grab('receiptParts') + '\nreturn receiptParts;')();
  const labels = receiptParts({ speed: 1.3, streak: 3, rating: 1.1, rest: 1.1, time: 1.1, weather: 1.1, holiday: 1.1, extras: 1.1, music: 1.1, hot: 1.1 }).map(p => p.replace(/ [+x-]?\d+%?$/, '').replace(/ x\d+$/, ''));
  assert.equal(labels.length, 10, 'receipt printed every label');
  const keys = PAY_GUIDE.map(r => r[0]);
  for (const l of labels) assert(keys.includes(l), 'pay guide explains "' + l + '"');
  assert.equal(new Set(keys).size, keys.length, 'no duplicate guide rows');
  for (const r of PAY_GUIDE) assert(r[1].length > 10, r[0] + ' has a real explanation');
}

// exam replay line: split per checkpoint, verdict and clock
{
  const f = new Function(grab('examReplay') + '\nreturn examReplay;')();
  const e = { limit: 480, steps: ['union square', 'the haight', 'the ferry building'] };
  assert.equal(f(e, null), '', 'no attempt, no line');
  assert.equal(f(e, { ok: 1, t: 305, splits: [90, 200, 305] }), 'union square 1:30 \u00b7 the haight 3:20 \u00b7 the ferry building 5:05 \u00b7 passed in 5:05 of 8:00');
  assert.equal(f(e, { ok: 0, t: 62, splits: [58] }), 'union square 0:58 \u00b7 the haight - \u00b7 the ferry building - \u00b7 failed at 1:02 of 8:00', 'unreached checkpoints show a dash');
}

// which kerb the rider stands on: the offset from the cab lane to the kerb, as a compass side (north is -z)
{ const kerbSide = new Function(grabIn('kerbSide', /^const kerbSide = .*$/m) + '\nreturn kerbSide;')();
  assert.equal(kerbSide({ ax: 1, az: 0, x: 0, z: 0, kx: 0, kz: -6 }), 'north', 'kerb at -z is the north side');
  assert.equal(kerbSide({ ax: 1, az: 0, x: 0, z: 0, kx: 0, kz: 6 }), 'south');
  assert.equal(kerbSide({ ax: 0, az: 1, x: 0, z: 0, kx: 6, kz: 1 }), 'east', 'bigger x offset wins');
  assert.equal(kerbSide({ ax: 0, az: 1, x: 0, z: 0, kx: -6, kz: 1 }), 'west');
  assert.equal(kerbSide({ x: 0, z: 0, kx: 4, kz: 0 }), '', 'a spot with no street has no side'); assert.equal(kerbSide(null), ''); }

{ const { areaRank } = new Function(grab('areaRank') + '\nreturn { areaRank };')();
  const r = areaRank({ a: { e: 100, n: 4 }, b: { e: 90, n: 2 }, c: { e: 500, n: 1 }, d: null });
  assert.deepEqual(r.map(q => q.k), ['b', 'a'], 'ranked by average, one-fare areas left out'); assert.equal(r[0].avg, 45);
  assert.deepEqual(areaRank(undefined), [], 'no data gives an empty list'); }
// pickup wait meter: no tip penalty inside a minute, then 0.5% off per second, floored at 30% off
{ const waitTip = new Function(grabIn('waitTip', /^const waitTip = .*$/m) + '\nreturn waitTip;')();
  assert.equal(waitTip(0), 1); assert.equal(waitTip(60), 1, 'a full minute is still free');
  assert(Math.abs(waitTip(80) - 0.9) < 1e-12, '20 s over is 10% off'); assert.equal(waitTip(500), 0.7, 'the trim stops at 30%');
  assert(waitTip(70) > waitTip(90), 'waiting longer never tips more'); }
// fare offer expiry: full bar when fresh, empty after 100 s of game time, never outside 0..1
{ const { offerLeft, OFFER_TTL } = new Function(grabIn('offerLeft', /^const OFFER_TTL = .*$/m) + '\nreturn { offerLeft, OFFER_TTL };')();
  assert.equal(OFFER_TTL, 100); assert.equal(offerLeft({ t0: 50 }, 50), 1); assert.equal(offerLeft({ t0: 50 }, 100), 0.5);
  assert.equal(offerLeft({ t0: 50 }, 150), 0, 'expired at 100 s'); assert.equal(offerLeft({ t0: 50 }, 900), 0, 'stays at zero'); assert.equal(offerLeft({ t0: 50 }, 10), 1, 'clock never reads above full'); }
// graphics that look after themselves: screen refresh, automatic sharpness, and the new player's step from low to medium
{ const { drawGap, sharpStep, gfxTrial } = new Function(grabIn('drawGap', /^const drawGap = .*$/m) + '\n' + grabIn('sharpStep', /^function sharpStep[\s\S]*?return s\.k !== k0; }$/m) + '\n' + grabIn('gfxTrial', /^function gfxTrial[\s\S]*?\n  return 0; }$/m) + '\nreturn { drawGap, sharpStep, gfxTrial };')();
  for (const [hz, fps] of [[60, 60], [75, 75], [90, 90], [100, 50], [120, 60], [144, 72], [165, 55], [240, 60]]) assert.equal(Math.round(1000 / drawGap(1000 / hz)), fps, hz + ' Hz screen');
  const fresh = () => ({ k: 1, bad: 0, good: 0, need: 8, up: 0, hold: 0, from: null }), run = (s, f, n) => { const ks = []; for (let i = 0; i < n; i++) { sharpStep(s, f(s.k, i), 0.6); ks.push(s.k); } return ks; };
  assert(run(fresh(), () => 1, 60).every(k => k === 1), 'a smooth game stays sharp');
  { const s = fresh(), ks = run(s, k => Math.max(1, 1.5 * k * k), 400); assert(ks.at(-1) > 0.7 && ks.at(-1) < 0.9, 'a slow graphics chip settles where it keeps up'); let flips = 0; for (let i = 201; i < 400; i++) if (ks[i] !== ks[i - 1]) flips++; assert(flips <= 14, 'and does not keep flickering: ' + flips); }
  { const s = fresh(), ks = run(s, () => 1.6, 40); assert.equal(ks.at(-1), 1, 'if fewer pixels do not help, the sharpness comes back'); assert(Math.min(...ks) >= 0.6); }
  { const s = fresh(); run(s, () => 1.5, 6); assert(s.k < 1); run(s, () => 1, 200); assert.equal(s.k, 1, 'sharp again once the slow patch is over'); }
  { const t = { t: 1, n: 0, b: 0 }; assert.deepEqual([1, 0, 1, 1, 1].map(g => gfxTrial(t, !!g, false)), [0, 0, 0, 0, 1], 'three smooth checks in a row'); assert.deepEqual([gfxTrial(t, false, true), gfxTrial(t, false, true), t.t], [0, -1, 0], 'medium too slow: back to low for good'); }
  { const t = { t: 2, n: 0, b: 0 }; for (let i = 0; i < 6; i++) assert.equal(gfxTrial(t, true, false), 0); assert.equal(t.t, 0, 'medium kept'); }
  { const t = { t: 1, n: 0, b: 0 }; for (let i = 0; i < 50; i++) gfxTrial(t, false, true); assert.equal(t.t, 1, 'a slow computer stays on low'); }
  console.log('self-adjusting graphics ok'); }
