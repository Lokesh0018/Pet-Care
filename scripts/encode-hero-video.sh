#!/usr/bin/env bash
# Builds the cinematic hero video assets from one source clip.
# Usage: bash scripts/encode-hero-video.sh <source.mp4> [output-dir]
#
# Outputs (desktop 16:9 1920x1080 and mobile 4:5 720x900 portrait crop):
#   pet-hero-intro[-mobile].webm|mp4  full clip, 0s -> end, played once
#   pet-hero-loop[-mobile].webm|mp4   LOOP_START -> end (forward) then end -> LOOP_START (reversed)
#   pet-hero-poster[-mobile].webp     first frame (shown while the intro loads)
#   pet-hero-still[-mobile].webp      last frame (reduced motion / autoplay blocked)
set -euo pipefail

SRC="${1:?usage: encode-hero-video.sh <source.mp4> [output-dir]}"
OUT="${2:-public/video}"
FPS=24            # source frame rate (keep in sync with src/data/cinematicHero.ts)
LOOP_START=5      # seconds: forward/reverse loop boundary
CRF_DESK=31       # VP9 constant quality (lower = better/larger)
CRF_MOB=32
mkdir -p "$OUT"

# Source is full-range BT.709 (yuvj420p): convert to limited range so every browser shows the same colours
RANGE="in_range=pc:out_range=tv:flags=lanczos"
DESK="scale=1920:1080:$RANGE,format=yuv420p"
# Portrait 4:5 crop centred on where the dog sits (x 888-1752 of the 1920px frame)
MOB="crop=864:1080:888:0,scale=720:900:$RANGE,format=yuv420p"
COLOR=(-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv)
LOOP_FRAMES=$(( (10 - LOOP_START) * FPS ))   # frames in the forward half (source is 10s / 240 frames)

# Forward half = frames LOOP_START..end. Reverse half drops its first and last frame so the
# turnaround (end) and the wrap-around (LOOP_START) never show a frame twice.
loop_graph() {
  echo "[0:v]trim=start=$LOOP_START,setpts=PTS-STARTPTS,$1,split=2[f][r];[r]trim=start_frame=1:end_frame=$(( LOOP_FRAMES - 1 )),setpts=PTS-STARTPTS,reverse,setpts=PTS-STARTPTS[b];[f][b]concat=n=2:v=1:a=0,fps=$FPS[v]"
}

vp9() { # <name> <crf> <graph> [extra args...]
  local name=$1 crf=$2 graph=$3; shift 3
  local common=(-filter_complex "$graph" -map "[v]" -an -c:v libvpx-vp9 -crf "$crf" -b:v 0 -row-mt 1 -tile-columns 2 -g 48 -auto-alt-ref 1 -lag-in-frames 25 "${COLOR[@]}" "$@")
  ffmpeg -v error -y -i "$SRC" "${common[@]}" -deadline good -cpu-used 4 -pass 1 -passlogfile "$OUT/.$name" -f null -
  ffmpeg -v error -y -i "$SRC" "${common[@]}" -deadline good -cpu-used 2 -pass 2 -passlogfile "$OUT/.$name" "$OUT/$name.webm"
  rm -f "$OUT/.$name"*.log
}

h264() { # <name> <graph> [extra args...]
  local name=$1 graph=$2; shift 2
  ffmpeg -v error -y -i "$SRC" -filter_complex "$graph" -map "[v]" -an -c:v libx264 -crf 24 -preset slow -profile:v high -pix_fmt yuv420p -g 48 \
    "${COLOR[@]}" -movflags +faststart "$@" "$OUT/$name.mp4"
}

still() { # <name> <time|last> <filter>
  if [ "$2" = last ]; then
    ffmpeg -v error -y -sseof -0.2 -i "$SRC" -vf "$3" -update 1 -frames:v 1 -c:v libwebp -quality 78 "$OUT/$1.webp"
  else
    ffmpeg -v error -y -ss "$2" -i "$SRC" -vf "$3" -frames:v 1 -c:v libwebp -quality 78 "$OUT/$1.webp"
  fi
}

KF=(-force_key_frames "0,$LOOP_START")   # keyframe at the turnaround makes the first seek instant

echo "intro (desktop)";  vp9 pet-hero-intro "$CRF_DESK" "[0:v]$DESK[v]"
echo "loop (desktop)";   vp9 pet-hero-loop "$CRF_DESK" "$(loop_graph "$DESK")" "${KF[@]}"
echo "intro (mobile)";   vp9 pet-hero-intro-mobile "$CRF_MOB" "[0:v]$MOB[v]"
echo "loop (mobile)";    vp9 pet-hero-loop-mobile "$CRF_MOB" "$(loop_graph "$MOB")" "${KF[@]}"
echo "mp4 fallbacks"
h264 pet-hero-intro "[0:v]$DESK[v]"
h264 pet-hero-loop "$(loop_graph "$DESK")" "${KF[@]}"
h264 pet-hero-intro-mobile "[0:v]$MOB[v]"
h264 pet-hero-loop-mobile "$(loop_graph "$MOB")" "${KF[@]}"
echo "posters"
still pet-hero-poster 0 "$DESK"
still pet-hero-poster-mobile 0 "$MOB"
still pet-hero-still last "$DESK"
still pet-hero-still-mobile last "$MOB"
echo "done"; ls -la "$OUT"
