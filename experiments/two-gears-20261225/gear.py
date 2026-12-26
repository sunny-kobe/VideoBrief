"""齿轮几何与贴图。单位：世界单位，1 单位 = 镜头 1 倍时的 1 像素。"""
import json, math, os
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
STORY = json.load(open(os.path.join(HERE, 'story.json'), encoding='utf-8'))
N = STORY['teeth']; TURN = STORY['secondsPerTurn']
OMEGA = 2 * math.pi / TURN              # 全片唯一的角速度，任何镜头都不改
RP, RA, RF = 380.0, 420.0, 333.0        # 节圆、齿顶、齿根
RB = RP * math.cos(math.radians(20))
BACKLASH = 5.0
RIM_IN, HUB_OUT, WINDOW = 270.0, 192.0, 138.0
LAMP_R = 300.5
EXT = 432.0
S = 2.3                                  # 贴图每单位像素

def angles(t):
    """左轮顺时针，右轮逆时针；大小永远相等。t=0 时左轮 0 号牙正对啮合点。"""
    a = OMEGA * t
    return a, math.pi - a + math.pi / N

def inv(p): return math.tan(p) - p

def outline():
    half = math.pi / (2 * N) - BACKLASH / (4 * RP)
    ip = inv(math.radians(20)); pts = []
    rs = np.linspace(RB, RA, 14)
    flank = [(r, half + ip - inv(math.acos(min(1, RB / r)))) for r in rs]
    root_half = flank[0][1] + 0.012
    for k in range(N):
        c = 2 * math.pi * k / N
        side = [(RF, root_half)] + flank
        for r, h in side: pts.append((r, c - h))
        for r, h in reversed(side): pts.append((r, c + h))
        n0 = c + root_half; n1 = c + 2 * math.pi / N - root_half
        for a in np.linspace(n0, n1, 8)[1:-1]: pts.append((RF, a))
    return np.array([(r * math.cos(a), r * math.sin(a)) for r, a in pts])

def body_mask(scale):
    size = int(2 * EXT * scale); q = 4
    m = np.zeros((size * 2, size * 2), np.uint8); k = scale * 2; c = size
    def ip(p): return np.round((np.asarray(p) * k + c) * 16).astype(np.int32)
    cv2.fillPoly(m, [ip(outline())], 255, cv2.LINE_AA, 4)
    cv2.circle(m, (c * 16, c * 16), int(RIM_IN * k * 16), 0, -1, cv2.LINE_AA, 4)
    sp = np.zeros_like(m)
    for i in range(6):
        a = 2 * math.pi * i / 6 + math.pi / 16
        ca, sa = math.cos(a), math.sin(a)
        prof = [(150, 41)] + [(HUB_OUT + 15 - 22 * math.cos(q), 41 - 22 * math.sin(q)) for q in np.linspace(0, math.pi / 2, 14)] \
             + [(244 + 26 * math.sin(q), 45 - 26 * math.cos(q)) for q in np.linspace(0, math.pi / 2, 14)] + [(290, 45)]      # 两头各一段真圆角
        poly = [(r * ca - w * sa, r * sa + w * ca) for r, w in prof] + [(r * ca + w * sa, r * sa - w * ca) for r, w in reversed(prof)]
        cv2.fillPoly(sp, [ip(poly)], 255, cv2.LINE_AA, 4)
    m = np.maximum(m, sp)
    hub = np.zeros_like(m); cv2.circle(hub, (c * 16, c * 16), int(HUB_OUT * k * 16), 255, -1, cv2.LINE_AA, 4)
    m = np.maximum(m, hub)
    cv2.circle(m, (c * 16, c * 16), int(130 * k * 16), 0, -1, cv2.LINE_AA, 4)
    # 倒小圆角：先糊再收，避免刀切感
    m = cv2.GaussianBlur(m, (0, 0), 3.2 * k / 4.6)
    f = np.clip((m.astype(np.float32) / 255 - .5) * 5 + .5, 0, 1)
    return cv2.resize(f, (size, size), interpolation=cv2.INTER_AREA)

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def maps():
    """返回 float32 [H,W,5]：法线xy、凹处遮蔽、抛光、透明度。"""
    path = '/tmp/two-gears-map.npy'
    if os.path.exists(path): return np.load(path, mmap_mode='r')
    m = body_mask(S); size = m.shape[0]
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32); xx = (xx + .5) / S - EXT; yy = (yy + .5) / S - EXT
    r = np.hypot(xx, yy)
    big = cv2.resize(m, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)                 # 放大三倍量距离，倒角才没有锯齿
    d = cv2.GaussianBlur(cv2.resize(cv2.distanceTransform((big > .5).astype(np.uint8), cv2.DIST_L2, 5), (size, size), interpolation=cv2.INTER_AREA) / (3 * S), (0, 0), 1.2); del big
    h = 8 * np.sqrt(np.clip(1 - (1 - np.clip(d / 9, 0, 1)) ** 2, 0, 1))      # 外圈倒角
    h -= 3.2 * (smooth(280, 284, r) - smooth(316, 320, r))                    # 轮缘内的下沉环带
    h += 4.0 * (1 - smooth(182, 188, r))                                      # 轮毂台阶
    h -= 1.8 * np.exp(-((r - 326) / 1.6) ** 2)
    h -= 1.6 * np.exp(-((r - 176) / 1.4) ** 2)
    for i in range(N):                                                        # 灯座
        a = 2 * math.pi * i / N; q = np.hypot(xx - LAMP_R * math.cos(a), yy - LAMP_R * math.sin(a))
        h += 3.0 * np.exp(-((q - 16.5) / 2.2) ** 2) - 5 * (1 - smooth(12, 15, q))
    h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), .8 * S)
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8 * S; gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8 * S
    l = np.sqrt(gx * gx + gy * gy + 1)
    ao = np.clip(1 + (h - cv2.GaussianBlur(h, (0, 0), 9 * S)) / 9, .35, 1.12)
    rng = np.random.default_rng(7)
    blot = cv2.GaussianBlur(cv2.resize(rng.random((64, 64)).astype(np.float32), (size, size), interpolation=cv2.INTER_CUBIC), (0, 0), 8)
    polish = np.clip(.92 + (blot - .5) * .16, .7, 1.05)
    out = np.dstack([-gx / l, -gy / l, ao, polish, m]).astype(np.float32)
    np.save(path, out); return out

def overlap(t, dist=2 * RP, scale=1.5):
    """两轮掩膜重叠像素数，用来证明啮合时没有穿齿。"""
    o = (outline() * 1.0)
    def draw(cx, a):
        im = np.zeros((int(900 * scale), int(1700 * scale)), np.uint8); c, s = math.cos(a), math.sin(a)
        p = np.c_[o[:, 0] * c - o[:, 1] * s + 850 + cx, o[:, 0] * s + o[:, 1] * c + 450] * scale
        cv2.fillPoly(im, [np.round(p * 16).astype(np.int32)], 1, cv2.LINE_8, 4); return im
    a, b = angles(t); L = draw(-dist / 2, a); R = draw(dist / 2, b)
    return int((L & R).sum()), L, R
if __name__ == '__main__':
    print('重叠', [overlap(t)[0] for t in np.linspace(0, .5, 26)])
    m = maps(); print(m.shape, m[..., 2].min(), m[..., 2].max())
