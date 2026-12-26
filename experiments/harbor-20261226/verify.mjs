import { execFileSync as run } from "node:child_process";
process.chdir(import.meta.dirname);
const file = "逆行的堵车-试映.mp4";
const frames = run(
  "ffmpeg",
  [
    "-v",
    "error",
    "-ss",
    "29",
    "-t",
    "4.9",
    "-i",
    file,
    "-an",
    "-vf",
    "crop=1040:1040:46:20,scale=260:260",
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "-",
  ],
  { maxBuffer: 40000000 },
);
const step = 260 * 260 * 3;
let angles = [],
  deltas = [];
for (let a = 0; a < frames.length; a += step) {
  let X = 0,
    Y = 0,
    n = 0,
    delta = 0;
  for (let i = 0; i < 260 * 260; i++) {
    let x = (i % 260) - 130,
      y = Math.floor(i / 260) - 130;
    const j = a + 3 * i,
      r = frames[j],
      b = frames[j + 2];
    if (Math.abs(Math.hypot(x, y) - 103) > 8) continue;
    if (r - b > 50 && r > 100) {
      X += x;
      Y += y;
      n++;
    }
    if (a) delta += Math.abs(r - frames[j - step]);
  }
  if (!n) throw Error("missing light");
  angles.push((Math.atan2(Y, X) * 180) / Math.PI);
  if (a) deltas.push(delta);
}
console.log({
  frames: angles.length,
  firstAngle: angles.at(0),
  lastAngle: angles.at(-1),
  minChange: Math.min(...deltas),
  at1s: angles.filter((x, i) => i % 30 === 0),
});
if (
  angles.length !== 147 ||
  Math.min(...deltas) === 0 ||
  angles.at(-1) - angles[0] < 50
)
  throw Error("no motion");
