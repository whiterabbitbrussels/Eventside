#!/usr/bin/env bash
# Encodes the frames from make-hero-frames.mjs into the two background loops.
# Needs an ffmpeg with libvpx; the one bundled with Playwright works:
#   FFMPEG=/opt/pw-browsers/ffmpeg-*/ffmpeg-linux ./scripts/encode-hero-loop.sh
set -euo pipefail
FF="${FFMPEG:-ffmpeg}"
OUT=src/assets/media
cat frames/*.jpg | "$FF" -hide_banner -loglevel error -f image2pipe -vcodec mjpeg \
  -framerate 24 -i pipe:0 -c:v libvpx -b:v 900k -crf 33 -deadline good -cpu-used 2 \
  -an -f webm "file:$OUT/hero-loop.webm" -y
cat frames/*.jpg | "$FF" -hide_banner -loglevel error -f image2pipe -vcodec mjpeg \
  -framerate 24 -i pipe:0 -c:v libvpx -b:v 420k -crf 40 -deadline good -cpu-used 2 \
  -vf scale=960:540 -an -f webm "file:$OUT/hero-loop-lite.webm" -y
