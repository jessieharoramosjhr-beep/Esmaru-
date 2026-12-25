#!/bin/bash
# hg.sh out [opts] : grow low-bun on hesa and look at it (no queue)
S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/team/hesa; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1; rm -f $1.jpg
[ -n "$LOOKONLY" ] || nice $S/bl/bin/python hgrow.py hesa low-bun ${2:+"$2"} 2>&1 | tail -2 | cut -c1-200
P=../hesa/p2 V="${V:-0,2300,0,0.03;-0.75,2300,0,0.03;1.57,2300,0,0.03;3.1,2300,0,0.03;0.9,2300,0,0.03;-1.57,2300,0,0.03;2.3,2300,0,0.03;-2.6,2300,0,.03}" $S/bl/bin/python hprev.py $1.jpg hesa
