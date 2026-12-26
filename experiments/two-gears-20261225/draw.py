"""场景：钟楼、钟面、两扇小窗里的人、灯、烟花、字幕。全部原创矢量绘制。"""
import math, random, re
import numpy as np, skia, cv2
import gear as G, metal
from gear import STORY, angles, N, LAMP_R
W, H = STORY['width'], STORY['height']
SERIF = skia.Typeface.MakeFromFile('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 2)
C = skia.Color
def rgb(h, a=1.0): return skia.Color((h >> 16) & 255, (h >> 8) & 255, h & 255, int(max(0, min(1, a)) * 255 + .5))
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ss(a, b, x):
    u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u)
def ease(a, b, x):
    u = clamp((x - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10)
def lerp(a, b, u): return a + (b - a) * u
def fill(col, **k): return skia.Paint(Color=col, AntiAlias=True, **k)
def line(col, w, **k): return skia.Paint(Color=col, AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join, **k)
def radial(x, y, r, cols, pos=None, **k):
    return skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeRadial((x, y), r, cols, pos), **k)
def linear(p, q, cols, pos=None, **k):
    return skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeLinear([p, q], cols, pos), **k)
def glow(c, x, y, r, col, a):
    if a <= .003 or r < .5: return
    q = [rgb(col, a), rgb(col, a * .42), rgb(col, a * .12), rgb(col, 0)]
    c.drawCircle(x, y, r, radial(x, y, r, q, [0, .25, .55, 1], BlendMode=skia.BlendMode.kPlus))
def path(*ops):
    p = skia.Path()
    for o in ops:
        k = o[0]
        if k == 'M': p.moveTo(*o[1:])
        elif k == 'L': p.lineTo(*o[1:])
        elif k == 'Q': p.quadTo(*o[1:])
        elif k == 'C': p.cubicTo(*o[1:])
        elif k == 'Z': p.close()
    return p

# ---------- 静态画：天空、远城、钟楼 ----------
def picture(fn, l=-6000, t=-6000, w=12000, h=12000):
    r = skia.PictureRecorder(); c = r.beginRecording(skia.Rect.MakeXYWH(l, t, w, h)); fn(c); return r.finishRecordingAsPicture()

def _sky(c):
    c.drawRect(skia.Rect.MakeWH(W, H), linear((0, 0), (0, H), [rgb(0x070d24), rgb(0x142350), rgb(0x38407a), rgb(0x7a5d86), rgb(0xb77d78)], [0, .38, .66, .86, 1]))
    R = random.Random(5)
    for _ in range(260):
        x, y = R.random() * W, R.random() ** 1.5 * H * .72; s = R.random()
        c.drawCircle(x, y, .6 + s * s * 1.5, fill(rgb(0xdfe8ff, .25 + .6 * s * (1 - y / H))))
    for _ in range(16):                      # 薄云
        x, y, r = R.random() * W, 260 + R.random() * 520, 180 + R.random() * 320
        c.save(); c.translate(x, y); c.scale(1, .13); c.drawCircle(0, 0, r, radial(0, 0, r, [rgb(0xa9b2dd, .10), rgb(0xa9b2dd, 0)])); c.restore()

def _houses(seed, base, wall, roof, snow, lit, dens, wmin, wmax, hmin, hmax):
    def f(c):
        R = random.Random(seed); x = -5200
        while x < 5200:
            w = R.uniform(wmin, wmax); h = R.uniform(hmin, hmax); top = base - h; k = R.random()
            c.drawRect(skia.Rect.MakeLTRB(x, top, x + w, base + 2600), linear((x, top), (x, base + 500), [rgb(wall), rgb(wall & 0x7f7f7f)]))
            rh = w * R.uniform(.42, .8)
            c.drawPath(path(('M', x - 26, top + 8), ('L', x + w / 2, top - rh), ('L', x + w + 26, top + 8), ('Z',)), fill(rgb(roof)))
            c.drawPath(path(('M', x - 34, top + 12), ('L', x + w / 2, top - rh - 10), ('L', x + w + 34, top + 12), ('L', x + w + 6, top + 6), ('Q', x + w * .74, top - rh * .42, x + w / 2, top - rh + 34), ('Q', x + w * .26, top - rh * .42, x - 6, top + 6), ('Z',)), fill(rgb(snow)))
            if k > .45:
                cx = x + w * (.24 if k > .7 else .72); c.drawRect(skia.Rect.MakeXYWH(cx, top - rh * .9, 42, rh * .7), fill(rgb(roof))); c.drawRoundRect(skia.Rect.MakeXYWH(cx - 6, top - rh * .9 - 16, 54, 22), 10, 10, fill(rgb(snow)))
            nx = max(1, int(w / 105)); ny = 5
            for i in range(nx):
                for j in range(ny):
                    if R.random() < dens:
                        wx = x + (i + .5) * w / nx - 20; wy = top + 52 + j * 118
                        col = R.choice([0xffc873, 0xffb45c, 0xffdc9a]); a = lit * R.uniform(.55, 1)
                        c.drawRoundRect(skia.Rect.MakeXYWH(wx, wy, 40, 58), 5, 5, fill(rgb(col, a)))
                        c.drawRect(skia.Rect.MakeXYWH(wx + 18, wy, 4, 58), fill(rgb(roof, .8))); c.drawRect(skia.Rect.MakeXYWH(wx, wy + 26, 40, 4), fill(rgb(roof, .8)))
                        c.drawRoundRect(skia.Rect.MakeXYWH(wx - 5, wy + 56, 50, 8), 4, 4, fill(rgb(snow, .9)))
            x += w + R.uniform(-8, 50)
    return f

def roman(c, s, x, y, ang, size, col):
    f = skia.Font(SERIF, size); f.setScaleX(.78); w = f.measureText(s)
    c.save(); c.translate(x, y); c.rotate(ang); c.drawString(s, -w / 2, size * .36, f, fill(col)); c.restore()
NUM = 'XII I II III IIII V VI VII VIII IX X XI'.split()

def _dial(on):
    """on=0 零点前的冷玻璃；on=1 零点后的暖玻璃。"""
    g = [0x2f6478, 0x1f4a62, 0x122c43, 0x0b1c30] if not on else [0xffdf9e, 0xffc673, 0xeb9c4e, 0xb9652f]
    iron = 0x0a1626 if not on else 0x5a2f1c; num = 0x9fc0cc if not on else 0x3a1c14
    def f(c):
        c.drawCircle(0, 0, 1000, radial(0, -60, 1080, [rgb(v) for v in g], [0, .42, .78, 1]))
        R = random.Random(11)
        for _ in range(300):               # 乳白玻璃里的云纹
            a, r = R.random() * 6.283, math.sqrt(R.random()) * 960; q = R.uniform(40, 190)
            c.save(); c.translate(r * math.cos(a), r * math.sin(a)); c.rotate(R.random() * 180); c.scale(1, .35)
            c.drawCircle(0, 0, q, radial(0, 0, q, [rgb(0xbfe0ea if not on else 0xffffff, .035 if not on else .05), rgb(0xffffff, 0)])); c.restore()
        for r, w, a in ((980, 10, .9), (760, 7, .75), (560, 4, .4)): c.drawCircle(0, 0, r, line(rgb(iron, a), w))
        for i in range(60):
            a = math.radians(i * 6); r0 = 905 if i % 5 else 885; ca, sa = math.sin(a), -math.cos(a)
            c.drawLine(r0 * ca, r0 * sa, 958 * ca, 958 * sa, line(rgb(num, .85), 5 if i % 5 else 13))
        for i in range(12):
            a = math.radians(i * 30 + 15); ca, sa = math.sin(a), -math.cos(a); c.drawLine(560 * ca, 560 * sa, 760 * ca, 760 * sa, line(rgb(iron, .55), 5))
            a = math.radians(i * 30); roman(c, NUM[i], 822 * math.sin(a), -822 * math.cos(a), i * 30, 128, rgb(num, .95))
    return f

def _tower(c):
    stone = lambda x0, x1: linear((x0, 0), (x1, 0), [rgb(0x4d5887), rgb(0x3c4675), rgb(0x2b3360), rgb(0x20264b)], [0, .3, .72, 1])
    R = random.Random(9)
    # 塔身
    c.drawRect(skia.Rect.MakeLTRB(-1240, -1180, 1240, 5200), stone(-1240, 1240))
    for j in range(60):
        y = -1150 + j * 92; off = 0 if j % 2 else 130
        for i in range(-6, 6):
            x = i * 260 + off
            if R.random() < .55:
                l, r = max(-1236, x + 5), min(1236, x + 252)
                if r > l: c.drawRoundRect(skia.Rect.MakeLTRB(l, y + 4, r, y + 86), 7, 7, fill(rgb(R.choice([0x8994c6, 0x10153a, 0x6470a6]), R.uniform(.05, .14))))
    for s in (-1, 1):                         # 角柱
        c.drawRect(skia.Rect.MakeLTRB(s * 1240 - 90, -1180, s * 1240 + 90, 5200), stone(s * 1240 - 90, s * 1240 + 90))
        for j in range(12):
            y = -1100 + j * 460; c.drawRect(skia.Rect.MakeXYWH(s * 1240 - 104, y, 208, 34), fill(rgb(0x59659a))); c.drawRoundRect(skia.Rect.MakeXYWH(s * 1240 - 108, y - 18, 216, 26), 13, 13, fill(rgb(0xdbe6ff)))
    # 钟室
    c.drawRect(skia.Rect.MakeLTRB(-1000, -2150, 1000, -1180), stone(-1000, 1000))
    arch = path(('M', -470, -1200), ('L', -470, -1640), ('C', -470, -2060, 470, -2060, 470, -1640), ('L', 470, -1200), ('Z',))
    c.drawPath(arch, fill(rgb(0x0b1130))); c.drawPath(arch, line(rgb(0x6d79ad), 34)); c.drawPath(arch, line(rgb(0x1b2249), 8))
    for s in (-1, 1):
        w = path(('M', s * 640, -1260), ('L', s * 640, -1720), ('C', s * 640, -1870, s * 880, -1870, s * 880, -1720), ('L', s * 880, -1260), ('Z',))
        c.drawPath(w, fill(rgb(0x111741))); c.drawPath(w, line(rgb(0x5f6aa0), 20))
        for k in range(7): c.drawLine(s * 650, -1300 - k * 70, s * 870, -1300 - k * 70, line(rgb(0x4a5488), 14))
    c.drawPath(path(('M', -1130, -2140), ('L', 0, -3900), ('L', 1130, -2140), ('Z',)), linear((-1100, 0), (1100, 0), [rgb(0x44507f), rgb(0x20264e)]))
    # 檐口与雪
    def ledge(x, y, h):
        c.drawRect(skia.Rect.MakeLTRB(-x, y, x, y + h), linear((-x, 0), (x, 0), [rgb(0x7682b6), rgb(0x39437a)])); c.drawRect(skia.Rect.MakeLTRB(-x + 30, y + h, x - 30, y + h + 26), fill(rgb(0x161c42, .8)))
        p = skia.Path(); p.moveTo(-x - 16, y + 12); X = -x - 16; q = random.Random(int(y))
        p.lineTo(-x - 10, y - 26)
        while X < x:
            n = X + q.uniform(110, 260); p.quadTo((X + n) / 2, y - q.uniform(34, 74), min(n, x + 14), y - 28); X = n
        p.lineTo(x + 16, y + 12)
        while X > -x:
            n = X - q.uniform(70, 190); p.quadTo((X + n) / 2, y + q.uniform(10, 58), max(n, -x - 16), y + 12); X = n
        p.close(); c.drawPath(p, linear((0, y - 60), (0, y + 50), [rgb(0xf1f6ff), rgb(0xa9b9ea)]))
    ledge(1390, -1210, 84); ledge(1140, -2170, 70); ledge(1360, 1180, 90)
    # 钟面石框
    c.drawCircle(18, 34, 1118, fill(rgb(0x0a0f2c, .55)))
    c.drawCircle(0, 0, 1112, linear((-900, -900), (900, 900), [rgb(0x8d99cb), rgb(0x414b80), rgb(0x262d59)]))
    for i in range(24):
        a = math.radians(i * 15 + 7.5); c.drawLine(1050 * math.cos(a), 1050 * math.sin(a), 1110 * math.cos(a), 1110 * math.sin(a), line(rgb(0x1c2350, .7), 6))
    c.drawCircle(0, 0, 1046, linear((-800, -900), (800, 900), [rgb(0xf0cf8c), rgb(0x9a6b34), rgb(0x54331d), rgb(0xb98848)], [0, .4, .75, 1]))
    c.drawCircle(0, 0, 1012, fill(rgb(0x1a1020)))
    for s in (-1, 1):
        for q in (-1, 1):
            x, y = s * 1010, q * 1010 - (10 if q < 0 else -10)
            c.drawCircle(x, y, 74, fill(rgb(0x1b2250))); c.drawCircle(x, y, 74, line(rgb(0x7b87ba), 16)); c.drawCircle(x, y, 26, fill(rgb(0xc99a56)))

SKY = picture(_sky)
FAR = picture(_houses(21, 900, 0x2b3364, 0x1e2550, 0x93a2d8, .55, .33, 150, 300, 120, 560))
NEAR = picture(_houses(4, 1420, 0x1d2348, 0x141936, 0xc5d3fb, .95, .5, 260, 460, 80, 420))
TOWER = picture(_tower); DIAL0 = picture(_dial(0)); DIAL1 = picture(_dial(1))

# ---------- 镜头 ----------
def separation(t):
    """齿轮拉开量（每侧）。只改位置，不改转速。"""
    return 52 * (ease(30.4, 32.4, t) - ease(41.0, 42.0, t))
def camera(t):
    d = separation(t); z0 = 380 / (380 + d); base = (0., 78 / z0, z0)
    her = (-300., 4., 2.15); him = (300., 4., 2.15); both = (0., 30., 1.18); far = (0., -70., .300)
    def mix(a, b, u): return (lerp(a[0], b[0], u), lerp(a[1], b[1], u), math.exp(lerp(math.log(a[2]), math.log(b[2]), u)))
    if t < 45.99: return base
    if t < 50: return mix(her, (-318., 6., 2.32), (t - 46) / 4)
    if t < 54: return mix(him, (318., 6., 2.32), (t - 50) / 4)
    if t < 65:
        a = mix(both, (0., 34., 1.08), clamp((t - 54) / 1.6)); u = ease(55.2, 59.0, t)
        b = mix(far, (0., -40., .372), ss(59.6, 65.6, t)); return mix(a, b, u)
    return mix(mix(far, (0., -40., .372), ss(59.6, 65.6, t)), (0., 78., 1.), ease(64.4, 66.6, t)) if t < 66.6 else (0., 78., 1.)
def dial_light(t): return ss(59.98, 60.5, t) * (1 - ease(64.5, 66.0, t)) if t >= 59.98 else 0.
def lamp(i, side, t):
    """第 i 颗牙的灯。每颗牙走到啮合点才亮。"""
    on = 18.0 + ((i - 36) % N) * .5 + (.25 if side else 0)   # 18 秒时，啮合点上正好是第 36 颗牙
    a = clamp((t - on) / .10) * (1 - ss(29.2, 30.4, t)); pop = math.exp(-max(0, t - on) * 5) if t >= on else 0
    b = ss(60, 60.25, t) * (1 - ease(64.0, 66.4, t)); return max(a, b), max(pop * a, math.exp(-max(0, t - 60) * 3) * b)
def focus(t):
    """两扇窗的亮度：谁亮就看谁。"""
    l = 1 - ss(7.6, 8.1, t) * (1 - ss(15.8, 16.3, t)) ; r = ss(7.6, 8.1, t)
    r *= 1 - ss(32.6, 33.6, t) * (1 - ss(42, 42.6, t))
    r *= 1 - ss(65.4, 66.2, t)
    return lerp(.40, 1, l), lerp(.40, 1, r)

# ---------- 人 ----------
def blink(t, seed):
    b = 0
    for k in range(24):
        q = k * 3.35 + seed + 1.1 * math.sin(k * 2.7 + seed); b = max(b, 1 - abs(t - q) / .085)
    return clamp(b)
def face(c, look, down, bl, smile, worry, skin, shade, brow, open_=0.):
    x = look * 15; y = down * 13
    # 腮红
    for s in (-1, 1): c.drawCircle(x * .9 + s * 29, 16 + y, 13, radial(x * .9 + s * 29, 16 + y, 13, [rgb(0xf0805c, .42), rgb(0xf0805c, 0)]))
    lid = max(bl, down * .52)
    for s in (-1, 1):
        ex = x + s * 20 * (1 - .10 * abs(look)); ey = -1 + y; h = 9.2 * (1 - lid) + .8
        if lid > .42:
            c.drawPath(path(('M', ex - 8, ey + 1), ('Q', ex, ey + 6, ex + 8, ey + 1)), line(rgb(0x3b2119), 3.2))
        else:
            c.drawOval(skia.Rect.MakeLTRB(ex - 6.6, ey - h, ex + 6.6, ey + h), fill(rgb(0x33201c)))
            c.drawCircle(ex - 1.8 + look * 1.5, ey - h * .38, 2.5, fill(rgb(0xffffff, .95))); c.drawCircle(ex + 2.2, ey + h * .4, 1.3, fill(rgb(0xffe0b0, .7)))
        q = worry * 4.5
        c.drawPath(path(('M', ex + 9 * s, ey - 16.5 + q * .5), ('Q', ex + s * 1.5, ey - 22.5, ex - 8 * s, ey - 18.5 - q)), line(rgb(brow), 3.3))
    c.drawPath(path(('M', x * 1.45 - 2.4, 11 + y), ('Q', x * 1.45, 14 + y, x * 1.45 + 2.4, 11 + y)), line(rgb(shade), 2.6))
    m = 25 + y; mw = 9 + 4 * max(0, smile)
    if open_ > .05: c.drawPath(path(('M', x * 1.2 - mw, m), ('Q', x * 1.2, m + 3, x * 1.2 + mw, m), ('Q', x * 1.2, m + 22 * open_, x * 1.2 - mw, m), ('Z',)), fill(rgb(0x8a2f2c)))
    else: c.drawPath(path(('M', x * 1.2 - mw, m), ('Q', x * 1.2, m + 9 * smile, x * 1.2 + mw, m)), line(rgb(0x94402f), 3.1))

def watch(c, x, y, t, k):
    """手里的小怀表，指着同一个 23:59。"""
    if k <= .01: return
    c.save(); c.translate(x, y + (1 - k) * 80); c.scale(1.12, 1.12)
    glow(c, 0, 0, 70, 0xffc36a, .30 * k)
    for s in (-1, 1):
        c.drawOval(skia.Rect.MakeXYWH(s * 25 - 13, -2, 26, 34), fill(rgb(0xf6cda9)))
    c.drawCircle(0, 0, 25, linear((-20, -20), (20, 20), [rgb(0xffe6a6), rgb(0xa26a2c)])); c.drawCircle(0, 0, 20, fill(rgb(0xfff6df)))
    c.drawLine(0, 0, -1.4, -15, line(rgb(0x3a2418), 2.4)); c.drawLine(0, 0, -.6, -10, line(rgb(0x3a2418), 3.2))
    a = math.radians(t * 6); c.drawLine(0, 0, 16 * math.sin(a), -16 * math.cos(a), line(rgb(0xd0392b), 1.5)); c.restore()

def person(c, who, t, p):
    """p: look 左右，down 低头，smile，worry，wave，watch"""
    br = math.sin(t * 1.7 + who * 1.9) * 1.2; tilt = p['look'] * 4 + p['down'] * (3 if who else -3)
    girl = who == 0
    coat, coat2 = (0xf3e2c6, 0xc9a883) if girl else (0x355a86, 0x1f3658)
    scarf, scarf2 = (0xd8402f, 0x9c2422) if girl else (0x2f9c8c, 0x1c6a66)
    c.save(); c.translate(0, 22 + br * .5)
    # 身子
    c.drawPath(path(('M', -98, 140), ('C', -96, 74, -52, 56, -22, 52), ('L', 22, 52), ('C', 52, 56, 96, 74, 98, 140), ('Z',)), linear((-80, 50), (90, 140), [rgb(coat), rgb(coat2)]))
    c.save(); c.translate(0, p['down'] * -4); c.rotate(tilt)
    if girl:                                  # 后面的头发
        c.drawPath(path(('M', -58, -20), ('C', -72, 40, -56, 62, -38, 58), ('L', 38, 58), ('C', 56, 62, 72, 40, 58, -20), ('Z',)), linear((0, -20), (0, 60), [rgb(0x5a3226), rgb(0x3a1e1a)]))
    skin, shade = (0xffe2c6, 0xe0a07c) if girl else (0xf9d6b4, 0xd49670)
    c.drawRect(skia.Rect.MakeXYWH(-13, 34, 26, 26), fill(rgb(shade)))
    if not girl:
        for s in (-1, 1): c.drawCircle(s * 51 + p['look'] * -3, 2, 10, fill(rgb(skin)))
    c.drawOval(skia.Rect.MakeLTRB(-51, -56, 51, 48), radial(-14, -20, 92, [rgb(0xf9dcc0 if girl else 0xf3cfae), rgb(0xf3cdaa if girl else 0xe9be98), rgb(shade)], [0, .6, 1]))
    face(c, p['look'], p['down'], blink(t, .9 + who * 1.37) if p['blink'] else 0, p['smile'], p['worry'], skin, shade, 0x6a3b2a if girl else 0x2a2530, p['open'])
    lx = p['look'] * 6; ly = p['down'] * 7
    if girl:
        c.drawPath(path(('M', -53, -4), ('C', -56, -52, -20, -58, 0, -56), ('C', 24, -58, 56, -52, 53, -4), ('C', 46, -22, 38, -30, 30 + lx, -31 + ly), ('C', 12, -22, -6, -22, -20 + lx, -32 + ly), ('C', -36, -30, -46, -20, -53, -4), ('Z',)), linear((0, -58), (0, -8), [rgb(0x74432f), rgb(0x4c281f)]))
        c.drawPath(path(('M', -56, -30 + ly * .6), ('C', -54, -92, -28, -106, 0, -106), ('C', 28, -106, 54, -92, 56, -30 + ly * .6), ('Q', 0, -48 + ly, -56, -30 + ly * .6), ('Z',)), linear((-40, -100), (50, -30), [rgb(0xf0604a), rgb(0xcf382c), rgb(0x9c2422)]))
        for i in range(-3, 4): c.drawPath(path(('M', i * 15, -46 + ly + abs(i) * 1.6), ('Q', i * 13, -80, i * 5, -103)), line(rgb(0x8f1e1e, .42), 2.4))
        c.save(); c.translate(0, ly * .8); c.drawPath(path(('M', -57, -33), ('Q', 0, -55, 57, -33)), line(rgb(0xffeedd), 17)); c.drawPath(path(('M', -57, -29), ('Q', 0, -50, 57, -29)), line(rgb(0xd9b99c, .6), 4)); c.restore()
        for q in range(34):
            a, r = q * 2.4, 3.1 * math.sqrt(q); c.drawCircle(r * math.cos(a), -110 + r * math.sin(a), 4.6 + (q % 3) * .7, fill(rgb((0xf6e6d4, 0xe6cfb8, 0xfff3e4)[q % 3])))
    else:
        c.drawPath(path(('M', -54, 2), ('C', -66, -50, -36, -80, -4, -76), ('Q', 6, -92, 25, -95), ('Q', 15, -86, 20, -76), ('C', 56, -71, 64, -30, 54, 2), ('C', 50, -16, 46, -26, 38 + lx, -34 + ly), ('L', 26 + lx, -22 + ly), ('L', 16 + lx, -38 + ly), ('L', -2 + lx, -20 + ly), ('L', -12 + lx, -38 + ly), ('L', -30 + lx, -20 + ly), ('L', -36 + lx, -34 + ly), ('C', -46, -26, -50, -14, -54, 2), ('Z',)), linear((-20, -86), (30, 0), [rgb(0x4a4356), rgb(0x272230)]))
        x, y = p['look'] * 15, p['down'] * 13 - 1
        for s in (-1, 1): c.drawCircle(x + s * 21, y, 17, fill(rgb(0xffffff, .10))); c.drawCircle(x + s * 21, y, 17, line(rgb(0x5a3a22), 3))
        c.drawLine(x - 4, y - 2, x + 4, y - 2, line(rgb(0x5a3a22), 3))
    c.restore()
    # 围巾
    c.drawPath(path(('M', -46, 50), ('Q', 0, 76, 46, 50), ('Q', 58, 72, 44, 84), ('Q', 0, 104, -44, 84), ('Q', -58, 72, -46, 50), ('Z',)), linear((0, 50), (0, 100), [rgb(scarf), rgb(scarf2)]))
    for i in range(-3, 4): c.drawLine(i * 13, 62 + 8 - abs(i) * 2, i * 13 + 3, 88 - abs(i) * 2, line(rgb(scarf2, .7), 2.6))
    s = 1 if girl else -1
    c.drawPath(path(('M', s * 16, 82), ('L', s * 40, 80), ('L', s * 46, 140), ('L', s * 18, 140), ('Z',)), linear((0, 80), (0, 140), [rgb(scarf), rgb(scarf2)]))
    if p['wave'] > .01:                       # 举手打招呼
        k = p['wave']; s = 1 if girl else -1; c.save(); c.translate(s * 66, 112 + 96 * (1 - k)); c.rotate(s * (13 + 13 * math.sin((t - 55) * 2 * math.pi)))
        c.drawPath(path(('M', -17, 30), ('L', -14, -62), ('L', 14, -62), ('L', 19, 30), ('Z',)), linear((-16, 0), (18, 0), [rgb(coat), rgb(coat2)]))
        c.drawOval(skia.Rect.MakeXYWH(-20, -110, 40, 50), fill(rgb(scarf))); c.save(); c.translate(-s * 14, -72); c.rotate(-s * 38); c.drawOval(skia.Rect.MakeXYWH(-7.5, -24, 15, 30), fill(rgb(scarf))); c.restore()
        c.drawRoundRect(skia.Rect.MakeXYWH(-20, -70, 40, 15), 7, 7, fill(rgb(0xfff2df))); c.restore()
    watch(c, 0, 76, t, p['watch']); c.restore()

def mood(who, t):
    p = dict(look=0., down=0., smile=.25, worry=0., wave=0., watch=0., open=0., blink=1)
    s = 1 if who == 0 else -1
    k = ss(45.97, 45.99, t) * (1 - ss(54.15, 54.55, t))       # 低头看怀表
    p['down'] = k; p['watch'] = ss(45.97, 45.99, t) * (1 - ss(54.3, 55, t)); p['worry'] = k; p['smile'] = lerp(.25, -.35, k)
    side = ss(48.4, 48.6, t) * (1 - ss(49.6, 49.8, t)) if who == 0 else ss(52.4, 52.6, t) * (1 - ss(53.6, 53.8, t))
    p['down'] *= 1 - .55 * side; p['look'] = s * .55 * side  # 余光往旁边一瞟
    if t > 54:
        u = ss(54.5, 54.95, t) * (1 - ease(64.2, 65.4, t)); p['look'] = max(abs(p['look']), u) * s
        p['smile'] = lerp(p['smile'], 1, ss(54.9, 55.3, t)) if t < 64.4 else lerp(1, .3, ss(64.4, 65.4, t))
        p['open'] = .8 * ss(55, 55.3, t) * (1 - ss(63.9, 64.6, t)); p['wave'] = ss(55.0, 55.5, t) * (1 - ss(63.8, 64.6, t)); p['worry'] *= 1 - ss(54.2, 54.6, t)
    return p

def window(c, who, x, t, lit):
    c.save(); c.translate(x, 0); r = 141
    clip = skia.Path(); clip.addCircle(0, 0, r); c.save(); c.clipPath(clip, True)
    a, b, d = (0xffdf9d, 0xe99a4c, 0x7e3b26)
    c.drawCircle(0, 0, r, radial(0, -34, 190, [rgb(a), rgb(b), rgb(d)], [0, .5, 1]))
    # 屋里：架子、小旗
    c.drawRect(skia.Rect.MakeXYWH(-140, -52, 74, 5), fill(rgb(0x7c3f25, .7))); c.drawRect(skia.Rect.MakeXYWH(70, -40, 74, 5), fill(rgb(0x7c3f25, .7)))
    for i, (bx, h, col) in enumerate(((-118, 30, 0x9c4a35), (-108, 36, 0x3f6d72), (-98, 27, 0xd9a24a), (-88, 33, 0x7a4a5e), (92, 26, 0x3f6d72), (103, 32, 0xb8553a), (114, 24, 0xd9a24a))):
        c.drawRect(skia.Rect.MakeXYWH(bx, (-52 if bx < 0 else -40) - h, 9, h), fill(rgb(col, .75)))
    c.drawPath(path(('M', -132, -86), ('Q', 0, -128 + 34, 132, -86)), line(rgb(0x6b3520, .7), 2))
    for i in range(7):
        u = (i + .5) / 7; bx = -132 + 264 * u; by = -86 - 2 * u * (1 - u) * 8 + 5; col = (0xffe39a, 0xff9d6b)[i % 2]; glow(c, bx, by, 15, col, .5); c.drawCircle(bx, by, 3.6, fill(rgb(0xfff4cf)))
    c.save(); c.translate(0, 8); c.scale(1.16, 1.16); person(c, who, t, mood(who, t)); c.restore()
    if lit < .999: c.drawCircle(0, 0, r, fill(rgb(0x0b1230, .62 * (1 - lit))))
    c.drawCircle(0, 0, r, radial(0, 0, r, [rgb(0, 0), rgb(0, 0), rgb(0x2a0f14, .55)], [0, .72, 1]))
    c.drawPath(path(('M', -96, -92), ('Q', -40, -136, 24, -134), ('Q', -44, -112, -108, -36), ('Z',)), fill(rgb(0xffffff, .10)))
    c.drawPath(path(('M', -120, 124), ('Q', -66, 119, -20, 127), ('Q', 40, 132, 110, 123), ('L', 120, 150), ('L', -120, 150), ('Z',)), linear((0, 112), (0, 142), [rgb(0xf4f8ff, .95), rgb(0xb7c6ee, .95)]))
    c.restore()
    ring = skia.GradientShader.MakeSweep(0, 0, [rgb(v) for v in (0x8e5a2a, 0x57321a, 0xa8753a, 0xf7dda0, 0xffefc2, 0xc08a45, 0x8e5a2a)], [0, .18, .40, .56, .66, .84, 1])
    c.drawCircle(0, 0, 150, skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=20, Shader=ring))
    c.drawCircle(0, 0, 160.5, line(rgb(0x1d0d0c, .8), 2.4)); c.drawCircle(0, 0, 140, line(rgb(0x2a1210, .8), 2.6)); c.drawCircle(0, 0, 153, line(rgb(0xfff0c8, .25), 1.6))
    for i in range(8):
        q = math.radians(i * 45 + 22.5); sx, sy = 150 * math.cos(q), 150 * math.sin(q); c.drawCircle(sx, sy, 5, fill(rgb(0x5a3519))); c.drawCircle(sx - .8, sy - 1, 3.6, fill(rgb(0xe8bf78))); c.drawLine(sx - 2.4, sy - 2, sx + 2.4, sy + 2, line(rgb(0x4a2a14), 1.4))
    c.restore()

# ---------- 指针、灯、烟花、雪、字幕 ----------
def clock(t):
    """真实时间：片头 23:59:00，第 60 秒零点。时针分针在零点各走一格。"""
    snap = 0.
    if t >= 60: q = t - 60; snap = 1 - math.exp(-q * 22) * math.cos(q * 48)
    sec = math.floor(t * 2 + 1e-6) / 2; f = t * 2 - math.floor(t * 2 + 1e-6)     # 每半秒跟着一颗牙跳一下
    sec += -.5 * math.exp(-f * 9) * math.cos(f * 13) if t >= .5 else 0
    return sec * 6, -6 + 6 * snap, -.5 + .5 * snap
def hands(c, t):
    s, m, h = clock(t); on = dial_light(t); gold, dark = 0xf0d193, 0x1a0f12
    def blade(a, L, w, tail):
        c.save(); c.rotate(a); p = path(('M', -w * .55, tail), ('L', -w * .42, -L * .62), ('Q', -w * 1.25, -L * .74, 0, -L), ('Q', w * 1.25, -L * .74, w * .42, -L * .62), ('L', w * .55, tail), ('Z',))
        c.save(); c.translate(10, 18); c.drawPath(p, fill(rgb(0x050914, .45))); c.restore()
        c.drawPath(p, linear((-w, 0), (w, 0), [rgb(0xe9cf98), rgb(0xb8925a), rgb(0x5f3d20)]) if on < .5 else fill(rgb(0x3b1a14))); c.drawPath(p, line(rgb(dark, .85), 5)); c.restore()
    blade(h, 640, 46, 40); blade(m, 872, 34, 40)
    c.save(); c.rotate(s); c.drawPath(path(('M', -4.5, 40), ('L', -2.6, -930), ('L', 2.6, -930), ('L', 4.5, 40), ('Z',)), fill(rgb(0xf0583f))); c.restore()

def bell(c, t):
    q = t - 60; a = 0.
    if q > -.45: a = 24 * math.sin((q + .45) * math.pi / 1.0) * math.exp(-max(0, q) * .10)
    c.save(); c.translate(0, -1930); c.rotate(a)
    c.drawPath(path(('M', -60, 40), ('C', -190, 70, -170, 330, -270, 470), ('L', 270, 470), ('C', 170, 330, 190, 70, 60, 40), ('Z',)), linear((-240, 0), (240, 0), [rgb(0xffd98c), rgb(0xb77a36), rgb(0x5b3219)]))
    c.drawRoundRect(skia.Rect.MakeXYWH(-286, 452, 572, 40), 20, 20, fill(rgb(0xd9a052))); c.drawCircle(-a * 3, 520, 44, fill(rgb(0x6a3f20))); c.restore()
    glow(c, 0, -1560, 620, 0xffb75e, .55 * ss(60, 60.3, t) * (1 - ss(64, 66, t)))

BURST = []
_r = random.Random(31)
for k, (tt, x, y, s, col) in enumerate([(60.12, 330, 300, 1.15, 0xffc861), (60.5, 1610, 250, 1.25, 0xff7d6b), (61.0, 170, 520, .8, 0x86e0ff), (61.35, 1770, 520, .95, 0xffe19a), (61.8, 480, 190, .95, 0xff9bc0), (62.0, 1450, 170, 1.3, 0xffc861), (62.6, 250, 330, 1.2, 0xff8b62), (63.0, 1690, 340, 1.05, 0x9be8d8), (63.5, 420, 440, .8, 0xffe19a)]):
    BURST.append((tt, x, y, s, col, [(_r.random() * 6.283, _r.random() ** .45, _r.random()) for _ in range(120)]))
def fireworks(c, t):
    for tt, x, y, s, col, P in BURST:
        q = t - tt
        if -.7 < q < 0:
            u = (q + .7) / .7; yy = lerp(H * .9, y, 1 - (1 - u) ** 2); c.drawLine(x, yy + 46 * (1 - u), x, yy, line(rgb(0xffe2a8, .75 * (1 - u * .4)), 2.4))
        if not 0 <= q < 2.4: continue
        fade = (1 - q / 2.4) ** 1.5; R = 215 * s * (1 - math.exp(-q * 2.9)); g = 34 * q * q
        glow(c, x, y, 330 * s, col, .42 * math.exp(-q * 3.2) + .06 * fade)
        for a, v, k in P:
            for j in range(3):
                q2 = max(0, q - j * .05); r2 = 215 * s * (1 - math.exp(-q2 * 2.9)) * v; px = x + r2 * math.cos(a); py = y + r2 * math.sin(a) + 34 * q2 * q2
                tw = .6 + .4 * math.sin(q * 26 + k * 50) if q > .9 else 1
                c.drawCircle(px, py, 3.1 - j * .7, fill(rgb(0xffffff if j == 0 and q < .35 else col, fade * tw * (1 - j * .3)), BlendMode=skia.BlendMode.kPlus))

_s = random.Random(77); FLAKES = [(_s.random(), _s.random(), _s.random(), _s.random()) for _ in range(150)]
def snow(c, t, a):
    if a <= .01: return
    for u, v, w, k in FLAKES:
        y = ((v + t * (.028 + .05 * w)) % 1.1 - .05) * H; x = (u + .012 * math.sin(t * .8 + k * 9) + t * .004) % 1 * W; c.drawCircle(x, y, 1.3 + 3.2 * w * w, fill(rgb(0xf3f7ff, a * (.25 + .5 * k))))

def subtitle(c, t):
    for a, b, s in STORY['cues']:
        if not a <= t < b: continue
        k = min(1, (t - a) / .16, (b - t) / .18); f = skia.Font(SERIF, 74); f.setSubpixel(True); f.setEdging(skia.Font.Edging.kAntiAlias)
        parts = [(q, i % 2) for i, q in enumerate(re.split(r'[{}]', s)) if q]; tr = 2.5
        w = sum(f.measureText(ch) + tr for q, _ in parts for ch in q) - tr; w -= f.measureText('。') * .5 if s.endswith('。') else 0; x = W / 2 - w / 2; y = 1012
        for pas in range(3):
            X = x
            for q, hi in parts:
                for ch in q:
                    if pas == 0: c.drawString(ch, X, y + 3, f, skia.Paint(AntiAlias=True, Color=rgb(0x03060f, .8 * k), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 7)))
                    elif pas == 1: c.drawString(ch, X, y, f, line(rgb(0x0a1022, .85 * k), 6))
                    else: c.drawString(ch, X, y, f, fill(rgb(0xffd27a if hi else 0xfdf8ec, k)))
                    X += f.measureText(ch) + tr

# ---------- 一帧 ----------
LUT = np.array([(v / 255 / 12.92 if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4) for v in range(256)], np.float32)
MAP = G.maps()
_sh = cv2.resize(np.pad(np.asarray(MAP[..., 4]), int(60 * G.S)), (492, 492), interpolation=cv2.INTER_AREA); SHADOW = cv2.GaussianBlur(_sh, (0, 0), 7).astype(np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); VIG = (1 - .40 * np.clip(np.hypot((xx - W / 2) / W * 1.75, (yy - H * .45) / H * 1.5) - .32, 0, 1) ** 1.5)[..., None].astype(np.float32); del xx, yy
FOOT = np.clip((np.arange(H, dtype=np.float32) - 830) / 130, 0, 1)[:, None, None]; FOOT = FOOT * FOOT * (3 - 2 * FOOT)
GRAIN = np.random.default_rng(1).normal(0, 1.5, (H + 64, W + 64, 1)).astype(np.float32)

class Frame:
    def __init__(s):
        s.buf = np.zeros((H, W, 4), np.uint8); s.lin = np.zeros((H, W, 3), np.float32)
        s.surf = skia.Surface(s.buf, colorType=skia.kRGBA_8888_ColorType)
    def render(s, t, sub=True, over=None):
        c = s.surf.getCanvas(); cx, cy, z = camera(t); d = separation(t); ox, oy = W / 2 - cx * z, H / 2 - cy * z
        if over: cx, cy, z = over; ox, oy = W / 2 - cx * z, H / 2 - cy * z
        dl = dial_light(t); world = lambda k=1.: (c.save(), c.translate(ox, oy), c.scale(z * k, z * k))
        c.save()
        if z < 1.12:
            c.drawPicture(SKY); fireworks(c, t)
            for pic, p in ((FAR, .30), (NEAR, .72)):
                zz = .30 * (z / .30) ** p; c.save(); c.translate(W / 2 - cx * zz, H / 2 - cy * zz); c.scale(zz, zz); c.drawPicture(pic); c.restore()
                c.drawRect(skia.Rect.MakeWH(W, H), linear((0, H * .55), (0, H), [rgb(0x5b5f9a, 0), rgb(0x5b5f9a, .16)]))
            world(); c.drawPicture(TOWER); bell(c, t); c.restore()
        world(); c.drawPicture(DIAL0)
        if dl > .002:
            R = 1300 * dl                      # 光从轴心一圈圈亮开，避免冷暖叠化发灰
            c.saveLayer(); c.drawPicture(DIAL1)
            c.drawRect(skia.Rect.MakeLTRB(-1100, -1100, 1100, 1100), radial(0, 0, max(R, 1), [rgb(0xffffff, 1), rgb(0xffffff, 1), rgb(0xffffff, 0)], [0, .78, 1], BlendMode=skia.BlendMode.kDstIn)); c.restore()
        hands(c, t)
        if 55.4 < t < 60.2:                    # 每过一颗牙，一点光沿分针往上走
            for k in range(2):
                q = (t * 2 - k) % 2 / 2; m = math.radians(clock(t)[1]); r = 860 * q; glow(c, r * math.sin(m), -r * math.cos(m), 150, 0xffc061, 1.0 * math.sin(math.pi * min(1, q * 1.02)) * ss(55.4, 56, t))
        dim = clamp((math.log(z) - math.log(.42)) / (math.log(.86) - math.log(.42)))      # 近景只留齿轮：四周收暗
        if dim > .01:
            c.drawRect(skia.Rect.MakeLTRB(-3000, -3000, 3000, 3000), radial(0, 0, 1150, [rgb(0x071325, 0), rgb(0x071325, .30 * dim), rgb(0x061021, .80 * dim), rgb(0x050d1c, .95 * dim)], [0, .34, .66, 1]))
        c.restore(); c.restore()
        s.surf.flushAndSubmit() if hasattr(s.surf, 'flushAndSubmit') else None
        metal.to_lin(s.buf, s.lin, LUT)
        aL, aR = angles(t); fl, fr = focus(t); gs = ((-380 - d, aL, fl, 0), (380 + d, aR, fr, 1))
        for mode in range(3):
            for gx, a, f, side in gs: metal.gear(s.lin, MAP, SHADOW, metal.GROOVE, ox, oy, z, gx, 0., a, 1 - 2 * side, mode, .55 * f + .1, 1., dl * .8)
        metal.to_srgb(s.lin, s.buf)
        world()
        for gx, a, f, side in gs:
            for i in range(N):
                q = a + 2 * math.pi * (i if side else -i) / N
                lx, ly = gx + LAMP_R * math.cos(q), LAMP_R * math.sin(q); on, pop = lamp(i, side, t)
                c.drawCircle(lx, ly, 12.5, radial(lx - 3, ly - 4, 17, [rgb(0x7a6a58), rgb(0x3a2c26), rgb(0x150d10)])); c.drawCircle(lx - 3.6, ly - 4.4, 2.8, fill(rgb(0xffffff, .55)))
                if on > .01:
                    c.drawCircle(lx, ly, 12.5, radial(lx, ly, 13, [rgb(0xfffbe6, on), rgb(0xffdc86, on), rgb(0xff9f3f, on)])); glow(c, lx, ly, 88 + 80 * pop, 0xffa63f, (.62 + .35 * pop) * on * (1 - .55 * dl))
            glow(c, gx, 0, 330, 0xff9b45, .16 * f); window(c, side, gx, t, f)
        c.restore()
        if dl > .01: glow(c, ox, oy, 2300 * z, 0xff9b45, .13 * dl)
        snow(c, t, ss(56.4, 58.6, t) * (1 - ss(64.8, 66.2, t)))
        # 光晕、暗角、颗粒
        small = cv2.resize(s.buf[..., :3], (W // 4, H // 4), interpolation=cv2.INTER_AREA).astype(np.float32); hot = np.clip(small - 165, 0, 255) * 1.3 * (1 - .5 * dl)
        bl = cv2.GaussianBlur(hot, (0, 0), 5) * .5 + cv2.GaussianBlur(hot, (0, 0), 20) * .6; img = s.buf[..., :3].astype(np.float32); img += cv2.resize(bl, (W, H), interpolation=cv2.INTER_LINEAR) * .42
        k = ss(45.97, 45.99, t) * (1 - ss(53.98, 54, t)) * .62 + ss(55.4, 56.2, t) * (1 - ss(59.1, 59.9, t)) * .50      # 亮铜和雪檐上，给字幕留一块暗底
        if k > .002: img *= 1 - k * FOOT
        img *= VIG; f = int(round(t * 30)); gy, gx = (f * 37) % 64, (f * 53) % 64; img += GRAIN[gy:gy + H, gx:gx + W]
        s.buf[..., :3] = np.clip(img, 0, 255).astype(np.uint8)
        if sub: subtitle(c, t)
        return s.buf
