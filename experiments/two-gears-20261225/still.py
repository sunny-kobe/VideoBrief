import sys, time, cv2, numpy as np
from draw import Frame, W, H
f = Frame(); out = []
for a in sys.argv[2:]:
    q = time.time(); im = f.render(float(a))[..., :3][..., ::-1].copy(); print(a, round(time.time() - q, 2)); out.append(im)
    if len(sys.argv) < 5: cv2.imwrite(f'{sys.argv[1]}-{a}.jpg', im, [1, 93])
if len(out) > 2:
    k = 3; r = [cv2.resize(i, (640, 360), interpolation=cv2.INTER_AREA) for i in out]
    while len(r) % k: r.append(np.zeros_like(r[0]))
    cv2.imwrite(sys.argv[1] + '.jpg', np.vstack([np.hstack(r[i:i + k]) for i in range(0, len(r), k)]), [1, 92])
