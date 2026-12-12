#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
o=../../output/message-macro-10s
name=${1:-Photon}
export TMPDIR="$PWD/$o/"
clang++ -O3 -std=c++17 sound.cpp -o "$o/sound"
"$o/sound" | ffmpeg -v error -n -i "$o/$name-silent.mp4" -f f32le -ar 48000 -ac 2 -i - -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "$o/$name.mp4"
ffmpeg -v error -xerror -i "$o/$name.mp4" -f null -
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,duration,nb_frames,channels,sample_rate -of json "$o/$name.mp4"
