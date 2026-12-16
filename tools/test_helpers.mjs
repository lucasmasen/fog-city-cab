// plain node check of the date helpers inside game.src.html (no installs): node tools/test_helpers.mjs
import { readFileSync } from 'fs';
import assert from 'assert';
const src = readFileSync(new URL('./game.src.html', import.meta.url), 'utf8');
const grab = name => { const m = src.match(new RegExp('^const ' + name + ' = .*$', 'm')); assert(m, name + ' not found'); return m[0]; };
const grabBlock = name => { const m = src.match(new RegExp('^const ' + name + ' = [\\s\\S]*?;$', 'm')); assert(m, name + ' not found'); return m[0]; };
const make = new Function(grab('weekKeyOf') + '\n' + grab('clamp') + '\n' + grabBlock('FARE_EXTRAS') + '\n' + grab('fareExtras') + '\n' + grab('fareExtraMult') + '\nreturn { weekKeyOf, clamp, fareExtras, fareExtraMult };');
const { weekKeyOf, clamp, fareExtras, fareExtraMult } = make();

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
console.log('helpers ok');
