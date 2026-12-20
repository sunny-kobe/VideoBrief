import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const read = (f) => fs.readFileSync(f),
  data = read('decoded.raw'),
  samples = new Float32Array(data.buffer, data.byteOffset, data.byteLength / 4),
  sr = 48000;
const notes = JSON.parse(read('notes.json'));
const scenes = JSON.parse(read('cues.json'));
let err = 0;
function mag(t, f) {
  let x = 0,
    y = 0,
    n = 8640,
    o = Math.round(t * sr) + 1100;
  for (let i = 0; i < n; i++) {
    let v = samples[o + i] * (1 - Math.cos((i * Math.PI * 2) / n)),
      a = (Math.PI * 2 * f * i) / sr;
    x += v * Math.cos(a);
    y += v * Math.sin(a);
  }
  return Math.hypot(x, y) / n;
}
let sound = [];
for (let { t, mode, voices, step } of notes) {
  let freq =
    mode === 'ordinary'
      ? 349.228231433 * Math.pow(2, (step - 6) / 12)
      : voices.reduce((a, b) => (a[1] > b[1] ? a : b))[0];
  let m = mag(t, freq);
  if (m < 0.04) err++;
  sound.push([t, Math.round(freq * 10) / 10, m.toFixed(3)]);
}
assert.equal(err, 0);
function similarity(t1, t2) {
  let a = 0,
    b = 0,
    c = 0;
  for (let i = 0; i < sr * 0.42; i++) {
    const v = samples[t1 * sr + i],
      u = samples[t2 * sr + i];
    a += v * v;
    b += u * u;
    c += v * u;
  }
  return c / Math.sqrt(a * b);
}
const corr = similarity(15, 16.5);
assert(corr > 0.97);
assert(Math.abs(samples.length / sr - 58) < 0.035);
assert(
  scenes.every(
    ([a, b, c], i) => b > a && (!i || a >= scenes[i - 1][1]) && b <= 58,
  ),
);
const report = {
  sampleOnly: true,
  sha256: createHash('sha256').update(read('听见一座楼梯.mp4')).digest('hex'),
  seconds: samples.length / sr,
  expectedNoteAttacks: notes.length,
  weakOrMissingDominants: err,
  isolatedPairCorrelation: corr,
  ordinaryJump: sound.filter(([t]) => t === 38.75 || t === 39),
  captions: scenes.length,
};
console.log(report);
fs.writeFileSync('sound-check.json', JSON.stringify(report, null, 2));
