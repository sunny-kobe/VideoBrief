const ink = "#061326",
  white = "#fff7e5",
  gold = "#ffcf52",
  red = "#ff6b5e",
  cyan = "#9adff5";
const plate = {},
  canvas = document.querySelector("canvas"),
  g = canvas.getContext("2d", { alpha: false });
let seed = 42;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function box(x, y, w, h, c, r = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function line(x, y, X, Y, c, w) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(X, Y);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
function disk(x, y, r, c) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
function glow(x, y, r, c, stretch = 1) {
  g.save();
  g.translate(x, y);
  g.scale(stretch, 1);
  const b = g.createRadialGradient(0, 0, 0, 0, 0, r);
  b.addColorStop(0, c);
  b.addColorStop(1, c.slice(0, 7) + "00");
  disk(0, 0, r, b);
  g.restore();
}
function grad(x, y, X, Y, ...colors) {
  let v = g.createLinearGradient(x, y, X, Y);
  colors.forEach((c, i) => v.addColorStop(i / (colors.length - 1), c));
  return v;
}
function arc(r, a, b, c, w, rev = false) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.arc(0, 0, r, a, b, rev);
  g.stroke();
}
function local(x, y, a, cb) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  cb();
  g.restore();
}
function polar(r, a, cb) {
  local(r * cos(a), r * sin(a), a - PI / 2, cb);
}
function label(
  txt,
  x,
  y,
  size,
  c = white,
  align = "center",
  font = "Songti SC",
) {
  g.save();
  g.font = `900 ${size}px "${font}","PingFang SC",sans-serif`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.shadowColor = "#00091e";
  g.shadowBlur = 14;
  g.shadowOffsetY = 4;
  g.lineWidth = size * 0.048;
  g.strokeStyle = "#071221bb";
  g.lineJoin = "round";
  g.strokeText(txt, x, y);
  g.fillStyle = c;
  g.fillText(txt, x, y);
  g.restore();
}
function arrow(x, y, a, c, l = 35, w = 6) {
  local(x, y, a, () => {
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-l, -l * 0.68);
    g.lineTo(0, 0);
    g.lineTo(-l, l * 0.68);
    g.stroke();
  });
}
const flecks = Array.from({ length: 420 }, () => [rnd() * W, rnd() * H, rnd()]);
function rain(t, alpha) {
  g.save();
  g.globalAlpha *= alpha;
  for (let [x, y, h] of flecks) {
    let Y = ((y + t * (300 + 410 * h)) % 1150) - 30,
      X = (x - t * (50 + 66 * h) + 6000) % 2000;
    line(X, Y, X - 2 * h, Y + 12 * h, "#c7eaff45", 1.6 * h + 0.3);
  }
  g.restore();
}
function body(yellow, kind) {
  const base = yellow
      ? "#ffba0e"
      : ["#a4bfd1", "#dee5df", "#71a1bf", "#d5eff8"][kind % 4],
    dark = yellow ? "#c46b09" : "#577086",
    light = yellow ? "#fff288" : "#f9ffff";
  box(-28, -12, 56, 29, "#020913bd", 7);
  for (let sign of [-1, 1]) {
    box(-20, sign * 13 - 2, 10, 4, "#00050f", 1);
    box(13, sign * 13 - 2, 10, 4, "#00050f", 1);
  }
  box(-27, -13, 54, 26, grad(0, -13, 0, 13, light, base, base, dark), 6);
  box(-19, -11, 35, 22, "#102537", 5);
  box(
    -18,
    -9,
    33,
    18,
    grad(-18, 0, 15, 6, "#0a1729", "#49789a", "#18293d", "#426788"),
    4,
  );
  box(-13, -10, 21, 20, grad(0, -12, 0, 12, light, base, base, dark), 3);
  box(-12, -9, 18, 1.1, light);
  line(10, -9, 14, -6, "#abdcff", 1);
  line(-22, -11, -22, 11, dark, 0.65);
  box(17, -9, 7, 18, base, 2);
  box(18, -9, 6, 1, light);
  for (let s of [-1, 1]) {
    box(8, s * 14 - 1.4, 4, 2.8, base, 1);
    box(24, s * 8 - 2, 3, 4, "#fffde1", 1);
    box(-27, s * 8 - 2, 2.7, 4, "#b13635", 1);
  }
}
function vehicle(x, y, a, z, yellow, kind, brake, fade = 1) {
  local(x, y, a, () => {
    g.scale(z, z);
    g.save();
    g.globalAlpha *= fade;
    const beam = grad(
      24,
      0,
      brake > 0 ? 50 : 91,
      0,
      "#fffbd99c",
      "#ceefff2c",
      "#aee2ff00",
    );
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(25, -10);
    g.lineTo(86, -26);
    g.lineTo(86, 26);
    g.lineTo(25, 10);
    g.fill();
    if (yellow) glow(0, 0, 33, "#ffb800b3", 1.5);
    body(yellow, kind);
    g.restore();
    if (brake > 0) {
      g.save();
      g.globalAlpha *= brake;
      g.globalCompositeOperation = "lighter";
      glow(-30, 0, 36, "#ff0a0aee", 1.42);
      for (let s of [-1, 1]) {
        glow(-27, 8 * s, 14, "#ff0700");
        box(-28, s * 8 - 3.1, 4, 6.2, "#ffae8a", 1);
        glow(-39, s * 8, 5, "#fa130bcc", 3.6);
      }
      g.restore();
    }
  });
}
let deck;
function build() {
  deck = document.createElement("canvas");
  deck.width = W;
  deck.height = H;
  let ctx = deck.getContext("2d");
  g.drawImage(plate.bay, 0, 0, W, H);
  box(0, 0, W, H, grad(710, 0, 1900, 0, "#0314280d", "#020d21e5", "#031122c0"));
  local(566, 540, 0, () => {
    for (let [r, c, w, y] of [
      [R, "#02081688", 103, 23],
      [R, "#041326", 101, 10],
      [R, "#49637b", 98, 3],
      [R, "#9bbac4", 95, 0],
      [R, "#122639", 90, 0],
      [R, "#2c4050", 80, 0],
      [R, "#223143", 68, 0],
      [R + 33, "#bfced0", 1.7, 0],
      [R - 33, "#bfced0", 1.7, 0],
    ])
      local(0, y, 0, () => arc(r, 0, TAU, c, w));
    for (let i = 0; i < 3600; i++) {
      const a = rnd() * TAU;
      arc(
        R + 78 * (rnd() - 0.5),
        a,
        a + 0.018 * rnd(),
        i % 2 ? "#addef315" : "#00152d26",
        rnd() * 2,
      );
    }
    for (let i = 0; i < 96; i++) {
      const a = (i * TAU) / 96;
      polar(R, a, () => {
        line(0, -46, 0, -40, "#051428", 2);
        line(0, 40, 0, 46, "#051428", 2);
        if (i % 4 === 0) {
          glow(0, -44, 57, "#ffa13368");
          disk(0, -44, 3.2, "#ffd486");
          disk(0, -44, 1.8, "#ffffdd");
          line(0, -39, 0, 39, "#13182e60", 1.5);
        }
      });
    }
  });
  ctx.drawImage(canvas, 0, 0);
}
function lighthouse(t) {
  local(536, 511, t * 0.48, () => {
    g.fillStyle = grad(0, 0, 345, 0, "#ffcd8059", "#ffdd8330", "#ffdd8300");
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(345, -61);
    g.lineTo(345, 61);
    g.fill();
  });
  glow(536, 511, 46, "#ffc56b99");
  disk(536, 511, 4.5, white);
  for (let i = 0; i < 12; i++) {
    let w = 8 + 5 * sin(t * 4 + i * 4);
    line(538 - w, 597 + 3 * i, 538 + w, 597 + 3 * i, "#ffc07475", 1.7);
  }
}
function title(t, a, b, l1, l2, col = white, sz = 93) {
  g.save();
  let u = win(t, a, b);
  g.globalAlpha *= u;
  let y = 550 + (1 - u) * 10;
  label(l1, 1452, y - 72, sz, white);
  label(l2, 1452, y + 59, sz, col);
  g.restore();
}
function ring(t, alt = false, layer = "film") {
  const replay = t >= 34.5,
    clock = replay ? t - 34.5 - 5.2 : t - 10,
    tag =
      layer === "cover" ||
      layer === "tag" ||
      (layer === "film" && !replay && t >= 9.95 && t < 15),
    only =
      layer === "lights" ? 1 : layer === "film" ? win(t, 28.25, 34.5, 0.68) : 0;
  g.drawImage(deck, 0, 0);
  lighthouse(t);
  if (only) {
    g.save();
    g.globalAlpha = only;
    box(0, 0, W, H, "#030e1fdd");
    g.restore();
  }
  local(566, 540, 0, () => {
    const a0 = PI / 2 + (wave * clock) / R;
    if (layer === "film" && (alt || (t > 26 && t < 34.5))) {
      g.save();
      g.globalAlpha = alt ? 1 : win(t, 26, 34.5, 0.6);
      let a = a0 + 0.58;
      arc(R - 81, a - 0.98, a, red, 6);
      polar(R - 81, a, () => arrow(0, 0, PI, red, 20, 6));
      if (only < 1) {
        g.globalAlpha *= 1 - only;
        let b = car(2, clock).a;
        arc(R + 73, b + 0.94, b, gold, 5, true);
        polar(R + 73, b, () => arrow(0, 0, 0, gold, 20, 6));
      }
      g.restore();
    }
    for (let i = -11; i < 11; i++) {
      const { a, brake } = car(i, clock),
        on = tag && abs(i) <= 2;
      vehicle(
        R * cos(a),
        R * sin(a),
        a - PI / 2,
        1.03,
        on,
        i + 12,
        brake,
        1 - only,
      );
      if (on)
        polar(R + 67, a, () => {
          disk(0, 0, 9, gold);
          glow(0, 0, 23, "#ffba154f");
        });
    }
  });
  rain(t, 0.34 * (1 - only));
  if (layer === "cover") return;
  if (layer !== "film") {
    const marked = [-2, -1, 0, 1, 2].filter(
      (i) => car(i, clock).brake >= 0.5,
    ).length;
    const braking = Array.from(
      { length: 22 },
      (_, i) => car(i - 11, clock).brake >= 0.5,
    ).filter(Boolean).length;
    label(tag ? "五辆黄车中" : "全部车辆中", 1450, 350, 68);
    label(
      (tag ? marked : braking) + " / " + (tag ? "5" : "22"),
      1450,
      515,
      155,
      tag ? gold : red,
      "center",
      "Georgia",
    );
    label("辆亮着刹车灯", 1450, 663, 69);
    for (let i = 0; i < 5 && tag; i++) {
      disk(1290 + 80 * i, 784, 18, gold);
      disk(1290 + 80 * i, 784, 13, car(i - 2, clock).brake >= 0.5 ? red : ink);
    }
    return;
  }
  title(t, 4.8, 7.25, "先看车，", "再看红光。", red);
  title(t, 7.25, 9.95, "谁在", "倒车？", white, 105);
  title(t, 9.95, 12.94, "请盯住", "五辆黄车。", gold, 100);
  title(t, 12.94, 15, "它们开走了，", "怎么还在堵？", white, 90);
  title(t, 25.5, 28.5, "一辆辆车，", "往前开。", gold);
  title(t, 28.5, 31.4, "只看", "刹车灯。", red, 108);
  title(t, 31.4, 34.5, "堵住的地方，", "却在往后退。", red, 91);
  title(t, 34.5, 37.4, "再看一遍。", "谁在倒车？", white, 99);
  title(t, 37.4, 40, "没有车倒退。", "减速在往后传。", gold, 85);
}
function straight(t) {
  g.drawImage(plate.bay, 0, 0, W, H);
  box(0, 0, W, H, "#031129ba");
  rain(t, 0.6);
  box(0, 397, W, 351, "#020b19aa");
  box(
    0,
    377,
    W,
    334,
    grad(0, 377, 0, 711, "#42546a", "#172536", "#263a4d", "#122235", "#34475a"),
  );
  for (let [y, w, c] of [
    [376, 12, "#85a6b6"],
    [394, 5, "#081830"],
    [431, 4, "#bccacc"],
    [661, 4, "#bccacc"],
    [696, 6, "#081830"],
    [709, 13, "#85a6b6"],
  ])
    line(0, y, W, y, c, w);
  for (let i = 0; i < 26; i++)
    for (let y of [377, 709]) {
      let x = 25 + i * 78;
      box(x, y - 9, 14, 18, "#16293b", 2);
      if (i % 5 === 0) {
        glow(x, y, 135, "#ffab3661");
        disk(x + 6, y, 6, "#ffdd81");
      }
    }
  for (let i = 0; i < 420; i++) {
    let [x, y, h] = flecks[i];
    line(x, 433 + y * 0.21, x + 160 * h, 433 + y * 0.21, "#a4dcf618", 1.2 * h);
  }
  for (let i = 0; i < 11; i++) {
    let { x, brake, age } = row(i, t);
    if (x < -240 || x > 2170) continue;
    vehicle(x, 543, 0, 2.64, i === 0, i, brake);
    if (i < 9 && age > 0 && age < 1.25) {
      g.save();
      g.globalAlpha = win(age, 0, 1.25, 0.14);
      let a = x - 69;
      line(a, 467, a, 331, red, 3);
      disk(a, 467, 6, red);
      glow(a, 315, 46, "#ff150094");
      disk(a, 315, 17, red);
      disk(a, 315, 8, white);
      g.restore();
    }
  }
  for (let [a, b, m, c] of [
    [15, 17.05, "黄车慢下来。", gold],
    [17.05, 19.45, "车距一缩，后车也踩刹车。", white],
    [19.45, 22.5, "猜猜，下一盏灯在哪边亮？", white],
    [22.5, 25.5, "前面松了，后面还在踩。", white],
  ]) {
    g.save();
    g.globalAlpha = win(t, a, b, 0.16);
    label(m, 960, 172, 86, c);
    g.restore();
  }
  if (t >= 22.5) {
    g.save();
    g.globalAlpha = win(t, 22.5, 25.5, 0.4);
    line(600, 830, 1320, 830, gold, 6);
    arrow(1320, 830, 0, gold);
    label("车", 515, 830, 68, gold);
    line(1320, 960, 600, 960, red, 6);
    arrow(600, 960, PI, red);
    label("刹车", 1440, 960, 68, red);
    g.restore();
  }
}
function cabin(t) {
  let jam = t < 2.17,
    late = t >= 40,
    age = late ? t - 40 : jam ? t : t - 2.17;
  const z = jam ? 1.055 - 0.055 * S(age, 0, 1.2) : 1 + age * 0.009;
  local(1110, 456 + sin(4 * t) * 1.4, 0, () => {
    g.scale(z, z);
    g.drawImage(jam ? plate.jam : plate.clear, -1110, -456, W, H);
  });
  glow(278, 355, 44 + 13 * sin(t * 3), "#ffbb4d70");
  if (jam) {
    for (let x of [780, 1153])
      glow(x, 743, 115 + 24 * sin(t * 2), "#ff100066", 1.3);
  }
  g.save();
  g.beginPath();
  g.rect(0, 0, W, 810);
  g.clip();
  rain(t, 0.49);
  g.restore();
  box(0, 780, W, 300, grad(0, 780, 0, 1080, "#03112600", "#03091581"));
  let msg = jam
    ? "刚才还堵得死死的。"
    : late
      ? age < 2.15
        ? "有时候，堵车没消失。"
        : "它只是刚好经过了你。"
      : "前面怎么什么都没有？";
  label(msg, 960, 932, jam ? 82 : 75);
  if (t > 44.45) {
    g.save();
    g.globalAlpha = S(t, 44.45, 45);
    box(0, 0, W, H, ink);
    g.restore();
  }
}
function draw(t, alt = false) {
  if (t < 4.8 || t >= 40) cabin(t);
  else if (t < 15 || t >= 25.5) ring(t, alt);
  else straight(t);
}
