import { readFileSync as read, writeFileSync as write } from "node:fs";
import { execFileSync as run } from "node:child_process";
process.chdir(import.meta.dirname);
import { car, row, when } from "./traffic.mjs";
const hz = 48000,
  mix = new Float32Array(hz * 45 * 2);
let seed = 123;
const rand = () => (2 * (seed = (seed * 16807) % 2147483647)) / 2147483647 - 1;
function sound(start, len, pan, vol, fn) {
  let l = Math.sqrt((1 - pan) / 2) * vol,
    r = Math.sqrt((1 + pan) / 2) * vol;
  for (let j = 0; j < len * hz; j++) {
    const t = j / hz,
      i = (Math.round(hz * start) + j) * 2,
      x = fn(t, t / len);
    if (i >= 0 && i < mix.length) {
      mix[i] += x * l;
      mix[i + 1] += x * r;
    }
  }
}
// Synthesized foley: rain against glass, tyre spray, a relay at each braking onset. Not part of the score.
for (let side of [-1, 1]) {
  let low = 0,
    mid = 0;
  sound(0, 45, side, 0.048, (t, k) => {
    let n = rand();
    low += (n - low) * 0.009;
    mid += (n - mid) * 0.25;
    return (
      (low * 3 + mid * 0.28) *
      Math.min(1, t * 6, (45 - t) * 2) *
      (t < 4.8 || t >= 40 ? 1 : 0.27)
    );
  });
}
for (let at of [2.17, 4.8, 15, 25.5, 28.5, 34.5, 40]) {
  let y = 0;
  sound(at - 0.42, 0.96, 0, 0.14, (t, k) => {
    y += (rand() - y) * (0.015 + 0.08 * k);
    return y * Math.sin(Math.PI * k) ** 3;
  });
}
const pulse = (at, pan, v) =>
  sound(
    at,
    0.23,
    pan,
    v,
    (t, k) =>
      Math.min(1, t * 1200) *
      (Math.exp(-t * 135) * rand() * 0.69 +
        Math.sin(6.283 * (690 * t - 2100 * t * t)) * Math.exp(-t * 49) * 0.43 +
        Math.sin(6.283 * 1290 * t) * Math.exp(-t * 27) * 0.18),
  );
for (let j = 0; j <= 7; j++)
  pulse(when(j) + 0.035, Math.min(1, (row(j, when(j)).x - 1020) / 990), 0.21);
for (let [a, b, origin] of [
  [4.8, 15, 10],
  [25.5, 34.5, 10],
  [34.5, 40, 39.7],
])
  for (let i = -60; i < 18; i++) {
    const t = origin + (-3.56 - i) * 0.625;
    if (t >= a && t < b)
      pulse(
        t,
        Math.cos(car(i, t - origin).a) * 0.85,
        t > 28.5 && t < 34.5 ? 0.185 : 0.065,
      );
  }
pulse(9.98, 0, 0.19);
write("fx.f32", Buffer.from(mix.buffer));
run("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  "score.wav",
  "-f",
  "f32le",
  "-ar",
  "48000",
  "-ac",
  "2",
  "-i",
  "fx.f32",
  "-filter_complex",
  "[0:a]afade=t=out:st=44.1:d=0.9[score];[score][1:a]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.8:LRA=11,aresample=48000,volume=-1.25dB[a]",
  "-map",
  "[a]",
  "mix.wav",
]);
