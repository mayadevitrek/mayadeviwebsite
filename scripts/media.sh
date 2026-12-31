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

# Full-size AVIF covers and cards for desktop and mobile, with WebP fallbacks.
for name in dawn annapurna-wide gokyo-wide hero everest annapurna manaslu langtang mustang gokyo bloom bridge caravan dal-bhat dingboche gompa monastery namche pass tea; do
  ffmpeg -v error -y -i "public/images/$name.webp" -frames:v 1 \
    -c:v libaom-av1 -pix_fmt yuv420p -cpu-used 5 -crf 29 -still-picture 1 -threads 2 "public/images/$name.avif"
done

# Smaller photo downloads for narrow screens and gallery thumbnails.
mkdir -p public/images/sanctuary/compact
for file in public/images/sanctuary/[0-9]*.webp; do
  ffmpeg -v error -y -i "$file" -frames:v 1 -vf 'scale=1080:-2:flags=lanczos' \
    -c:v libwebp -quality 81 "public/images/sanctuary/compact/${file##*/}"
done

# Keep the original terrain for zooming and 3D, and the clouds for wide screens.
mkdir -p public/terrain/compact
for name in annapurna everest langtang manaslu mustang; do
  ffmpeg -v error -y -i "public/terrain/$name.webp" -frames:v 1 -vf 'scale=960:-2:flags=lanczos' \
    -c:v libwebp -quality 80 "public/terrain/compact/$name.webp"
done
for name in sunlit valley; do
  ffmpeg -v error -y -i "public/images/$name.webp" -frames:v 1 -vf 'scale=768:-2:flags=lanczos' \
    -c:v libwebp -quality 80 "public/images/mobile/$name.webp"
done
