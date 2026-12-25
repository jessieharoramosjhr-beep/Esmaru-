#!/bin/bash
# go.sh <out> : grow full-curls on mateo into p2 and make the offline preview (V, NIGHT, P=.. as in prev.py). OPT="cap=..." not here: cast HAIR
S=/tmp/claude-0/s/205418869059/scratchpad; W=$S/team/mateo-hair2; cd $W; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1
[ -z "$ONLY" ] && { $S/bl/bin/python grow.py ${SL:-mateo} "$CAP" || exit 1; }
V="${V:-0,2300,0,0.03;-0.7,2300,0,0.03;1.57,2300,0,0.03;3.1,2300,0,0.02;0.7,2300,0,0.03;-1.57,2300,0,0.03;0.2,2300,0,0.03,0.9;0,5600,-0.02,0.075}" $S/bl/bin/python prev.py $1.jpg ${SL2:-${SL:-mateo}}
