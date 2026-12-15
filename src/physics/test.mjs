// node src/physics/test.mjs : checks car.wasm matches the JS formula
import fs from 'fs';
const js = (slip, grip, down, vf, wx, tg, fly) => fly ? 0.2 : (7.5 + (0.9 - 7.5) * slip) * grip * (1 + down * 0.03 * Math.min(1, Math.max(0, Math.abs(vf) / 35))) * wx * tg;
const { instance } = await WebAssembly.instantiate(fs.readFileSync(new URL('./car.wasm', import.meta.url)), {});
let worst = 0;
for (let i = 0; i < 2000; i++) { const a = [Math.random(), 0.8 + Math.random(), Math.random() * 4, (Math.random() - 0.5) * 80, 0.7 + Math.random() * 0.3, 0.8 + Math.random() * 0.2, i % 11 === 0 ? 1 : 0];
  worst = Math.max(worst, Math.abs(instance.exports.lat_rate(...a) - js(...a))); }
console.log('max difference', worst); if (worst > 1e-9) process.exit(1);
