"""python3 render.py v1            整片（分段渲染，可中断后续跑）
python3 render.py cover v1      封面
python3 render.py post v1       投稿用三种比例封面，写到 post/"""
import os, sys, subprocess, math
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../output/two-gears-20261225')
FPS, SEC, W, H = 30, 72, 1920, 1080; PART = 90
def part(a):
    import cv2; cv2.setNumThreads(1)
    dst = f'/tmp/tg/{a:05d}.mkv'
    if os.path.exists(dst): return
    from draw import Frame
    global _F
    try: _F
    except NameError: _F = Frame()
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '4', '-threads', '1', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', dst + '.part.mkv'], stdin=subprocess.PIPE)
    for f in range(a, min(a + PART, FPS * SEC)): p.stdin.write(_F.render(f / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0; os.rename(dst + '.part.mkv', dst)
def cover(ver):
    import skia, draw, cv2
    calm = lambda who, t: dict(look=.85 * (1 if who == 0 else -1), down=0., smile=-.1, worry=.9, wave=0., watch=0., open=0., blink=0)
    draw.mood = calm; draw.focus = lambda t: (1, 1); F = draw.Frame()
    for name, crop, z, size, y in (('封面.png', None, 1.0, 138, 1024), ('封面-4比3.png', 1440, .85, 138, 1000)):
        F.render(4.27, sub=False, over=(0, (72 if z == 1 else 96), z)); c = F.surf.getCanvas()
        f = skia.Font(draw.SERIF, size); s = [('哪个', 0), ('更快', 1), ('？', 0)]; w = sum(f.measureText(a) for a, _ in s) - size * .45; x = W / 2 - w / 2
        c.drawRect(skia.Rect.MakeWH(W, H), draw.linear((0, 760), (0, H), [draw.rgb(0x050c1a, 0), draw.rgb(0x050c1a, .72)]))
        for a, hi in s:
            c.drawString(a, x, y + 5, f, skia.Paint(AntiAlias=True, Color=draw.rgb(0x02050c, .9), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 14)))
            c.drawString(a, x, y, f, draw.line(draw.rgb(0x0a1022), 12)); c.drawString(a, x, y, f, draw.fill(draw.rgb(0xffcb62 if hi else 0xfdf8ec))); x += f.measureText(a)
        im = F.buf[..., 2::-1]; im = im if not crop else im[:, (W - crop) // 2:(W + crop) // 2]
        cv2.imencode('.png', im)[1].tofile(f'{OUT}/{ver}/{name}')
def post(ver):
    import skia, cv2, numpy as np, gear
    gear.STORY.update(width=1080, height=1440)          # 竖封单独画，横图裁不下两个齿轮
    import draw; w0, h0 = 1080, 1440
    draw.mood = lambda who, t: dict(look=.85 * (1 if who == 0 else -1), down=0., smile=-.1, worry=.9, wave=0., watch=0., open=0., blink=0)
    draw.focus = lambda t: (1, 1); F = draw.Frame(); z = .66; F.render(4.27, sub=False, over=(0, (h0 / 2 - 590) / z, z))
    c = F.surf.getCanvas(); f = skia.Font(draw.SERIF, 188); s = [('哪个', 0), ('更快', 1), ('？', 0)]; x = w0 / 2 - (sum(f.measureText(a) for a, _ in s) - 188 * .45) / 2; y = 1190
    for a, hi in s:
        c.drawString(a, x, y + 6, f, skia.Paint(AntiAlias=True, Color=draw.rgb(0x02050c, .9), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 16)))
        c.drawString(a, x, y, f, draw.line(draw.rgb(0x0a1022), 14)); c.drawString(a, x, y, f, draw.fill(draw.rgb(0xffcb62 if hi else 0xfdf8ec))); x += f.measureText(a)
    read = lambda n: cv2.imdecode(np.fromfile(f'{OUT}/{ver}/{n}', np.uint8), 1); os.makedirs(f'{OUT}/post', exist_ok=True)
    for n, im in (('竖封.jpg', F.buf[..., 2::-1]), ('横版.jpg', read('封面.png')), ('四三.jpg', read('封面-4比3.png'))): cv2.imencode('.jpg', im, [1, 94])[1].tofile(f'{OUT}/post/{n}')
if __name__ == '__main__':
    if sys.argv[1] == 'post': post(sys.argv[2]); sys.exit()
    os.makedirs('/tmp/tg', exist_ok=True)
    if sys.argv[1] == 'cover': cover(sys.argv[2]); sys.exit()
    ver = sys.argv[1]; dst = f'{OUT}/{ver}/两个齿轮.mp4'
    if os.path.exists(dst): sys.exit('这个版本已存在，换一个版本号')
    os.makedirs(f'{OUT}/{ver}', exist_ok=True)
    A = list(range(0, FPS * SEC, PART))
    with ProcessPoolExecutor(4) as ex: list(ex.map(part, A))
    subprocess.run([sys.executable, HERE + '/score.py', '/tmp/tg/score.wav'], check=True)
    open('/tmp/tg/list.txt', 'w').write(''.join(f"file '{a:05d}.mkv'\n" for a in A))
    tmp = '/tmp/tg/final.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', '/tmp/tg/list.txt', '-i', '/tmp/tg/score.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '224k', '-t', str(SEC), '-movflags', '+faststart', '-metadata', 'title=两个齿轮', '-metadata', 'artist=日常有因', tmp], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-i', tmp, '-f', 'null', '-'], check=True)
    subprocess.run(['cp', tmp, dst], check=True); print('完成', dst, os.path.getsize(dst))
