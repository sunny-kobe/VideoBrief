const C = document.querySelector('canvas'),
  g = C.getContext('2d', { alpha: false }),
  W = 1920,
  H = 1080,
  PI = Math.PI,
  T = PI * 2,
  { sin, cos, exp, sqrt, floor, abs, min, max, pow } = Math,
  cl = (x) => min(1, max(0, x)),
  s = (x) => cl(x) ** 2 * (3 - 2 * cl(x)),
  mix = (a, b, u) => a + (b - a) * u,
  frac = (x) => x - floor(x),
  mod = (v, m) => v - m * floor(v / m),
  ease = (a, b, t) => s((t - a) / (b - a));
let moon = new Image(),
  stars = [],
  time = 0,
  option = 0,
  seed = 771;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 510; i++)
  stars.push([rand() * W, rand() * H, rand(), rand() * T]);
const ink = '#071927',
  gold = '#ffcc74',
  cream = '#fff5cd',
  frost = '#99f7ff',
  dark = '#04121f';
const save = () => g.save(),
  restore = () => g.restore(),
  move = (x, y) => g.translate(x, y),
  scale = (a, b = a) => g.scale(a, b),
  rot = (a) => g.rotate(a),
  alpha = (a) => {
    g.globalAlpha *= cl(a);
  };
const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  },
  pt = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, T);
    g.fill();
  },
  line = (x, y, a, b, c, w = 1) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(a, b);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  };
function path(d, c, l, w = 1) {
  let p = new Path2D(d);
  if (c) {
    g.fillStyle = c;
    g.fill(p);
  }
  if (l) {
    g.strokeStyle = l;
    g.lineWidth = w;
    g.stroke(p);
  }
}
function ring(x, y, r, c, w = 1, start = 0, end = T) {
  g.beginPath();
  g.arc(x, y, r, start, end);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
function grad(y, a, b, z) {
  const q = g.createLinearGradient(0, y, 0, z);
  q.addColorStop(0, a);
  q.addColorStop(1, b);
  return q;
}
function glow(x, y, r, c, k = 1) {
  save();
  alpha(k);
  g.globalCompositeOperation = 'lighter';
  let q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, c);
  q.addColorStop(0.25, c + '60');
  q.addColorStop(1, c + '00');
  rect(x - r, y - r, r * 2, r * 2, q);
  restore();
}
function text(
  str,
  x,
  y,
  size,
  color = cream,
  w = 600,
  face = 'PingFang SC',
  align = 'center',
  shade = false,
) {
  save();
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.font = `${w} ${size}px "${face}", "Songti SC", sans-serif`;
  if (shade) {
    g.lineWidth = 5;
    g.strokeStyle = '#051427ad';
    g.shadowColor = '#020e18';
    g.shadowBlur = 13;
    g.shadowOffsetY = 4;
    g.strokeText(str, x, y);
    g.shadowBlur = 6;
  }
  g.fillText(str, x, y);
  restore();
}
function spark(x, y, r, c) {
  save();
  move(x, y);
  scale(r);
  path('M-1 0 Q0 -.025 0 -1.5 Q.02 -.05 1 0 Q.06 .04 0 1.5 Q-.06 .1 -1 0', c);
  restore();
}
function sky(t, night = 0, z = 1, shift = 0) {
  rect(0, 0, W, H, dark);
  save();
  if (t >= 42) {
    g.globalAlpha = 0.71 * ease(42, 48, t);
    g.drawImage(moon, 0, 575, 1672, 366, 0, 660, W, 420);
    g.globalAlpha = 1;
    rect(0, 658, W, 309, grad(658, dark, dark + '00', 967));
  } else {
    g.globalAlpha = 1 - 0.92 * night;
    g.drawImage(moon, 960 - 960 * z + shift, 540 - 540 * z, 1920 * z, 1080 * z);
  }
  restore();
  rect(0, 724, 1920, 360, grad(724, '#04162600', '#03111fce', 1080));
  if (night > 0.05) glow(1030, 435, 790, '#0a434c', 0.68 * night);
  for (let i = 0; i < stars.length; i++) {
    let [x, y, a, b] = stars[i];
    x = mod(x + sin(t * 0.35 + b) * 23 + t * (2 + 8 * a), W);
    y = mod(y - (2 + 14 * a) * t, H);
    save();
    alpha(
      (0.16 + 0.55 * a) *
        (0.65 + 0.35 * cos(t * 2.5 + b)) *
        (i < 95 ? 1 : night + 0.32),
    );
    let c = i < 95 ? gold : '#dcfaff';
    pt(x, y, 0.6 + 1.6 * a, c);
    if (i % 23 === 0) spark(x, y, 4 + 6 * a, c);
    if (i < 22) glow(x, y, 18 * a + 2, gold, 0.42);
    restore();
  }
}
// Ink silhouettes: gait is tied to each attack, the silk tails lag the shoulders.
function traveler(t, q, hop = true) {
  let phase = frac(q),
    r = sin(PI * phase),
    k = hop ? 1 : 0;
  save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (let j = 0; j < 2; j++) {
    let a = mod(q + j, 2),
      front = a < 1,
      foot = front ? -a : (a - 2) * -1;
    if (!front) foot = a - 1;
    let f = front ? -a : -1 + s(a - 1) + 0.46 * sin((a - 1) * PI),
      lift = front ? 0 : sin((a - 1) * PI) * 44;
    let x = f * 53 * k + (j ? 10 : -10) * (1 - k),
      y = -f * 28 * k - lift * k;
    let col = j ? '#081421' : '#1b3040';
    let kneeX = x * 0.48 + 14 + lift * 0.44,
      kneeY = -35 + y * 0.5;
    path(
      `M-7 -75 Q${kneeX - 6} ${kneeY - 8} ${kneeX} ${kneeY} L${x - 3} ${y - 8}`,
      null,
      col,
      15,
    );
    path(`M${x - 4} ${y - 12} l14 7 l5 -1 q5 7 -3 7 h-22z`, col);
  }
  move(0, -8 * r * k - 2 * sin(t * 3));
  rot(0.1 + 0.028 * cos(q * T));
  for (let j = 0; j < 2; j++) {
    let l = j ? 190 : 135,
      top = [],
      bot = [];
    for (let i = 0; i <= l; i += 5) {
      let u = i / l,
        v =
          -137 +
          (15 + 12 * j) * u +
          sin(7 * u - t * 5 + j) * 17 * u +
          u * 16 * sin(t * 3.5 - 4 * u) +
          u * 12 * j;
      top.push(`${-i} ${v}`);
      bot.unshift(`${-i} ${v + (j ? 15 : 12) * (1 - u * 0.93)}`);
    }
    path(
      'M' + top.join(' L') + ' L' + bot.join(' L') + 'Z',
      j ? '#eb452b' : '#9d2330',
      j ? '#ff9451' : '#e44832',
      1,
    );
  }
  path(
    'M-10 -136 Q-26 -127 -31 -101 Q-36 -79 -62 -60 Q-29 -49 -3 -58 L20 -57 Q24 -100 9 -131Z',
    '#091b29',
    '#e1b87b',
    1.2,
  );
  path('M-14 -129 Q-29 -79 -52 -65 Q-34 -61 -23 -75 L-4 -123Z', '#1c3847');
  path('M-2 -120 Q10 -87 43 -110', null, ink, 17);
  pt(44, -110, 7, ink);
  path('M-14 -118 Q-23 -92 -43 -92', null, '#0b1a27', 13);
  path(
    'M-15 -137 C-35 -155 -23 -181 0 -183 Q23 -182 23 -165 L28 -154 L23 -152 Q23 -134 10 -135 L8 -124 L-11 -124Z',
    '#091822',
    '#ffdc95',
    1.4,
  );
  pt(-13, -181, 13, '#071722');
  path('M-19 -172 Q-40 -140 -55 -159 Q-46 -138 -24 -146 L-14 -156', '#061423');
  path(
    'M-19 -135 L13 -136 L16 -125 L-17 -122 L-25 -127Z',
    '#e03f2b',
    '#ff9454',
    1.6,
  );
  line(-26, -172, 4, -180, '#db6937', 2.4);
  move(45, -110);
  rot(-0.11 + 0.23 * sin(t * 6.27));
  line(0, 0, 0, 18, ink, 2.5);
  glow(0, 34, 68, '#ffa524', 0.68);
  path('M-11 17 Q-22 32 -10 48 L10 48 Q22 32 11 17Z', '#ffbd42', '#ab6316', 2);
  glow(0, 32, 22, '#ffe990');
  rect(-10, 14, 20, 4, ink);
  rect(-10, 48, 20, 4, ink);
  line(0, 52, -1, 63, '#d53d29', 3);
  restore();
}
function slab(x, y, w, lit, special) {
  save();
  move(x, y);
  scale(w / 100);
  let height = 26;
  path(
    'M-49 0 H50 V24 L-49 24Z',
    grad(0, lit > 0.12 ? '#bb784e' : '#275263', '#0b2533', 24),
    '#062034',
    1.3,
  );
  path(
    'M-49 1 L-28 -14 H68 L49 1Z',
    special ? '#f27842' : lit > 0.12 ? '#fff3ac' : '#94c6bf',
    cream,
    0.9,
  );
  path('M50 1 L68 -14 V10 L50 24Z', '#102839', '#183642');
  line(-49, 2, 49, 2, gold, 1.7);
  line(-45, 19, 44, 19, '#b18c5a', 0.75);
  for (let j = 0; j < 4; j++)
    line(-41 + j * 3, 5, -41 + j * 3, 15, '#e6b778', 0.7);
  if (special) {
    pt(0, 11, 5, gold);
    ring(0, 11, 8, gold, 0.8);
  }
  if (lit > 0) {
    glow(0, -5, 87, '#ffac37', lit * 0.9);
    rect(-49, 0, 99, 3, '#fff9d4');
  }
  restore();
}
function lantern(x, y, siz, t, hit = 0) {
  save();
  move(x, y);
  scale(siz);
  rot(0.07 * sin(t * 2 + x / 200));
  glow(0, 0, 144, '#ff5a17', 0.62 + 0.31 * hit);
  line(0, -99, 0, -60, gold, 2);
  pt(0, -95, 4, gold);
  path(
    'M-31 -54 C-75 -40 -74 42 -31 54 H31 C74 42 75 -40 31 -54Z',
    '#df3922',
    '#ffac52',
    2,
  );
  for (let j = -2; j <= 2; j++)
    path(`M${j * 11} -53 Q${j * 32} 0 ${j * 11} 53`, null, '#9b261f', 2);
  glow(0, 0, 73, '#ff6e09', 0.8);
  for (let k of [-1, 1]) {
    rect(-30, k * 55 - 5, 60, 10, ink);
    line(-30, k * 55, 30, k * 55, gold, 3);
  }
  pt(0, 66, 6, gold);
  for (let a = -5; a <= 5; a += 2)
    path(`M0 68 Q${a} 98 ${a + 4 * sin(t * 3)} 115`, null, '#ff5227', 2);
  restore();
}
function burst(x, y, age, amount = 1, c = gold) {
  if (age < 0 || age > 1.1) return;
  for (let i = 0; i < 19; i++) {
    let v = stars[30 + i],
      k = v[2],
      dx = cos(v[3]) * (55 + 120 * k) * age * amount,
      dy = -(30 + 125 * k) * age * amount + 42 * age * age;
    save();
    alpha((1 - age / 1.1) * 0.95);
    pt(x + dx, y + dy, 1 + 2.8 * k, c);
    if (i % 4 === 0) spark(x + dx, y + dy, 6, c);
    restore();
  }
}
function climb(t) {
  const q = t * 2,
    base = floor(q),
    f = frac(q),
    x = 503 + t * 57 + 38 * sin(t * 0.65),
    y = 700 - 17 * t;
  sky(t, 0, 1.08, -50 + 40 * cos(t * 0.21));
  const step = 115,
    rise = 54;
  for (let i = 0; i < 11; i++) {
    const [a, b, c, d] = stars[i + 75];
    save();
    alpha(0.32 + 0.5 * c);
    lantern(
      mod(a - 14 * t, 2020) - 50,
      mod(b - 11 * t, 1240) - 50,
      0.14 + c * 0.21,
      t,
    );
    restore();
  }
  for (let i = base - 11; i < base + 16; i++) {
    let X = x + (i - q) * step,
      Y = y - (i - q) * rise;
    if (X < -130 || X > 2050) continue;
    const active = q - i,
      vis = cl(1.3 - (i - q) / 10);
    save();
    alpha(vis);
    slab(X, Y, step - 4, active >= 0 ? exp(-active * 1.2) : 0, i % 12 === 0);
    if (i % 12 === 0) {
      line(X + 38, Y + 10, X + 38, Y + 122, '#fdb46f', 2);
      lantern(X + 38, Y + 172, 0.78, t, active >= 0 ? exp(-active) : 0);
    }
    if (active >= 0) burst(X, Y - 3, active * 0.5, 1);
    restore();
  }
  save();
  move(x, y - 6);
  scale(1.82);
  traveler(t, q);
  restore();
  if (t < 11.8) {
    save();
    alpha(ease(0, 0.2, t) * (1 - ease(11.35, 11.83, t)));
    text('第', 213, 163, 51, cream, 500, 'Songti SC');
    text(
      (base + 1 + '').padStart(2, '0'),
      326,
      157,
      120,
      cream,
      400,
      'Baskerville',
    );
    text('步', 435, 163, 51, cream, 500, 'Songti SC');
    line(188, 236, 460, 236, '#eed9a680', 2);
    for (let i = 0; i < 12; i++) {
      let a = 193 + i * 24;
      pt(a, 236, i === base % 12 ? 7 : 3, i <= base % 12 ? gold : '#7e9da7');
    }
    restore();
  }
}
function instrument(x, y, size, t, col, mag) {
  save();
  move(x, y);
  scale(size);
  glow(0, 0, 135, col, 0.19 + mag * 0.55);
  for (let i = 0; i < 3; i++)
    ring(0, 0, 48 + mag * 42 + i * 16, col + '63', 1.2);
  pt(0, 0, 39, col);
  glow(-9, -9, 53, col, 0.72);
  pt(-11, -12, 8, '#fffce6');
  restore();
}
function compare(t) {
  sky(t, 1);
  let part = floor((t - 12) / 1.5),
    f = frac((t - 12) / 1.5),
    u = part % 2;
  let both = ease(16.6, 17.2, t);
  for (let j = 0; j < 2; j++) {
    let x = 530 + 860 * j,
      y = 453;
    let on = u === j ? exp(-2.6 * f) : 0.04;
    on = max(on, both * 0.6);
    save();
    move(x, y);
    for (let i = 0; i < 3; i++) {
      ring(0, 0, 198 + i * 8, '#ffe3a747', 1.7);
      ring(0, 0, 230 + 65 * f, '#ffe3a7' + (j === u ? '61' : '12'), 1.8);
    }
    for (let i = 0; i < 84; i++) {
      save();
      rot((i * T) / 84);
      line(0, -180, 0, -180 + (i % 7 ? 7 : 17), '#ffdd9975', 2);
      restore();
    }
    lantern(0, -5, 1.27, t, on);
    glow(0, 0, 200, gold, on * 0.44);
    restore();
    text(j ? '第 13 步' : '第 1 步', x, 777, 71, cream, 600, 'Songti SC');
    for (let i = 0; i < 115; i++) {
      const v = i / 114,
        amp =
          sin(v * PI) *
          (47 * sin(v * T * 6 + time * 12) +
            23 * sin(v * T * 12 + time * 5) +
            8 * cos(v * T * 24));
      let a = x - 314 + v * 628;
      line(a, y + amp * (on + 0.1), a, y - amp * (on + 0.1), cream, 2.6);
    }
  }
  if (t > 14.85) {
    save();
    alpha(ease(14.85, 15.2, t));
    text('=', 960, 453, 145, gold, 400, 'Baskerville');
    restore();
  }
}
function split(t) {
  sky(t, 1);
  const u = t - 18;
  for (let j = 0; j < 3; j++) {
    let onset = j * 1.5,
      f = u - onset;
    let k = ease(-0.1, 0.33, f),
      v = ease(4.15, 4.52, u),
      x = mix(480 + 480 * j, 960, v),
      y = mix(592 - 98 * j, 480, v);
    if (k === 0) continue;
    save();
    alpha(k);
    let c = [frost, gold, '#ff947a'][j],
      env = exp(-2 * max(0, f));
    line(x, y + 135, x, y - 290, c + '55', 2);
    for (let i = 0; i < 28; i++) {
      let p = i / 28;
      ring(
        x,
        y,
        28 + 145 * p,
        c + '55',
        2,
        sin(i * 0.3) + t,
        T * 0.48 + sin(i * 0.3) + t,
      );
    }
    instrument(x, y, 1.1, t, c, max(env, v * 0.5));
    burst(x, y, f, 1.2, c);
    alpha(1 - v);
    text(['低', '中', '高'][j], x, y + 180, 68, c, 600, 'Songti SC');
    restore();
  }
  if (u > 4.5) {
    let f = u - 4.5;
    glow(960, 480, 310, cream, 0.35 * exp(-f));
    burst(960, 480, f, 2.7, cream);
    for (let i = 0; i < 4; i++)
      ring(960, 480, 100 + f * 220 + i * 13, '#fff8d575', 2);
  }
}
function strands(t) {
  sky(t, 1);
  let q = (t - 24) * 2,
    b = floor(q),
    f = frac(q),
    step = 47,
    sp = option ? 16 : 20;
  let gy = (n) => 478 - sp * n;
  for (let i = -18; i <= 18; i++) {
    let y = gy(i),
      is = i % 6 === 0;
    line(168, y, 1770, y, is ? '#99cccf3c' : '#b4dde113', is ? 1.6 : 1);
    if (is) {
      pt(168, y, 3, '#c4deda');
      pt(1770, y, 3, '#c4deda');
    }
  }
  for (let k = -3; k <= 1; k++) {
    const c = [frost, gold, '#ff9673'][mod(k + 1, 3)],
      get = (j) => cos(((j + 12 * k) * PI) / 36) ** 2;
    for (let j = -7; j < 32; j++) {
      let n = j + 12 * k;
      if (n < -18 || n > 17) continue;
      let X = 357 + step * j,
        Y = gy(n),
        past = j <= b,
        w = get(j);
      save();
      alpha(past ? 0.19 + 0.81 * w : 0.15);
      path(`M${X} ${Y} h${step} v${-sp}`, null, c, past ? 3 : 1.6);
      if (past) {
        pt(X, Y, 3 + 5.5 * w, c);
        if (w > 0.35) glow(X, Y, 28, c, w * 0.32);
      }
      restore();
    }
    let v = b + 12 * k;
    if (v < -18 || v >= 18) continue;
    let w = get(b),
      u = ease(0.72, 1, f),
      X = 357 + step * (b + u),
      Y = gy(v + u);
    save();
    alpha(min(1, 3 * sqrt(w)));
    instrument(X, Y, 0.24 + 0.61 * sqrt(w), t, c, w * (1 - f));
    restore();
    if (v === 0 && f < 0.9) burst(X, Y, f, 1.15, c);
  }
  let lab = (y, txt, c, stage) => {
    save();
    alpha(stage);
    text(txt, option ? 1470 : 182, y, 55, c, 600, 'PingFang SC', 'left', true);
    restore();
  };
  lab(104, '高音渐弱', '#ffb695', ease(24, 24.6, t) * (1 - ease(34, 35, t)));
  lab(858, '低音渐强', frost, ease(26.75, 27.35, t) * (1 - ease(34, 35, t)));
  for (let i = 0; i < 34; i++) {
    let [a, y, p, v] = stars[i];
    let h = (y % 690) + 127;
    let X = 357 + q * step + 50 * sin(v) + f * 17;
    save();
    alpha(p * 0.55);
    pt(X, h - 24 - (f - 0.5) * 18, 1.8 * p, '#efddb8');
    restore();
  }
}
function race(t) {
  let v = t - 36,
    q = v * 4,
    step = floor(q),
    f = frac(q),
    j = step % 12;
  sky(t, 0.84, 1.12, -80);
  let left = 350,
    dx = 108,
    y0 = 737,
    dy = 39;
  for (let i = 0; i < 12; i++) {
    let x = left + dx * i,
      y = y0 - dy * i,
      on = i <= j ? exp(-0.57 * (j - i + f)) : 0;
    slab(x, y, 102, on, i === 0);
    if (i === j) burst(x, y, f * 0.37, 1.4);
    if (i === 0 || i === 11)
      text(
        i === 0 ? '起点' : '最高音',
        x,
        y + 84,
        47,
        cream,
        500,
        'PingFang SC',
        'center',
        true,
      );
  }
  let X = left + j * dx,
    Y = y0 - j * dy - 55;
  instrument(X, Y, 0.63, t, gold, 1 - f);
  if (v >= 2.54) {
    let k = ease(2.54, 3, v),
      endX = left + dx * 11;
    for (let n = 0; n < 100 * k; n++) {
      let z = n / 100;
      pt(
        endX + (left - endX) * z,
        253 + 427 * z - 226 * sin(z * PI),
        n % 4 === 0 ? 3 : 1.2,
        '#ff9e75',
      );
    }
    if (v >= 3) {
      save();
      alpha(1 - ease(4, 5.45, v));
      glow(left, 690, 145, '#ff9447', 0.53);
      path('M331 615 L350 670 L393 624', null, '#ffb68b', 7);
      restore();
    }
  }
  text('单层音阶', 960, 143, 69, cream, 600, 'Songti SC');
}
function orbit(t) {
  let v = t - 42,
    q = min(v * 4, 48),
    turn = ease(0.25, 5.7, v),
    a = mix(-0.47, 0, turn),
    b = floor(q),
    f = frac(q);
  let radius = mix(1230, 309, turn),
    u = mix(738, 776, turn),
    X = mix(833, 960, turn),
    Y = u - radius;
  sky(t, 1 - 0.36 * turn, 1.48, -260);
  const sun = ease(2.8, 6.1, v);
  for (let i = 0; i < 34; i++) {
    let [x, y, p, h] = stars[155 + i];
    let sx = mod(x + 31 * sin(t + h), 1920);
    save();
    alpha(sun * cl((abs(sx - 960) - 400) / 155) * (0.4 + p * 0.5));
    lantern(
      sx,
      mod(y - (v - 6) * (14 + p * 32), 1220) - 50,
      0.11 + 0.29 * p,
      t,
    );
    restore();
  }
  save();
  alpha(sun);
  let R = radius * 0.76;
  glow(X, Y, radius * 1.85, '#ffae48', 0.37);
  save();
  g.beginPath();
  g.arc(X, Y, R, 0, T);
  g.clip();
  g.drawImage(moon, 905, 94, 476, 476, X - R, Y - R, R * 2, R * 2);
  restore();
  ring(X, Y, R + 5, cream, 2);
  ring(X, Y, R + 17, '#f8d88e99', 1);
  for (let j = 0; j < 6; j++)
    ring(
      X,
      Y,
      radius + 47 + j * 8,
      '#ffe4ab48',
      1.4,
      t * 0.13 + j,
      1.8 + t * 0.13 + j,
    );
  for (let i = 0; i < 120; i++) {
    let a = (T * i) / 120 - t * 0.09,
      r = radius + 64;
    line(
      X + cos(a) * r,
      Y + sin(a) * r,
      X + cos(a) * (r + (i % 10 ? 4 : 17)),
      Y + sin(a) * (r + (i % 10 ? 4 : 17)),
      gold,
      1.4,
    );
  }
  restore();
  const spacing = mix(0.115, T / 12, (1230 / radius - 1) / (1230 / 309 - 1));
  save();
  move(X, u);
  rot(a);
  move(-X, -u);
  for (let i = -6; i < 6; i++) {
    let d = i - f,
      ang = d * spacing,
      dx = radius * sin(ang),
      dy = radius * cos(ang);
    let px = X + dx,
      py = Y + dy,
      n = b + i,
      hit = i <= 0 ? exp(-0.9 * (f - i)) : 0;
    save();
    move(px, py);
    rot(-ang);
    scale(mix(1.2, 1.37, turn));
    slab(0, 0, 97, hit, mod(n, 12) === 0);
    if (mod(n, 12) === 0) {
      line(11, 23, 11, 35, gold, 1.8);
      lantern(11, 54, 0.3, t, hit);
    }
    if (i <= 0) burst(0, -5, -d * 0.38 + max(0, v - 12), 0.79);
    restore();
  }
  glow(X, u - 93, 236, '#149798', 0.5 * (1 - turn));
  save();
  move(X, u - 5);
  scale(mix(1.46, 0.84, turn));
  traveler(t, q, t < 54);
  restore();
  restore();
  if (v < 3.5) {
    save();
    alpha(1 - ease(2.85, 3.5, v));
    text('三层音阶', 960, 143, 69, cream, 600, 'Songti SC');
    restore();
  }
  if (v > 5.4) {
    save();
    alpha(ease(5.4, 6.2, v));
    let c = '#122633';
    if (v < 12) {
      text('第', 960, Y - 96, 48, c, 600, 'Songti SC');
      text(
        String(b + 1).padStart(2, '0'),
        960,
        Y + 2,
        155,
        c,
        400,
        'Baskerville',
      );
      text('步', 960, Y + 99, 48, c, 600, 'Songti SC');
    } else {
      alpha(ease(12, 12.36, v));
      text('谢泼德音阶', 960, Y - 18, 68, c, 700, 'Songti SC');
      text('S H E P A R D   S C A L E', 960, Y + 55, 24, c, 600, 'Baskerville');
    }
    restore();
  }
  if (v >= 12) {
    let age = v - 12;
    for (let i = 0; i < 12; i++) {
      let e = (T * i) / 12;
      burst(960 + radius * cos(e), Y + radius * sin(e), age * 0.57, 1.8);
    }
    glow(960, Y, 660, '#fbbb52', 0.3 * exp(-age * 1.7));
  }
}
const captions = [
  [0, 2.62, '打开声音，猜哪一步会变低？'],
  [2.85, 5.85, '声音一直在往上爬。'],
  [6.28, 8.69, '还在升，对吧？'],
  [9.12, 11.92, '它刚才，已经从头来过一次了。'],
  [12, 14.9, '只听挂红灯笼的这两步。'],
  [15.06, 17.92, '第 13 步，响的还是第 1 步的音。'],
  [18, 20.85, '刚才那一声，拆开听。'],
  [21, 22.5, '三个音，相邻差一个八度。'],
  [22.55, 23.98, '合起来。'],
  [24, 26.92, '这三个音，一起往上走。'],
  [27, 29.97, '高音淡出，低音从底下补进来。'],
  [30, 32.82, '最响的，始终在中间。'],
  [33, 35.92, '你听见了上升，却很难听出交接。'],
  [36, 38.89, '再来。先听普通音阶。'],
  [39, 41.82, '听，这里掉回了起点。'],
  [42, 44.94, '换成三个音接力。'],
  [45.03, 47.93, '还是每十二步，重来一次。'],
  [48.06, 51.05, '你还能听出从哪儿重来吗？'],
  [54.08, 57.56, '眼睛看见了圆，耳朵还在上楼。'],
];
function draw([t, alt]) {
  time = t;
  option = alt;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (t < 12) climb(t);
  else if (t < 18) compare(t);
  else if (t < 24) split(t);
  else if (t < 36) strands(t);
  else if (t < 42) race(t);
  else orbit(t);
  for (const cut of [12, 18, 24, 36, 42]) {
    let d = t - cut;
    if (d < 0 && d > -0.16) {
      save();
      alpha(0.38 * ease(-0.16, 0, d));
      rect(0, 0, W, H, '#02131e');
      restore();
    }
  }
  const cp = captions.find(([a, b]) => t >= a && t < b);
  if (cp) {
    save();
    alpha(
      min(cp[0] === 0 ? 1 : ease(0, 0.09, t - cp[0]), ease(0, 0.1, cp[1] - t)),
    );
    text(cp[2], 960, 953, 66, '#fff9e8', 600, 'PingFang SC', 'center', true);
    restore();
  }
  if (t > 57.42) {
    save();
    alpha(ease(57.42, 58, t));
    rect(0, 0, W, H, '#020e18');
    restore();
  }
  return C.toDataURL('image/jpeg', 0.94).split(',')[1];
}
