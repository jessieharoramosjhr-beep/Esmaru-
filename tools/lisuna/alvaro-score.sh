#!/bin/sh
# Run from the repo root. Two-second crossfades centred on the robbery and the docks.
set -eu
music=game/audio/music/polished2
ffmpeg -loglevel error -y -t 49 -i "$music/score-heritage_castilian.m4a" \
  -t 32 -i "$music/score-tension.m4a" -t 37 -i "$music/score-arrival.m4a" \
  -filter_complex '[0:a][1:a]acrossfade=d=2:c1=qsin:c2=qsin[land];[land][2:a]acrossfade=d=2:c1=qsin:c2=qsin,afade=in:d=1,afade=out:st=110:d=4,alimiter=limit=0.9:level=0' \
  /tmp/alvaro.wav
