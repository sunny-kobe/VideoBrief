"""python3 audit.py v1   直接量成片：两轮转速、逐镜抽帧、手机尺寸、字幕、技术规格。"""
import sys, os, json, subprocess, math, hashlib
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ST = json.load(open(HERE + '/story.json', encoding='utf-8')); D = os.path.realpath(f'{HERE}/../../output/two-gears-20261225/{sys.argv[1]}'); V = D + '/两个齿轮.mp4'
from draw import camera, separation
cap = cv2.VideoCapture(V); FPS = 30
def grab(ts):
    out = {}; want = sorted({min(2159, int(round(t * FPS))) for t in ts}); k = 0; cap.set(cv2.CAP_PROP_POS_FRAMES, 0); f = 0
    while k < len(want):
        ok, im = cap.read()
        if not ok: break
        if f == want[k]: out[f] = im; k += 1
        f += 1
    return out
def ring(im, t, side):                      # 齿圈展开成一条，取轮廓
    cx, cy, z = camera(t); gx = (380 + separation(t)) * side; X, Y = 960 + (gx - cx) * z, 540 - cy * z
    a = np.arange(1440) * 2 * np.pi / 1440; r = np.linspace(268, 332, 24)[:, None] * z     # 轮缘与灯座
    p = cv2.remap(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32), (X + r * np.cos(a)).astype(np.float32), (Y + r * np.sin(a)).astype(np.float32), cv2.INTER_LINEAR)
    r2 = np.linspace(395, 414, 8)[:, None] * z; q = cv2.remap(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32), (X + r2 * np.cos(a)).astype(np.float32), (Y + r2 * np.sin(a)).astype(np.float32), cv2.INTER_LINEAR)
    return q.mean(0)
def phase(s): return np.angle(np.fft.fft(s - s.mean())[16])   # 16 齿的基频相位
def speed():
    print('段落            左轮°/秒   右轮°/秒')
    for name, a, b in (('盯左', .2, 7.4), ('盯右', 8.4, 15.6), ('数牙', 18, 26), ('拉开后', 33, 40.8), ('重新咬合', 42.2, 45.6), ('结尾', 67, 71.8)):
        ts = np.arange(a, b, .1); im = grab(ts); r = []
        for side in (-1, 1):
            ph = np.unwrap([phase(ring(im[int(round(t * FPS))], t, side)) for t in ts]); r.append(-np.degrees(np.polyfit(ts, ph, 1)[0]) / 16)
        print(f'{name:<10}\t{r[0]:+.3f}\t{r[1]:+.3f}')
def sheet(ts, name, w, cols):
    im = grab(ts); L = [cv2.resize(im[min(2159, int(round(t * FPS)))], (w, w * 9 // 16), interpolation=cv2.INTER_AREA) for t in ts]
    while len(L) % cols: L.append(np.zeros_like(L[0]))
    cv2.imencode('.jpg', np.vstack([np.hstack(L[i:i + cols]) for i in range(0, len(L), cols)]), [1, 90])[1].tofile(f'{D}/{name}')
if __name__ == '__main__':
    print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt,sample_rate,channels,duration:format=duration,size', '-of', 'compact', V], capture_output=True, text=True).stdout)
    print('黑场/冻结：', subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', V, '-vf', 'blackdetect=d=0.05,freezedetect=n=-60dB:d=0.4', '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr.count('_start') or '无')
    speed(); C = [c[0] for c in ST['cuts']] + [ST['seconds']]
    sheet([t for a, b in zip(C, C[1:]) for t in (a + .02, (a + b) / 2, b - .05)], '逐镜首中末.jpg', 640, 3)
    sheet([(a + b) / 2 for a, b, _ in ST['cues']], '手机尺寸字幕.jpg', 390, 4)
    f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000))
    open(D + '/两个齿轮.srt', 'w', encoding='utf-8').write('\n'.join(f'{i + 1}\n{f(a)} --> {f(b)}\n{s.replace("{", "").replace("}", "")}\n' for i, (a, b, s) in enumerate(ST['cues'])))
    print('SHA256', hashlib.sha256(open(V, 'rb').read()).hexdigest())
