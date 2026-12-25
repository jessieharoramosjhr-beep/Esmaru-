#!/bin/bash
# mypack.sh [slug]: the newest body and painted skin of Mateo packed into MY playable copy only ($S/crew/mateo-hair/game), nothing in the repo
S=/tmp/claude-0/s/205418869059/scratchpad; s=${1:-mateo}; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 MESHOPT=$S/esb/node_modules/meshoptimizer; G=$S/crew/mateo-hair/game/characters/people
if [ -L $G ]; then t=$(readlink -f $G); rm $G; mkdir $G; ln -s $t/* $G/; fi
for f in $G/$s*; do [ -L $f ] && rm $f; done
$S/bl/bin/python - $S/work2/lisuna.npz $S/work2/template.npz $S/work2 $S/people2 $S/team/mateo-hair2/p2 $s <<'P'
import sys; f='/home/user/Esmaru-/tools/people/pack.py'; s=open(f).read(); a="OUT_ = os.path.normpath(ME + '/../../game/characters/people') + '/'"; assert a in s
__file__=f; exec(compile(s.replace(a,"OUT_ = '/tmp/claude-0/s/205418869059/scratchpad/crew/mateo-hair/game/characters/people/'"),f,'exec'))
P
ls -la $G/$s*
