// node src/physics/test.mjs : checks car.wasm matches the JS formula
import fs from 'fs';
const js = (slip, grip, down, vf, wx, tg, fly) => fly ? 0.2 : (7.5 + (0.9 - 7.5) * slip) * grip * (1 + down * 0.03 * Math.min(1, Math.max(0, Math.abs(vf) / 35))) * wx * tg;
const { instance } = await WebAssembly.instantiate(fs.readFileSync(new URL('./car.wasm', import.meta.url)), {});
let worst = 0;
for (let i = 0; i < 2000; i++) { const a = [Math.random(), 0.8 + Math.random(), Math.random() * 4, (Math.random() - 0.5) * 80, 0.7 + Math.random() * 0.3, 0.8 + Math.random() * 0.2, i % 11 === 0 ? 1 : 0];
  worst = Math.max(worst, Math.abs(instance.exports.lat_rate(...a) - js(...a))); }
console.log('max difference', worst); if (worst > 1e-9) process.exit(1);

const sj = (x, v, tg, k, c, e, dt) => v + (k * (tg - x) - c * v + e) * dt;
let w2 = 0;
for (let i = 0; i < 2000; i++) { const a = [Math.random() - 0.5, Math.random() * 2 - 1, Math.random() * 0.1, 40 + Math.random() * 80, 5 + Math.random() * 10, Math.random() * 3, 0.005 + Math.random() * 0.03];
  w2 = Math.max(w2, Math.abs(instance.exports.spring_v(...a) - sj(...a))); }
console.log('spring max difference', w2); if (w2 > 1e-9) process.exit(1);

const cl = (v, a, b) => Math.min(b, Math.max(a, v));
const wj = (al, roll) => 1 - 0.14 * cl(-al / 14, 0, 1) * cl(roll, 0.5, 1.5) + 0.04 * cl(al / 8, 0, 1);
let w3 = 0;
for (let i = 0; i < 2000; i++) { const a = [(Math.random() - 0.5) * 40, 0.4 + Math.random() * 1.3]; w3 = Math.max(w3, Math.abs(instance.exports.wt_grip(...a) - wj(...a))); }
console.log('weight transfer max difference', w3); if (w3 > 1e-9) process.exit(1);
