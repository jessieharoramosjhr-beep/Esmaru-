#!/bin/bash
# put.sh [slug]: grow Mateo's two heads of hair on his newest head and put them into the game's files (15 s), with the picture they are cut from. PACK=1 also packs his body again (the shade under the hair)
S=/tmp/claude-0/s/205418869059/scratchpad; s=${1:-mateo}; cd /home/user/Esmaru-; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 MESHOPT=$S/esb/node_modules/meshoptimizer; G=game/characters/hair
$S/bl/bin/python tools/hair/people.py $S/people2 $S/hair/p2 $S/work2 $s && cp $S/hair/p2/$s.json $S/hair/p2/$s.bin $S/hair/p2/$s-cap.json $S/hair/p2/$s-cap.bin $S/team/mateo-hair2/waves.jpg $S/team/mateo-hair2/waves-512.jpg $G/ && ls -la $G/$s* $G/waves*
[ -n "$PACK" ] && $S/bl/bin/python tools/people/pack.py $S/work2/lisuna.npz $S/work2/template.npz $S/work2 $S/people2 $S/hair/p2 $s
