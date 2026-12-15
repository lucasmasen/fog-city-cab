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

// one semi-implicit Euler step of a damped spring: returns the new velocity.
// x = position, v = velocity, target = rest position, k = spring, c = damper, ext = outside force (bumps)
double spring_v(double x, double v, double target, double k, double c, double ext, double dt) {
  return v + (k * (target - x) - c * v + ext) * dt;
}

// weight transfer: braking throws load onto the front tyres and lightens the rear, so the tail gets loose;
// pulling away loads the rear a little. aLong = forward acceleration (m/s^2), roll = body roll factor
// (1 = stock, lower = stiffer springs and less transfer). Returns a multiplier for the lateral grip rate.
double wt_grip(double aLong, double roll) {
  double r = roll < 0.5 ? 0.5 : roll > 1.5 ? 1.5 : roll;
  double b = clampd(-aLong / 14.0, 0.0, 1.0), a = clampd(aLong / 8.0, 0.0, 1.0);
  return 1.0 - 0.14 * b * r + 0.04 * a;
}

// drift: how fast the slip amount (0 planted .. 1 sliding) changes per second.
// hb = handbrake with speed, rearLock = rear-biased brakes in a turn (bias = brake bias setting, 2 = rear),
// power = gas plus full lock, grab = gas held while sliding sideways (the car straightens out)
double slip_rate(int hb, int rearLock, double bias, int power, int grab) {
  if (hb) return 4.5;
  if (rearLock) return 1.3 * bias / 2.0;
  if (power) return 1.5;
  if (grab) return -0.2;
  return -1.8;
}

// drift payout in dollars for a slide held t seconds (only slides longer than 1.2 s pay), no cap
double drift_pay(double t) {
  return t > 1.2 ? (double)(long)(t * 14.0 + 0.5) : 0.0;
}
}
