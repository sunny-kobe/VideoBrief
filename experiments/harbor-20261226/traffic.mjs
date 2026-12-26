// Everything is a pure function of seconds; no wall clock in the offline render.
const W = 1920,
  H = 1080,
  R = 412,
  N = 22,
  C = 2 * Math.PI * R,
  beat = 0.625,
  TAU = 2 * Math.PI;
const { sin, cos, abs, max, min, PI, floor } = Math;
const sat = (x) => min(1, max(0, x)),
  ramp = (x, a, b) => sat((x - a) / (b - a)),
  S = (x, a, b) => {
    const q = ramp(x, a, b);
    return q * q * (3 - 2 * q);
  },
  win = (t, a, b, d = 0.22) => S(t, a, a + d) * (1 - S(t, b - d, b));
// A periodic, integrated headway curve. It describes a travelling wave; it is not a fit to traffic data.
const low = 69,
  high = (C - 5.6 * low) / (N - 5.6),
  wave = 100;
function car(i, t) {
  const u = i + t / beat,
    k = floor((u + 11) / 22),
    z = u - 22 * k,
    r = abs(z),
    p = ramp(r, 2, 3.6),
    tail = max(0, r - 3.6) + 1.6 * (p ** 3 - p ** 4 / 2);
  const s = k * C + Math.sign(z) * (low * r + (high - low) * tail) - wave * t;
  return {
    s,
    a: PI / 2 - s / R,
    v: (low + (high - low) * S(r, 2, 3.6)) / beat - wave,
    brake: S(z, -3.7, -3.42) * (1 - S(z, 2.04, 2.32)),
  };
}
const when = (i) => 15.85 + 1.25 * i;
function row(i, t) {
  const age = t - when(i),
    stop = (a) => (a < 0 ? 0 : a > 0.6 ? a - 0.3 : (a * a) / 1.2);
  return {
    x: 1450 - i * 310 + 126 * (t - 15) - 110 * (stop(age) - stop(age - 4.4)),
    brake: S(age, 0, 0.08) * (1 - S(age, 4.33, 4.44)),
    age,
  };
}
export { row, car, C, when, beat };
