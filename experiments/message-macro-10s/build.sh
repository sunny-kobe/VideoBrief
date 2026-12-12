set -eu
o=../../output/message-macro-10s
mkdir -p "$o"
TMPDIR="$PWD/$o/" clang++ -std=c++20 -O3 -ffast-math -mcpu=native macro.cpp -o "$o/render"
