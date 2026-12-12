#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
o=../../output/message-macro-10s
name=${1:-Photon}
movie="$o/$name.mp4"
dest="$o/$name-frames"
mkdir -p "$dest"
ffprobe -v error -show_streams -of json "$movie" | python3 -c '
import sys,json
video,audio=json.load(sys.stdin)["streams"]
assert [video[k] for k in ("width","height","avg_frame_rate","nb_frames")]==[1920,1080,"30/1","300"]
assert video["duration"]==audio["duration"]=="10.000000"
assert audio["channels"]==2 and audio["sample_rate"]=="48000"
print("1920x1080 / 30 fps / 300 frames / 10 s / stereo 48 kHz")
'
ffmpeg -v error -xerror -i "$movie" -vf 'select=eq(n\,0)+eq(n\,28)+eq(n\,49)+eq(n\,83)+eq(n\,101)+eq(n\,131)+eq(n\,150)+eq(n\,184)+eq(n\,198)+eq(n\,209)+eq(n\,241)+eq(n\,273)+eq(n\,299)' -fps_mode vfr -frame_pts 1 "$dest/f%03d.png"
ffmpeg -v error -pattern_type glob -i "$dest/*.png" -vf 'select=eq(n\,1)+eq(n\,3)+eq(n\,4)+eq(n\,5)+eq(n\,8)+eq(n\,11),scale=768:432:flags=lanczos,tile=2x3:padding=4:color=0x070d14' -frames:v 1 -q:v 1 "$o/$name.jpg"
ffmpeg -v error -i "$movie" -vf 'scale=160:90,format=gray' -f rawvideo - | python3 -c '
import sys
a=sys.stdin.buffer.read()
n=160*90
assert len(a)==300*n
f=[a[i:i+n] for i in range(0,len(a),n)]
m=[sum(x)/n for x in f]
diff=[sum(abs(u-v) for u,v in zip(x,y))/n for x,y in zip(f,f[1:])]
assert min(diff)>0 and min(m)>1 and max(m)<253
print("Luma range", min(m),max(m),"largest frame differences",sorted(enumerate(diff),key=lambda x:-x[1])[:8])
'
ffmpeg -i "$movie" -af ebur128=peak=true -f null - 2>&1 | tail -14
shasum -a 256 "$movie"
