// plain node check of the date helpers inside game.src.html (no installs): node tools/test_helpers.mjs
import { readFileSync } from 'fs';
import assert from 'assert';
const src = readFileSync(new URL('./game.src.html', import.meta.url), 'utf8');
const grab = name => { const m = src.match(new RegExp('^const ' + name + ' = .*$', 'm')); assert(m, name + ' not found'); return m[0]; };
const grabBlock = name => { const m = src.match(new RegExp('^const ' + name + ' = [\\s\\S]*?;$', 'm')); assert(m, name + ' not found'); return m[0]; };
const grabIn = (name, re) => { const m = src.match(re); assert(m, name + ' not found'); return m[0]; };
const fareMultSrc = grabIn('fareMult', /const fareMult = r => [^;]*;/);
const make = new Function(fareMultSrc + '\n' + grab('rideStars') + '\n' + grab('fmtT') + '\n' + grab('RTIERS') + '\n' + grab('weekKeyOf') + '\n' + grab('clamp') + '\n' + grabBlock('FARE_EXTRAS') + '\n' + grab('fareExtras') + '\n' + grab('fareExtraMult') + '\nreturn { weekKeyOf, clamp, fareExtras, fareExtraMult, fareMult, rideStars, fmtT, RTIERS };');
const { weekKeyOf, clamp, fareExtras, fareExtraMult, fareMult, rideStars, fmtT, RTIERS } = make();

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
assert(Math.abs(fareExtraMult({ long: true, hurry: true, bags: true }) - 1.3 * 1.35 * 1.18) < 1e-12);
// fare speed multiplier: slow rides floor at 0.5x, on-par pays 1x, faster than par cubes
assert.equal(fareMult(0.1), 0.5); assert.equal(fareMult(0.8), 0.8); assert.equal(fareMult(1), 1);
assert.equal(fareMult(2), 8); assert(fareMult(1.5) > fareMult(1.2), 'faster never pays less');
// stars: calm and fast earns 5, rough and slow earns 1, always 1 to 5
assert.equal(rideStars(1, 1.5), 5); assert.equal(rideStars(0, 0.5), 1); assert.equal(rideStars(0.5, 1), 3);
for (let c = 0; c <= 1; c += 0.1) for (const m of [0.5, 1, 3, 50]) { const r = rideStars(c, m); assert(r >= 1 && r <= 5 && Number.isInteger(r)); }
// clock text
assert.equal(fmtT(0), '0:00'); assert.equal(fmtT(9), '0:09'); assert.equal(fmtT(75), '1:15'); assert.equal(fmtT(600.9), '10:00');
// rating tiers are sorted high to low so find() picks the best one the rating reaches
for (let i = 1; i < RTIERS.length; i++) assert(RTIERS[i - 1].min > RTIERS[i].min && RTIERS[i - 1].bonus > RTIERS[i].bonus);
assert.equal(RTIERS.find(t => 4.0 >= t.min).n, 'new driver'); assert.equal(RTIERS.find(t => 4.6 >= t.min).n, 'top rated'); assert.equal(RTIERS.find(t => 5 >= t.min).n, 'elite');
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
