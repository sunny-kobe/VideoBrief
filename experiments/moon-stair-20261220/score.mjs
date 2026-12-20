import fs from 'node:fs';
const sr = 48000,
  dur = 58,
  sz = sr * dur,
  b = [new Float64Array(sz), new Float64Array(sz)],
  T = Math.PI * 2;
const sin = Math.sin,
  exp = Math.exp,
  pow = Math.pow,
  cl = (x) => Math.min(1, Math.max(0, x));
let seed = 3902;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pitch = (n) => 349.228231433 * pow(2, n / 12);
function add(t, d, pan, make) {
  let start = Math.round(t * sr),
    L = Math.cos(((pan + 1) * T) / 8),
    R = Math.sin(((pan + 1) * T) / 8);
  for (let i = 0; i < d * sr && start + i < sz; i++) {
    let v = make(i / sr) * cl((d - i / sr) * 22);
    b[0][start + i] += v * L;
    b[1][start + i] += v * R;
  }
}
function chime(t, f, a, d, pan = 0) {
  const w = T * f;
  add(t, d, pan, (x) => {
    let env =
      (1 - exp(-245 * x)) * exp((-x * 1.35) / d) * cl((d - x) / (d * 0.4));
    return (
      a *
      env *
      (sin(w * x) +
        0.2 * sin(2 * w * x) * exp(-7 * x) +
        0.058 * sin(3 * w * x) * exp(-13 * x) +
        0.034 * sin(4.015 * w * x) * exp(-22 * x))
    );
  });
}
let log = [];
function note(t, n, d = 0.58, gain = 1, mode = 'all') {
  const p = ((n + 6) % 12) - 6,
    voices = [];
  for (let i = -1; i <= 1; i++) {
    if (mode !== 'all' && mode !== i) continue;
    const k = p + 12 * i;
    const amp = mode === 'all' ? Math.cos((k * Math.PI) / 36) ** 2 : 0.85;
    const f = pitch(k);
    chime(t, f, 0.255 * gain * amp, d);
    voices.push([f, amp]);
  }
  log.push({ t, n, mode, voices });
}
for (let i = 0; i < 24; i++) note(i / 2, i);
for (let i = 0; i < 4; i++) note(12 + 1.5 * i, (i % 2) * 12, 1.13);
for (let i = 0; i < 3; i++) note(18 + i * 1.5, 0, 1.25, 0.85, i - 1);
note(22.5, 0, 1.42, 1.04);
for (let i = 0; i < 24; i++) note(24 + 0.5 * i, i);
for (let i = 0; i < 24; i++) {
  chime(36 + 0.25 * i, pitch((i % 12) - 6), 0.21, 0.334);
  log.push({ t: 36 + 0.25 * i, mode: 'ordinary', step: i % 12 });
}
for (let i = 0; i < 48; i++) note(42 + 0.25 * i, i, 0.343, 0.93);
note(54, 0, 3.93, 1.05);
// Room reflections, kept below direct tone. Separate air and bass only at the transitions.
for (const [time, vol, blend] of [
  [0.079, 0.049, 0.65],
  [0.144, 0.044, 0.23],
  [0.237, 0.037, 0.65],
  [0.354, 0.027, 0.73],
  [0.453, 0.025, 0.37],
  [0.657, 0.018, 0.35],
  [0.806, 0.017, 0.52],
  [1.17, 0.011, 0.3],
])
  for (let c = 0; c < 2; c++) {
    let lag = Math.round(sr * (time + c * 0.021));
    for (let i = sz - 1; i >= lag; i--) {
      b[c][i] +=
        vol * (b[c][i - lag] * blend + b[1 - c][i - lag] * (1 - blend));
    }
  }
function gust(t, d, a) {
  let lp = 0,
    bp = 0;
  add(t, d, 0.13, (x) => {
    lp += 0.036 * (rnd() - 0.5 - lp);
    bp += 0.012 * (lp - bp);
    return a * (lp - bp) * sin((Math.PI * x) / d) ** 3;
  });
}
for (let t of [0, 11.95, 17.95, 22.5, 36, 42, 48, 54]) {
  if (t) gust(t - 0.78, 1.15, 0.38);
  add(
    t,
    1.32,
    0,
    (x) =>
      0.076 *
      exp(-3.5 * x) *
      (1 - exp(-65 * x)) *
      sin(T * (65.4 * x - 1.9 * exp(-23 * x))),
  );
}
for (let j = 0; j < 8; j++) gust(7 * j, 10, 0.055);
for (let i = 0; i < 3; i++)
  chime(
    54.2 + i * 0.21,
    pitch([7, 12, 19][i]),
    [0.061, 0.045, 0.026][i],
    3 - i * 0.17,
    [0.38, -0.29, 0.18][i],
  );
const out = Buffer.alloc(sz * 4);
let peak = 0;
for (let i = 0; i < sz; i++) {
  for (let c = 0; c < 2; c++) {
    let v = b[c][i] * cl((sz - i) / 32000);
    peak = Math.max(peak, Math.abs(v));
    out.writeInt16LE(
      Math.round(32765 * Math.max(-1, Math.min(1, v * 1.95))),
      4 * i + 2 * c,
    );
  }
}
fs.writeFileSync('master.pcm', out);
fs.writeFileSync('notes.json', JSON.stringify(log));
console.log({
  peak: peak * 1.95,
  notes: log.length,
  same: JSON.stringify(log[0].voices) === JSON.stringify(log[12].voices),
});
