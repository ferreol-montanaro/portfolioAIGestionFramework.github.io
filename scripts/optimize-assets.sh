#!/usr/bin/env bash
# Rebuild WebP images and compressed videos from source captures.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${SOURCE_DIR:-$HOME/Téléchargements/outil}"
DEST="$ROOT/assets"
VID="$SRC/PrésentationZoneDeTravailInteligente.mp4"

mkdir -p "$DEST/images" "$DEST/video/frames"

magick_or_convert() {
  if command -v magick >/dev/null 2>&1; then
    magick "$@"
  else
    convert "$@"
  fi
}

optimize_png() {
  local alias="$1" file="$2"
  local src="$SRC/$file"
  if [[ ! -f "$src" ]]; then
    echo "MISSING: $src" >&2
    return 1
  fi
  magick_or_convert "$src" -resize '1280x>' -quality 82 "$DEST/images/${alias}.webp"
  echo "OK images/${alias}.webp"
}

optimize_png "overview-dense" "Capture d’écran du 2026-07-16 02-25-10.png"
optimize_png "overview-dense-alt" "Capture d’écran du 2026-07-16 02-26-11.png"
optimize_png "select-reponse" "Capture d’écran du 2026-07-16 02-27-35.png"
optimize_png "select-trace" "Capture d’écran du 2026-07-16 02-28-50.png"
optimize_png "inspecteur" "Capture d’écran du 2026-07-16 02-30-24.png"
optimize_png "rag-modal" "Capture d’écran du 2026-07-16 02-31-00.png"
optimize_png "volonaut-wiki" "Capture d’écran du 2026-07-16 03-16-07.png"
optimize_png "volonaut-semantic" "Capture d’écran du 2026-07-16 03-17-51.png"
optimize_png "overview-alt" "Capture d’écran du 2026-07-16 01-24-41.png"
optimize_png "volonaut-cluster" "Capture d’écran du 2026-07-16 03-00-52.png"

ENC="libopenh264"
if ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libx264; then
  ENC="libx264"
fi

ffmpeg -y -i "$VID" -ss 8 -frames:v 1 -vf "scale=1280:-2" "$DEST/video/frames/frame-overview.webp"
ffmpeg -y -i "$VID" -ss 30 -frames:v 1 -vf "scale=1280:-2" "$DEST/video/frames/frame-canvas.webp"
ffmpeg -y -i "$VID" -ss 60 -frames:v 1 -vf "scale=1280:-2" "$DEST/video/frames/frame-drilldown.webp"

if [[ "$ENC" == "libx264" ]]; then
  ffmpeg -y -i "$VID" -ss 15 -t 5 -an -vf "scale=1280:-2" -c:v libx264 -preset medium -crf 28 -pix_fmt yuv420p -movflags +faststart "$DEST/video/hero-loop.mp4"
  ffmpeg -y -i "$VID" -an -vf "scale=1280:-2" -c:v libx264 -preset medium -crf 28 -pix_fmt yuv420p -movflags +faststart "$DEST/video/workspace-full.mp4"
else
  ffmpeg -y -i "$VID" -ss 15 -t 5 -an -vf "scale=1280:-2" -c:v libopenh264 -b:v 800k -pix_fmt yuv420p -movflags +faststart "$DEST/video/hero-loop.mp4"
  ffmpeg -y -i "$VID" -an -vf "scale=1280:-2" -c:v libopenh264 -b:v 1000k -pix_fmt yuv420p -movflags +faststart "$DEST/video/workspace-full.mp4"
fi

echo "Done. Assets in $DEST"
