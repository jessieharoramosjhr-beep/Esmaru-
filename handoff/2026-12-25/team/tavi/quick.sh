#!/bin/bash
# quick.sh [shape] : shape and skin into my own folder w/ (nice, one thread), to look at offline
S=/tmp/claude-0/s/205418869059/scratchpad; cd /home/user/Esmaru-; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1; W=$S/team/tavi/w; mkdir -p $W/tavi; B="$S/bl/bin/python"; ln -sf $S/work2/template.npz $W/template.npz
[ "$1" = shape ] || [ ! -e $W/tavi.npz ] && $B tools/people/person.py $S/work2/template.npz $S/people2/tavi.json $W/tavi.npz 2>&1 | tail -n 1
$B tools/people/skin.py $S/work2/lisuna.npz $W/tavi.npz tavi $W/tavi $S/people2 $S/team/tavi/p2 2>&1 | tail -n 3 | cut -c1-300
