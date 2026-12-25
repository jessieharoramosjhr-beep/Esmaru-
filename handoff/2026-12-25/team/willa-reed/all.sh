#!/bin/bash
# Willa in full with the folds of the neck laid flat: shape by person_unfold.py, then hair, skin, body, pack as person.sh does
S=/tmp/claude-0/s/205418869059/scratchpad; cd /home/user/Esmaru-; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 MESHOPT=$S/esb/node_modules/meshoptimizer
set -e; $S/bl/bin/python $S/team/willa-reed/person_unfold.py $S/work2/template.npz $S/people2/willa-reed.json $S/work2/willa-reed.npz 2>&1 | tail -n 3
$S/team/person.sh willa-reed dressed hair; $S/team/person.sh willa-reed dressed paint
