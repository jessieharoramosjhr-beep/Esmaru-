#!/bin/bash
# Mateo from his cast file: pj.sh [body picture] [steps, default "shape hair paint"]. As person.sh, but the shape goes through mateo_body.py make (his chin lies lower than his head joint)
S=/tmp/claude-0/s/205418869059/scratchpad; cd /home/user/Esmaru-; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=2 MESHOPT=$S/esb/node_modules/meshoptimizer; B=$S/bl/bin/python; H=$S/team/mateo-head; set -e; set -o pipefail; D=${2:-shape hair paint}
if [[ $D == *shape* ]]; then $B tools/people/mateo_body.py make $S/work2/template-bare.npz $S/people2/mateo.json $H/t/new.npz 2>&1 | tail -4; cp $H/t/new.npz $S/work2/mateo.npz; (cd $H/t; $B bodyview.py $S/work2/mateo.npz ../${1:-body3.jpg}; $B where.py > where.txt || true); fi
if [[ $D == *hair* ]]; then { bash $S/team/mateo-hair2/put.sh mateo || true; } 2>&1 | tail -n 5 | cut -c1-200; fi
if [[ $D == *paint* ]]; then $B tools/people/skin.py $S/work2/lisuna.npz $S/work2/mateo.npz mateo $S/work2/mateo $S/people2 $S/hair/p2 2>&1 | tail -n 3 | cut -c1-300; $B tools/people/body.py $S/work2/mateo.npz mateo $S/work2/mateo 2>&1 | tail -n 4 | cut -c1-300; fi
$B tools/people/pack.py $S/work2/lisuna.npz $S/work2/template.npz $S/work2 $S/people2 $S/hair/p2 mateo 2>&1 | tail -n 3 | cut -c1-300
echo "mateo $D made $(date +%T)" | tee -a $S/team/made.txt
