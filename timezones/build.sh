#!/bin/sh
# One command: events → picture → score/foley/voice mix → master.
# Already in the folder: fonts (fetch_fonts.mjs + tools/fetch_digits.mjs), paper (paper.py), coastlines (extract_land.mjs),
# country and zone shapes (tools/fetch_maps.sh + tools/extract_maps.py → maps.js), voice (tts/lines.json via core/tts/tts.py).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
"$LIB/.venv/bin/python" "$LIB/core/audio/sampler.py" --need "$HERE/mix.py"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers ${WORKERS:-4} --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
# needs ffmpeg 7+ on PATH (Ubuntu 24.04 ships 6.1)
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/timezones.mp4" 30 1
