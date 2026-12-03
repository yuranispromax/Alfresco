#!/usr/bin/env bash
# Mezcla la locución sobre un MP4 ya renderizado (sin volver a renderizar la imagen).
# Uso: bash scripts/mix-voice.sh out/sinaptia-40s-1920x1080-30fps.mp4 out/sinaptia-40s-voz.mp4
set -euo pipefail
IN=${1:-out/sinaptia-40s-1920x1080-30fps.mp4}; OUT=${2:-out/sinaptia-40s-1920x1080-30fps-voz.mp4}
V=public/audio/voice
ffmpeg -y -i "$IN" \
  -i $V/vo-01-intro.mp3 -i $V/vo-02-personas.mp3 -i $V/vo-03-datos.mp3 -i $V/vo-04-decisiones.mp3 -i $V/vo-05-cierre.mp3 \
  -filter_complex "\
[1]adelay=2700|2700[a1];[2]adelay=7900|7900[a2];[3]adelay=13700|13700[a3];[4]adelay=19700|19700[a4];[5]adelay=34700|34700[a5];\
[a1][a2][a3][a4][a5]amix=inputs=5:normalize=0,aformat=channel_layouts=stereo,apad=whole_dur=40,asplit[vo][sc];\
[0:a][sc]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=400[amb];\
[amb][vo]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[out]" \
  -map 0:v -map "[out]" -c:v copy -c:a aac -b:a 256k -shortest "$OUT"
echo "ok → $OUT"
