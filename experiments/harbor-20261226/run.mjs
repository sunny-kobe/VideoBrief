import { chromium } from "playwright-core";
import {
  readFileSync as read,
  writeFileSync as write,
  existsSync,
} from "node:fs";
import { spawn, execFileSync as exec } from "node:child_process";
import { once } from "node:events";
process.chdir(import.meta.dirname);
const mode = process.argv[2] || "stills";
import { row, car, C } from "./traffic.mjs";
const src =
  read("traffic.mjs", "utf8").replace(/^export .*/m, "") +
  read("film.js", "utf8");
let minStep = 1e6,
  gap = 1e6,
  rowgap = 1e6;
for (let f = 0; f < 1350; f++) {
  const t = f / 30;
  for (let i = -11; i < 11; i++) {
    let a = car(i, t);
    minStep = Math.min(minStep, car(i, t + 1 / 30).s - a.s);
    gap = Math.min(gap, car(i + 1, t).s - a.s);
    if (Math.abs(car(i + 22, t).s - a.s - C) > 1e-7) throw Error("seam");
  }
  if (t >= 15 && t < 25.5)
    for (let j = 0; j < 10; j++)
      rowgap = Math.min(rowgap, row(j, t).x - row(j + 1, t).x);
}
if (minStep <= 0 || gap < 56 || rowgap < 129) throw Error("collision");
console.log({
  minStep,
  gap,
  rowgap,
  tagAt10: [-2, -1, 0, 1, 2].map((i) => car(i, 0).brake),
  tagAt14: [-2, -1, 0, 1, 2].map((i) => car(i, 4).brake),
});
for (let i = -2; i <= 2; i++) {
  if (car(i, 0).brake < 0.5 || car(i, 4).brake >= 0.5)
    throw Error("标记车亮灯状态不符");
}
const pics = Object.fromEntries(
  ["bay", "jam", "clear"].map((n) => [
    n,
    "data:image/png;base64," + read(n + ".png").toString("base64"),
  ]),
);
const init = `async function init(pics){for(const [n,url] of Object.entries(pics)){let im=new Image();im.src=url;await im.decode();plate[n]=im}await document.fonts.ready;build()}`;
if (mode === "html") {
  const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>逆行的堵车 · 观察台</title><style>*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#051225;color:#e2f0fc;font:16px system-ui;display:grid;place-content:center}main{width:min(96vw,1200px,max(345px, calc((100svh - 208px)*1.77)))}canvas{width:100%;display:block}nav,header{display:flex;align-items:center;flex-wrap:wrap;gap:9px;padding:12px 0}header{justify-content:space-between}small{color:#92aec4}button{font:inherit;color:inherit;background:#122942;border:1px solid #35516a;border-radius:6px;padding:9px 14px;cursor:pointer}button[aria-pressed=true]{background:#ffd062;color:#122136}input{accent-color:#ffd062;width:100%;margin:14px 0}output{font-variant-numeric:tabular-nums;margin-left:auto}p{margin:6px 0 18px;line-height:1.7}@media(max-width:600px){body{font-size:14px}button{padding:7px}}</style><main><header><strong>逆行的堵车　/　观察台</strong><small>日常有因　·　环路示意，非实测</small></header><canvas width="1920" height="1080"></canvas><input aria-label="时间" type="range" min="-4" max="10" step=".01" value="0"><nav><button id="pause">播放</button><button id="reset">回到标记时刻</button><button id="tag" aria-pressed="true">标记五辆车</button><button id="lights" aria-pressed="false">只留刹车灯</button><button id="slow" aria-pressed="false">慢放</button><output></output></nav><p>从 0 秒拖到 4 秒。五辆黄车的灯都灭了，红光还在吗？切到「只留刹车灯」再看。</p></main><script>${src}\n${init}\nconst q=s=>document.querySelector(s);let t=0,running=false,previous=0;const on=b=>q(b).ariaPressed==='true';function play(x){running=x;q('#pause').textContent=x?'暂停':'播放'}q('#pause').onclick=()=>{if(t>=10)t=0;play(!running)};q('#reset').onclick=()=>{t=0;q('#tag').ariaPressed='true';q('#lights').ariaPressed='false';play(false)};q('input').oninput=e=>{t=Number(e.target.value);play(false)};for(const b of ['#tag','#lights','#slow'])q(b).onclick=()=>{q(b).ariaPressed=String(!on(b));if(b==='#tag'&&on(b))q('#lights').ariaPressed='false';if(b==='#lights')q('#tag').ariaPressed=String(!on(b))};function tick(now){if(previous&&running)t+=Math.min(.1,(now-previous)/1000)*(on('#slow')?.33:1);if(t>=10){play(false);t=10}previous=now;q('input').value=t;q('output').textContent=t.toFixed(2)+' 秒';ring(t+10,false,on('#lights')?'lights':on('#tag')?'tag':'natural');requestAnimationFrame(tick)}init({bay:'${pics.bay}'}).then(()=>requestAnimationFrame(tick))</script></html>`;
  write("观察台.html", html);
  process.exit(0);
}
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-background-networking", "--disable-sync", "--disable-gpu"],
});
try {
  const ctx = await browser.newContext({ offline: true });
  const pg = await ctx.newPage();
  pg.on("pageerror", (e) => console.error(e));
  await pg.setContent(
    '<meta charset="utf-8"><canvas width="1920" height="1080"></canvas>',
  );
  await pg.addScriptTag({ content: src + "\n" + init });
  await pg.evaluate(async (p) => await init(p), pics);
  const frame = async (t, b = false) =>
    Buffer.from(
      await pg.evaluate(
        ([t, b]) => {
          draw(t, b);
          return canvas.toDataURL("image/jpeg", 0.966).split(",")[1];
        },
        [t, b],
      ),
      "base64",
    );
  if (mode === "covers") {
    for (const [name, w, h] of [
      ["横版", 1920, 1080],
      ["四三", 1440, 1080],
      ["竖封", 1080, 1440],
    ]) {
      const data = await pg.evaluate(
        ([w, h]) => {
          canvas.width = w;
          canvas.height = h;
          const portrait = h > w;
          const scale = portrait ? 0.96 : w === 1440 ? 0.81 : 1;
          const x = portrait ? 540 : w === 1440 ? 458 : 566;
          const y = portrait ? 831 : 540;
          box(0, 0, w, h, ink);
          g.save();
          g.translate(x, y);
          g.scale(scale, scale);
          g.translate(-566, -540);
          ring(12.55, false, "cover");
          if (scale < 1) {
            box(0, 0, W, 68, grad(0, 0, 0, 68, ink, ink + "00"));
            box(0, H - 55, W, 55, grad(0, H - 55, 0, H, ink + "00", ink));
          }
          g.restore();
          if (portrait) {
            label("谁在倒车？", 540, 206, 163, gold);
          } else {
            const center = w === 1440 ? 1150 : 1458;
            label("谁在", center, 410, w === 1440 ? 155 : 190);
            label("倒车？", center + 20, 639, w === 1440 ? 166 : 204, gold);
          }
          return canvas.toDataURL("image/jpeg", 0.945).split(",")[1];
        },
        [w, h],
      );
      write(name + ".jpg", Buffer.from(data, "base64"));
    }
  } else if (mode === "stills") {
    for (let [j, t] of [
      1, 3.1, 6, 8, 10.3, 11.9, 13.95, 15.92, 17.5, 19.98, 21.6, 23.5, 26.9,
      29.1, 32.4, 36, 38.4, 43.2, 10.3, 13.95,
    ].entries())
      write(`s${String(j).padStart(2, "0")}.jpg`, await frame(t, j >= 18));
    exec("ffmpeg", [
      "-loglevel",
      "error",
      "-y",
      "-i",
      "s%02d.jpg",
      "-vf",
      "scale=416:234,tile=4x5:padding=3",
      "-frames:v",
      "1",
      "-q:v",
      "2",
      "board.jpg",
    ]);
  } else {
    let [start, dur] = mode === "preview" ? [9, 11] : [0, 45];
    let name = process.argv[3] + ".mp4";
    if (existsSync(name)) throw Error("换个版本号");
    const ff = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-n",
        "-framerate",
        "30",
        "-f",
        "image2pipe",
        "-c:v",
        "mjpeg",
        "-i",
        "pipe:0",
        "-ss",
        String(start),
        "-t",
        String(dur),
        "-i",
        "mix.wav",
        "-vf",
        "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-c:v",
        "libx264",
        "-crf",
        "16",
        "-preset",
        "fast",
        "-threads",
        "5",
        "-c:a",
        "aac",
        "-b:a",
        "224k",
        "-af",
        "alimiter=limit=0.55:attack=4:release=65:level=0:latency=1",
        "-ar",
        "48000",
        "-movflags",
        "+faststart",
        name,
      ],
      { stdio: ["pipe", "ignore", "inherit"], timeout: 300000 },
    );
    const done = once(ff, "close");
    try {
      for (let f = 0; f < dur * 30; f++) {
        if (ff.exitCode !== null) throw Error("编码失败");
        if (!ff.stdin.write(await frame(start + f / 30)))
          await once(ff.stdin, "drain");
      }
    } finally {
      ff.stdin.end();
    }
    if ((await done)[0]) throw Error("FFmpeg");
    exec("ffmpeg", ["-v", "error", "-xerror", "-i", name, "-f", "null", "-"]);
    console.log(name, dur * 30, "frames decoded");
  }
  await ctx.close();
} finally {
  await browser.close();
  console.log("renderer closed", !browser.isConnected());
}
