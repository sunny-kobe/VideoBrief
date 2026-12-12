#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
o=../../output/message-macro-10s
sh build.sh
w=${1:-1920}
samples=${2:-48}
name=${3:-Photon}
export TMPDIR="$PWD/$o/"
time "$o/render" "$w" "$samples" 0 0 299 1 | ffmpeg -v error -n -f rawvideo -pix_fmt rgb24 -s "${w}x$((w*9/16))" -r 30 -i - -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset slow -crf 14 -movflags +faststart "$o/$name-silent.mp4"
