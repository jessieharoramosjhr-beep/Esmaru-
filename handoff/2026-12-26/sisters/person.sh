#!/bin/bash
# person.sh <slug> [shape|hair|skin|body|pack ...]   make one sister into the tree (all of them in this order if none is named)
. $S/sis/env.sh; s=$1; shift; W="${*:-shape hair skin body pack}"; M=$S/sis/m; mkdir -p $M/$s $M/hair; set -e; set -o pipefail
ln -sf $S/sis/work2/template.npz $M/template.npz; ln -sf $S/sis/work2/lisuna.npz $M/lisuna.npz
for k in $W; do t=$(date +%s); case $k in
 shape) $B tools/people/person.py $M/template.npz $S/people2/$s.json $M/$s.npz 2>&1 | tail -n 2;;
 hair) $B tools/hair/people.py $S/people2 $M/hair $M $s 2>&1 | tail -n 3 | cut -c1-300; cp $M/hair/$s.json $M/hair/$s.bin game/characters/hair/;;
 skin) $B tools/people/skin.py $M/lisuna.npz $M/$s.npz $s $M/$s $S/people2 $M/hair 2>&1 | tail -n 3 | cut -c1-300;;
 body) $B tools/people/body.py $M/$s.npz $s $M/$s 2>&1 | tail -n 3 | cut -c1-300;;
 pack) $B tools/people/pack.py $M/lisuna.npz $M/template.npz $M $S/people2 $M/hair $s 2>&1 | tail -n 3 | cut -c1-400;;
esac; echo "== $s $k $(( $(date +%s)-t )) s"; done
