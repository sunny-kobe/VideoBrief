#!/bin/sh
set -eu
here=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
cd "$here/../.."
mkdir -p output
out=$(mktemp -d "$PWD/output/moon-stair-replay.XXXXXX")
cd "$out"
printf '本次实验目录：%s\n' "$out"
node "$here/score.mjs"
ffmpeg -v error -f s16le -ar 48000 -ac 2 -i master.pcm -c:a pcm_s16le score.wav
node "$here/run.mjs" full
ffmpeg -v error -xerror -i 听见一座楼梯.mp4 -f null -
ffmpeg -v error -i 听见一座楼梯.mp4 -vn -ar 48000 -ac 1 -f f32le decoded.raw
node "$here/audit.mjs"
