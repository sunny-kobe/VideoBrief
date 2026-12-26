"""配乐与音效，全部由代码合成。
左轮、右轮各有一件乐器，各拿到同一支旋律里隔开的音：开场只听得到一半。
56 秒起两边合奏，才听出是《友谊地久天长》（苏格兰传统曲调，公有领域）。"""
import json, os, subprocess, sys, re
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ST = json.load(open(HERE + '/story.json', encoding='utf-8'))
SR = 48000; T = ST['seconds']; n = SR * (T + 6); rng = np.random.default_rng(12)
dry = np.zeros((2, n)); wet = np.zeros((2, n))
NOTE = {k: i for i, k in enumerate('C Db D Eb E F Gb G Ab A Bb B'.split())}
def hz(s): m = re.match(r'([A-G]b?)(\d)', s); return 440 * 2 ** ((NOTE[m[1]] + 12 * (int(m[2]) + 1) - 69) / 12)
def put(x, t, g=1., pan=0., send=.3):
    i = int(round(t * SR)); x = x[:max(0, n - i)]; a = (pan + 1) * np.pi / 4
    for c, k in ((0, np.cos(a)), (1, np.sin(a))): dry[c, i:i + len(x)] += x * g * k * 1.3; wet[c, i:i + len(x)] += x * g * send * (k * .7 + .35)
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'hp', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'lp', fs=SR, output='sos'), x)
    return x
def box(f, d=2.6):                       # 左：钢梳音乐盒
    q = tt(d); x = sum(a * np.sin(2 * np.pi * f * r * q + p) * np.exp(-q * k) for r, a, k, p in ((1, 1, 2.1, 0), (2.003, .30, 3.4, .4), (3.01, .10, 5, 1), (5.42, .16, 9, .2), (8.9, .07, 16, .7)))
    x += filt(rng.normal(size=len(q)), 2500, 9000) * np.exp(-q * 320) * .22; return x * np.minimum(1, q / .0012)
def celesta(f, d=2.6):                   # 右：木槌敲钢片，圆一点
    q = tt(d); x = sum(a * np.sin(2 * np.pi * f * r * q + p) * np.exp(-q * k) for r, a, k, p in ((1, 1, 1.8, 0), (1.004, .35, 1.9, 1), (4.0, .20, 6, .3), (6.1, .05, 12, .8)))
    x += filt(rng.normal(size=len(q)), 300, 1600) * np.exp(-q * 140) * .25; return x * np.minimum(1, q / .003)
def strings(f, d, a=.8, r=1.2, bright=1.):
    q = tt(d + r); x = np.zeros(len(q))
    for det, ph in ((-.0032, .3), (.0007, 1.9), (.0036, 4.)):
        vib = 1 + det + .0016 * np.sin(2 * np.pi * (4.6 + det * 90) * q + ph); p = 2 * np.pi * np.cumsum(f * vib) / SR
        for h in range(1, 11):
            if f * h < 7000: x += np.sin(h * p + ph * h) / h ** (2.05 - .45 * bright)
    return x / 3 * np.minimum(1, q / a) ** 1.4 * np.clip((d + r - q) / r, 0, 1) ** 1.5
def bass(f, d=1.8): q = tt(d); return (np.sin(2 * np.pi * f * q) + .42 * np.sin(4 * np.pi * f * q) * np.exp(-q * 4) + .15 * np.sin(6 * np.pi * f * q) * np.exp(-q * 8)) * np.exp(-q * 2.1) * np.minimum(1, q / .006)
def bell(f, d=9):                        # 大三度钟，和 F 大调不打架
    q = tt(d); x = sum(a * np.sin(2 * np.pi * f * r * q + r) * np.exp(-q * k) for r, a, k in ((.5, .75, .38), (1, .8, .55), (1.25, .45, .8), (1.5, .30, 1), (2, .85, 1.1), (2.52, .28, 1.8), (3.01, .28, 2.2), (4.1, .20, 3.2), (5.4, .10, 5)))
    return (x + filt(rng.normal(size=len(q)), 600, 5000) * np.exp(-q * 60) * .5) * np.minimum(1, q / .002)
def tick(k):
    q = tt(.16); f = (1720, 1420)[k % 2]
    return np.sin(2 * np.pi * f * q) * np.exp(-q * 75) * .5 + np.sin(2 * np.pi * f * 2.31 * q) * np.exp(-q * 120) * .3 + np.sin(2 * np.pi * 310 * q) * np.exp(-q * 60) * .6 + filt(rng.normal(size=len(q)), 1800, 8000) * np.exp(-q * 260) * .5
def pad(ch, t, d, g, a=.8, r=1.4, b=.3):
    for i, s in enumerate(ch.split()): put(strings(hz(s), d, a, r, b), t, g / (1 + .10 * i), (-.5, .4, -.15, .55, 0)[i % 5], .55)

# 旋律：(拍, 音)。偶数位给左轮，奇数位给右轮。
L1 = [(0, 'F5'), (1.5, 'F5'), (2, 'F5'), (3, 'A5'), (4, 'G5'), (5.5, 'F5'), (6, 'G5'), (7, 'A5'), (8, 'F5'), (9.5, 'F5'), (10, 'A5'), (11, 'C6'), (12, 'D6'), (15, 'D6')]
L2 = [(16, 'C6'), (17.5, 'A5'), (18, 'A5'), (19, 'F5'), (20, 'G5'), (21.5, 'F5'), (22, 'G5'), (23, 'A5'), (24, 'F5'), (25.5, 'D5'), (26, 'D5'), (27, 'C5'), (28, 'F5')]
def left(s, t, g=.20): put(box(hz(s)), t, g, -.62, .34)
def right(s, t, g=.21): put(celesta(hz(s)), t, g, .62, .34)

# 0–16：各听一半
for i, (b, s) in enumerate(L1):
    if i % 2 == 0: left(s, b / 2)
    else: right(s, 8 + b / 2)
for t, c in ((0, 'Bb2 F3 A3 D4'), (2, 'C3 G3 Bb3 E4'), (4, 'D3 A3 C4 F4'), (6, 'Bb2 F3 Bb3 D4'), (8, 'D3 A3 C4 F4'), (10, 'C3 F3 A3 E4'), (12, 'A2 F3 C4 E4'), (14, 'Bb2 F3 A3 D4')): pad(c, t, 1.9, .020, .5 if t == 0 else .7)
# 啮合声：每过一颗牙一下；拉开时没有
for k in range(0, T * 2):
    t = k / 2
    if 30.7 < t < 41.9 or t >= 71.6: continue
    g = .085 if t < 46 else (.10 if t < 55 else (.12 if t < 60 else (.05 if t < 65 else .075))); put(tick(k), t, g, -.08 if k % 2 else .08, .16)
# 18–26：左一声、右一声，同一个音，数满 16 颗
SC = 'F3 G3 A3 C4 D4 F4 G4 A4 C5 D5 F5 G5 A5 C6 D6 F6'.split()
for i, s in enumerate(SC): left(s, 18 + i / 2, .17 + .004 * i); right(s, 18.25 + i / 2, .18 + .004 * i)
for t, c in ((16, 'F2 C3'), (18, 'F2 C3 A3'), (20, 'D3 A3 F4'), (22, 'Bb2 F3 D4'), (24, 'C3 G3 Bb3 E4')): pad(c, t, 1.9, .017 + (t - 16) * .001)
for s in 'F4 A4 C5 F5'.split(): left(s, 26.0, .10); right(s, 26.0, .10)
put(bass(hz('F2'), 3), 26, .26, 0, .3); pad('F2 C3 A3 C4 F4', 26, 3.4, .026, .25, 1.8)
# 30–42：缝里只剩风，两边各说各的
pad('D3 A3', 30.4, 5.2, .015, 1.5, 2); pad('Bb2 F3', 36, 5.0, .014, 1.5, 1.5)
for t, s in ((31, 'A5'), (33, 'F5'), (35, 'D5'), (39.5, 'F5')): left(s, t, .11)
for t, s in ((32.25, 'C6'), (34.25, 'A5'), (36.75, 'F5'), (40.25, 'G5')): right(s, t, .11)
q = tt(12.4); w = filt(rng.normal(size=len(q)), 240, 760) * np.sin(np.pi * q / 12.4) ** .8 * (.6 + .4 * np.sin(q * 1.3)); put(w, 30, .045, -.3, .5)
# 42：重新咬住
c = tt(.5); put(np.sin(2 * np.pi * 74 * c * (1 - .15 * c)) * np.exp(-c * 11) + filt(rng.normal(size=len(c)), 500, 3800) * np.exp(-c * 55) * .5, 42.0, .30, 0, .3); put(tick(0), 42.05, .22, 0, .3)
pad('Bb2 F3 A3 D4', 42, 1.9, .022, .3); pad('C3 G3 Bb3 E4', 44, 1.8, .022, .5)
# 46–54：她一句，他一句，形状一样
for i, s in enumerate(('A5', 'G5', 'F5', 'D5')): left(s, 46 + i * .75 + (.25 if i == 3 else 0), .17)
for i, s in enumerate(('C6', 'A5', 'G5', 'F5')): right(s, 50 + i * .75 + (.25 if i == 3 else 0), .18)
pad('D3 A3 F4', 46, 1.9, .018); pad('G2 D3 Bb3 F4', 48, 1.9, .018); pad('Bb2 F3 D4', 50, 1.9, .018); pad('C3 G3 E4', 52, 1.6, .018)
# 55.5–72：合成一句
left('C5', 55.5, .24)
for i, (b, s) in enumerate(L1 + L2):
    t = 56 + b / 2; soft = 1 if t < 66 else .82
    (left if i % 2 == 0 else right)(s, t, .27 * soft)
    if 60 <= t < 66: put(strings(hz(s), .42 if b % 4 not in (0,) else .85, .07, .55, .9), t, .062, .1, .5)
for t, c, b, g in ((56, 'F3 A3 C4', 'F2', .017), (58, 'E3 Bb3 C4', 'C2', .022), (60, 'F3 A3 C4 F4 A4', 'F2', .036), (62, 'F3 Bb3 D4 F4 Bb4', 'Bb1', .040), (64, 'F3 A3 C4 F4', 'F2', .032), (66, 'E3 Bb3 C4', 'C2', .020), (68, 'D3 Bb3 F4', 'Bb1', .017)):
    pad(c, t, 1.95, g, .12 if t in (60, 62) else .5, 1.2, .55 if 60 <= t < 66 else .3); put(bass(hz(b)), t, .22 if t < 60 else .30, 0, .2)
    if 60 <= t < 66: put(bass(hz(b) * 1.5, 1.2), t + 1, .17, 0, .2)
pad('F2 C3 A3 F4', 70, 1.1, .018, .4, 1.0); put(bass(hz('F2')), 70, .2, 0, .2)
for t, g in ((60, .30), (62, .22), (64, .17), (66, .08), (68, .045)): put(bell(hz('F3')), t, g, .05, .6)
for i, s in enumerate('F5 A5 C6 F6 A6'.split()): put(box(hz(s), 2), 60.02 + i * .045, .07, -.5 + .25 * i, .6)
# 拉远与户外
q = tt(4.6); put(filt(rng.normal(size=len(q)), 200, 1100) * np.sin(np.pi * np.clip(q / 4.6, 0, 1)) ** 2, 55.2, .050, 0, .5)
q = tt(9); put(filt(rng.normal(size=len(q)), 180, 520) * np.sin(np.pi * q / 9) * (.7 + .3 * np.sin(q * .9)), 57.5, .06, .2, .4)
for t, x, s in ((60.12, 330, 1.15), (60.5, 1610, 1.25), (61.0, 170, .8), (61.35, 1770, .95), (61.8, 480, .95), (62.0, 1450, 1.3), (62.6, 250, 1.2), (63.0, 1690, 1.05), (63.5, 420, .8)):
    q = tt(1.8); boom = filt(rng.normal(size=len(q)), 45, 210) * np.exp(-q * 5.5) * 2.2; cr = filt(rng.normal(size=len(q)) * (rng.random(len(q)) > .996), 1800, 7500) * np.exp(-q * 2.4) * np.minimum(1, q / .25) * 4
    put(boom + cr, t + .16, .060 * s, (x - 960) / 960 * .85, .7)

# 混响：左右不相关的衰减噪声
L = int(2.6 * SR); q = np.arange(L) / SR; ir = np.stack([filt(rng.normal(size=L), 220, 5200) * np.exp(-q * 2.5) * np.minimum(1, q / .012) for _ in range(2)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
mix = dry + np.stack([fftconvolve(wet[c], ir[c])[:n] for c in range(2)]) * .85
ride = np.interp(np.arange(n) / SR, [0, 16, 18, 26, 28, 31, 41.8, 42, 46, 54, 55.4, 59.8, 60, 66, 69], [1.35, 1.35, .95, .80, 1.3, 2.3, 2.3, 1.7, 1.8, 1.8, 1.25, 1.1, 1, 1, 1.2]); mix = mix * ride      # 安静段提起来，手机外放也听得见
mix = mix[:, :SR * T]; f = int(.45 * SR); mix[:, -f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 1.2; mix = np.stack([filt(m, 32) for m in mix])
out = sys.argv[1]
def write(x, p):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', p], input=x.T.astype('<f4').tobytes(), check=True)
def loud(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]
    return [float(re.search(k + r':\s+(-?[\d.]+)', e)[1]) for k in ('I', 'LRA', 'Peak')]
def limit(x, c=.76):                     # 前瞻限幅
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    e = maximum_filter1d(np.abs(x).max(0), 480); return x * uniform_filter1d(np.minimum(1, c / np.maximum(e, 1e-9)), 480)
g = 1.
for _ in range(5): write(limit(mix * g), out); I, R, P = loud(out); g *= 10 ** ((-16 - I) / 20)
print('LUFS %.1f  LRA %.1f  真峰值 %.1f' % (I, R, P))
