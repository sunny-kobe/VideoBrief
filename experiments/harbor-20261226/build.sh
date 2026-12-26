#!/bin/sh
# 在独立目录重建，不覆盖待投稿文件。仅处理本地素材。
set -eu
cd "$(dirname "$0")/../.."
assets=${1:-output/harbor-1226}
mkdir -p output
out=$(mktemp -d output/harbor-replay.XXXXXX)
echo "输出目录：$out"
cp experiments/harbor-20261226/*.mjs experiments/harbor-20261226/film.js "$out/"
cp "$assets/bay.png" "$assets/jam.png" "$assets/clear.png" "$out/"
cd "$out"
node run.mjs html
node run.mjs covers
if [ "${2:-all}" = covers ]; then exit 0; fi
cd ../..
cp "$assets/score.wav" "$out/score.wav"
cd "$out"
node mix.mjs
node run.mjs master 逆行的堵车-试映
node verify.mjs
