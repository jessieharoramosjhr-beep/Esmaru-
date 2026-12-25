#!/bin/bash
# regrow.sh: both sets on Mateo (his newest head) and on ivo-reed (stand-in with a finished skin) -> my playable copy
S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/team/mateo-hair2; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1; G=$S/crew/mateo-hair/game/characters/hair
for s in ${1:-mateo ivo-reed}; do $S/bl/bin/python grow.py $s "dict(cap=(.034,.32,0,.0065))" 2>&1 | grep far || exit 1; for x in $s $s-cap; do rm -f $G/$x.json $G/$x.bin; cp p2/$x.json p2/$x.bin $G/; done; done
rm -f $G/waves*; cp waves*.jpg $G/
