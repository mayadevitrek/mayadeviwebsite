#!/usr/bin/env bash
# Rebuild the compact mobile artwork and display fonts after replacing source files.
# Requires ffmpeg with libaom-av1 and FontTools with WOFF2 support.
set -eu
mkdir -p public/images/mobile public/fonts
for style in normal italic; do
  weight=400
  if [ "$style" = italic ]; then weight=375; fi
  python3 -m fontTools varLib.instancer -q node_modules/@fontsource-variable/newsreader/files/newsreader-latin-standard-"$style".woff2 \
    opsz=60 wght="$weight" --no-recalc-timestamp -o "public/fonts/news-$style.woff2"
done
for name in annapurna-wide gokyo-wide everest annapurna manaslu langtang mustang gokyo dawn-portrait; do
  ffmpeg -v error -y -i "public/images/$name.webp" -frames:v 1 -vf 'scale=740:-2:flags=lanczos' \
    -c:v libaom-av1 -pix_fmt yuv420p -cpu-used 5 -crf 32 -still-picture 1 -threads 3 "public/images/mobile/$name.avif"
done
