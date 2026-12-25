#!/bin/bash
# make one person from their file tools/people/cast/<slug>.py:  person.sh <slug> <bare|dressed> [all|hair|paint]
#   all (about 2.5 minutes): shape, hair, skin, body, pack.  hair: grow the hair again and pack.  paint: skin, body, pack.
# The result goes to game/characters/people and game/characters/hair. A quick picture of the head without the game: $S/hair/n-<slug>.jpg
S=/tmp/claude-0/s/205418869059/scratchpad; cd /home/user/Esmaru-; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 MESHOPT=$S/esb/node_modules/meshoptimizer; B=$S/bl/bin/python; s=$1; T=template; [ "$2" = bare ] && T=template-bare; W=${3:-all}
set -e; set -o pipefail
[ $W = all ] && $B tools/people/person.py $S/work2/$T.npz $S/people2/$s.json $S/work2/$s.npz 2>&1 | tail -n 3
[ $W = paint ] || { $B tools/people/../hair/people.py $S/people2 $S/hair/p2 $S/work2 $s 2>&1 | tail -n 3 | cut -c1-300; cp $S/hair/p2/$s.json $S/hair/p2/$s.bin game/characters/hair/; }
[ $W = hair ] && [ -e $S/work2/$s/skin.png ] || { mkdir -p $S/work2/$s; $B tools/people/skin.py $S/work2/lisuna.npz $S/work2/$s.npz $s $S/work2/$s $S/people2 $S/hair/p2 2>&1 | tail -n 3 | cut -c1-300; $B tools/people/body.py $S/work2/$s.npz $s $S/work2/$s 2>&1 | tail -n 3 | cut -c1-300; }
$B tools/people/pack.py $S/work2/lisuna.npz $S/work2/template.npz $S/work2 $S/people2 $S/hair/p2 $s 2>&1 | tail -n 3 | cut -c1-300
echo "$s $W made $(date +%T)" | tee -a $S/team/made.txt
