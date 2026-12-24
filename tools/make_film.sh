#!/bin/sh
# Cuts the kitchen video into small silent clips, each in two sizes.
# Usage: sh tools/make_film.sh video.mp4      Each line below: name start length (seconds)
set -e
SRC="$1"
OUT="$(dirname "$0")/../public/film"
mkdir -p "$OUT"
while read -r name start len; do
  for size in "s 320 31 180k" "l 480 27 700k"; do
    set -- $size
    ffmpeg -v error -nostdin -y -ss "$start" -t "$len" -i "$SRC" -an \
      -vf "fps=25,hqdn3d=2:1.5:3:3,scale=$2:-2:flags=lanczos,format=yuv420p" \
      -c:v libx264 -profile:v main -preset veryslow -crf "$3" -maxrate "$4" -bufsize "$4" \
      -movflags +faststart "$OUT/$name-$1.mp4"
  done
done <<LIST
ghee 2.80 2.80
nuts 5.67 2.87
haldi 8.60 3.10
roast 15.30 2.90
shape 11.80 3.40
pack 18.27 3.30
LIST
ffmpeg -v error -nostdin -y -ss 2.80 -i "$SRC" -frames:v 1 -vf scale=480:-2 -quality 70 "$OUT/poster.webp"
