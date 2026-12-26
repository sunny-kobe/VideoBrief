"""黄铜齿轮的逐像素光照。法线随齿轮转，灯不转，所以高光停在原地。"""
import math, numpy as np
from numba import njit
from gear import S, EXT

rng = np.random.default_rng(3)
_n = rng.random(4096); GROOVE = (np.convolve(_n, np.ones(3) / 3, 'same') - .5).astype(np.float32)

@njit(cache=True, fastmath=True)
def _tap(M, x, y, out):
    n = M.shape[0]; u = (x + EXT) * S - .5; v = (y + EXT) * S - .5
    i = int(math.floor(u)); j = int(math.floor(v))
    if i < 0 or j < 0 or i >= n - 1 or j >= n - 1:
        out[4] = 0.; return
    f = u - i; g = v - j
    for c in range(5):
        out[c] = (M[j, i, c] * (1 - f) + M[j, i + 1, c] * f) * (1 - g) + (M[j + 1, i, c] * (1 - f) + M[j + 1, i + 1, c] * f) * g

@njit(cache=True, fastmath=True)
def _alpha(M, x, y):
    n = M.shape[0]; u = (x + EXT) * S - .5; v = (y + EXT) * S - .5
    i = int(math.floor(u)); j = int(math.floor(v))
    if i < 0 or j < 0 or i >= n - 1 or j >= n - 1: return 0.
    f = u - i; g = v - j
    return (M[j, i, 4] * (1 - f) + M[j, i + 1, 4] * f) * (1 - g) + (M[j + 1, i, 4] * (1 - f) + M[j + 1, i + 1, 4] * f) * g

@njit(cache=True, fastmath=True)
def _soft(A, x, y):
    n = A.shape[0]; k = n / (2 * (EXT + 60)); u = (x + EXT + 60) * k - .5; v = (y + EXT + 60) * k - .5
    i = int(math.floor(u)); j = int(math.floor(v))
    if i < 0 or j < 0 or i >= n - 1 or j >= n - 1: return 0.
    f = u - i; g = v - j
    return (A[j, i] * (1 - f) + A[j, i + 1] * f) * (1 - g) + (A[j + 1, i] * (1 - f) + A[j + 1, i + 1] * f) * g

@njit(cache=True, fastmath=True)
def gear(img, M, SH, groove, ox, oy, zoom, gx, gy, ang, ang_sign, mode, warm, cool, dial):
    """mode 0 影子，1 侧壁，2 正面。ox,oy 是世界原点在屏幕上的位置。"""
    H, W = img.shape[0], img.shape[1]; ca = math.cos(ang); sa = math.sin(ang)
    R = (EXT + 60) * zoom; cx = ox + gx * zoom; cy = oy + gy * zoom
    x0 = max(0, int(cx - R)); x1 = min(W, int(cx + R) + 1); y0 = max(0, int(cy - R)); y1 = min(H, int(cy + R + 40 * zoom) + 1)
    s = np.zeros(5, np.float32)
    ns = 4 if zoom < .8 else (3 if zoom < 1.4 else 7); blur = 2 * math.pi / 8 / 30 * .5 * (1 if ang_sign > 0 else -1)   # 半帧快门
    ox4 = (-.25, .25, -.25, .25); oy4 = (-.25, -.25, .25, .25); at4 = (-.375, .125, .375, -.125); at3 = (-.333, 0., .333)
    cc = np.zeros(7); sc = np.zeros(7)
    for q in range(ns):
        w = ang + blur * (at4[q] if ns == 4 else (at3[q] if ns == 3 else (q - 3) / 7.)); cc[q] = math.cos(w); sc[q] = math.sin(w)
    lx, ly, lz = -.46, -.60, .655
    hx, hy, hz = lx, ly, lz + 1.; hl = math.sqrt(hx * hx + hy * hy + hz * hz); hx /= hl; hy /= hl; hz /= hl
    for y in range(y0, y1):
        for x in range(x0, x1):
            wx = (x + .5 - cx) / zoom; wy = (y + .5 - cy) / zoom
            if mode == 0:
                qx = wx - 16; qy = wy - 30; r2 = qx * qx + qy * qy
                if r2 > (EXT + 58) ** 2: continue
                a = _soft(SH, qx * ca + qy * sa, -qx * sa + qy * ca) * .62
                if a > .003:
                    for c in range(3): img[y, x, c] *= (1 - a * (1 - .18 * c * .5))
                continue
            if mode == 1:
                if wx * wx + (wy - 7) ** 2 > (EXT + 12) ** 2: continue
                a = 0.
                for k in range(1, 5):
                    qy = wy - k * 3.4; b = _alpha(M, wx * ca + qy * sa, -wx * sa + qy * ca)
                    if b > a: a = b
                if a > .003:
                    g = .5 + .5 * math.exp(-((wx + 120) / 260) ** 2)
                    c0 = .105 * g + .10 * warm; c1 = .058 * g + .045 * warm; c2 = .040 * g + .012 * warm
                    img[y, x, 0] = img[y, x, 0] * (1 - a) + a * c0; img[y, x, 1] = img[y, x, 1] * (1 - a) + a * c1; img[y, x, 2] = img[y, x, 2] * (1 - a) + a * c2
                continue
            R0 = 0.; G0 = 0.; B0 = 0.; A0 = 0.
            if 1:
                for q in range(ns):
                    vx = wx + (ox4[q] / zoom if ns == 4 else 0.); vy = wy + (oy4[q] / zoom if ns == 4 else 0.)
                    r = math.sqrt(vx * vx + vy * vy)
                    if r > EXT or r < 120: continue
                    _tap(M, vx * cc[q] + vy * sc[q], -vx * sc[q] + vy * cc[q], s)
                    a = s[4]
                    if a < .004: continue
                    nx = s[0] * ca - s[1] * sa; ny = s[0] * sa + s[1] * ca
                    nz = math.sqrt(max(.02, 1 - nx * nx - ny * ny)); ao = s[2]; po = s[3]
                    tx = -vy / r; ty = vx / r
                    gi = r * 4.; g0 = int(gi); gf = gi - g0
                    gr = groove[g0 & 4095] * (1 - gf) + groove[(g0 + 1) & 4095] * gf
                    dif = max(0., nx * lx + ny * ly + nz * lz)
                    th = tx * hx + ty * hy - (nx * tx + ny * ty) * hz + gr * .10
                    st = max(0., 1 - th * th)
                    fan = st ** 26 * (.5 + .5 * dif) ; sheen = st ** 5
                    nh = max(0., nx * hx + ny * hy + nz * hz); glint = nh ** 90 * (1 - nz) * 14
                    rx = 2 * nz * nx; ry = 2 * nz * ny              # 简化环境反射：上冷下暖
                    up = .5 - .5 * ry; env = .10 + .34 * up * up
                    # 窗里的灯
                    px = -vx; py = -vy; pz = 46.; pl = math.sqrt(px * px + py * py + pz * pz)
                    wl = max(0., (nx * px + ny * py + nz * pz) / pl) / (1 + (r / 210) ** 2) * warm * 3.0
                    # 钟面亮起时的背光
                    edge = (1 - nz) * dial
                    k = po * ao
                    lum = (.012 + .13 * dif + .62 * fan + .10 * sheen + env * .30) * k * (1 - .30 * dial) + glint * .62
                    lum *= 1 + gr * .30
                    cr = lum * 1.0; cg = lum * (.60 + .05 * up); cb = lum * (.205 + .13 * up)
                    cr += wl * .60 * k + edge * .55; cg += wl * .28 * k + edge * .36; cb += wl * .075 * k + edge * .15
                    bl = cool * max(0., nx * .55 + ny * .35 + .02) * .5; cr += bl * .20; cg += bl * .42; cb += bl * .62
                    R0 += cr * a; G0 += cg * a; B0 += cb * a; A0 += a
            if A0 <= 0: continue
            n2 = ns; a = A0 / n2
            img[y, x, 0] = img[y, x, 0] * (1 - a) + R0 / n2; img[y, x, 1] = img[y, x, 1] * (1 - a) + G0 / n2; img[y, x, 2] = img[y, x, 2] * (1 - a) + B0 / n2

@njit(cache=True, fastmath=True)
def to_lin(src, dst, lut):
    for y in range(src.shape[0]):
        for x in range(src.shape[1]):
            for c in range(3): dst[y, x, c] = lut[src[y, x, c]]

@njit(cache=True, fastmath=True)
def to_srgb(src, dst):
    for y in range(src.shape[0]):
        for x in range(src.shape[1]):
            for c in range(3):
                v = src[y, x, c]
                if v > .7: v = .7 + .3 * (1 - math.exp(-(v - .7) / .3))      # 柔肩
                v = 12.92 * v if v < .0031308 else 1.055 * v ** (1 / 2.4) - .055
                dst[y, x, c] = np.uint8(min(255., max(0., v * 255 + .5)))
            dst[y, x, 3] = 255
