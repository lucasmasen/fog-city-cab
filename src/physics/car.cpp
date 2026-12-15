// car physics in C++, compiled to WebAssembly with plain clang (no emscripten, no libc).
// First piece: the lateral grip rate, how fast sideways speed is bled off by the tyres.
// Same formula as the JS fallback in tools/game.src.html (latRateJS), so results match.
extern "C" {
static inline double clampd(double v, double a, double b) { return v < a ? a : v > b ? b : v; }
static inline double absd(double v) { return v < 0 ? -v : v; }

// slip 0..1 (0 = planted, 1 = sliding), grip = car grip, down = rear wing downforce setting,
// vf = forward speed (m/s), wx = weather grip factor, tg = tyre tread factor, fly = airborne
double lat_rate(double slip, double grip, double down, double vf, double wx, double tg, int fly) {
  if (fly) return 0.2;
  double base = 7.5 + (0.9 - 7.5) * slip;
  return base * grip * (1.0 + down * 0.03 * clampd(absd(vf) / 35.0, 0.0, 1.0)) * wx * tg;
}
}
