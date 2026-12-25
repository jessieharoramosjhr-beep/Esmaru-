#!/bin/bash
# lab.sh <out> [shots json] [cols] : my hair on ivo-reed (or SL) in the game's own lab. LIGHT= as shots.sh. picture in bench/<out>.jpg
S=/tmp/claude-0/s/205418869059/scratchpad; W=$S/team/mateo-hair2; G=$S/crew/mateo-hair/game; s=${SL:-ivo-reed}; cd $W
[ -z "$ONLY" ] && { PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 $S/bl/bin/python grow.py $s "${CAP:-dict(cap=(.034,.32,0,.0065))}" || exit 1; }
rm -f $G/characters/hair/$s.json $G/characters/hair/$s.bin $G/characters/hair/waves*; cp p2/$s${CAPPED:+-cap}.json $G/characters/hair/$s.json; cp p2/$s${CAPPED:+-cap}.bin $G/characters/hair/$s.bin; cp waves.jpg waves-512.jpg $G/characters/hair/
D='{"yaw":0,"view":"head","zoom":{"s":1.5,"x":0,"y":0.1}},{"yaw":-0.7,"view":"head","zoom":{"s":1.5,"x":0,"y":0.1}},{"yaw":0.7,"view":"head","zoom":{"s":1.5,"x":0,"y":0.1}},{"yaw":1.57,"view":"head","zoom":{"s":1.5,"x":0,"y":0.1}},{"yaw":3.1,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":0.1,"view":"head","zoom":{"s":3.4,"x":0,"y":0.32}},{"yaw":-1.0,"view":"head","zoom":{"s":3.2,"x":0,"y":0.1}},{"yaw":0.4,"view":"full"}'
ROOT=$G PRIO=1 $S/team/slot.sh browser $S/team/willa-reed/shots.sh $s $1 "${2:-$D}" ${3:-4}
