#!/bin/bash
# person.sh <slug> [shape|hair|skin|body|pack ...]   one of the six into the tree $S/wCrew (all of them in this order if none is named). One heavy step at a time for the whole crew, at low priority.
# the dumps are in $K/people3 since 26 Dec 15:20 (own heights and bones, 055zzz7v); $S/people2 holds the ones before
. $S/crew/env.sh; s=$1; shift; W="${*:-shape hair skin body pack}"; mkdir -p $M/$s $M/hair; set -e; set -o pipefail
exec 8>$K/heavy.lock; N="nice -n 12"
for k in $W; do flock 8; t=$(date +%s); case $k in
 shape) $N $B tools/people/person.py $M/template.npz $K/people3/$s.json $M/$s.npz 2>&1 | tail -n 2;;
 hair) $N $B tools/hair/people.py $K/people3 $M/hair $M $s 2>&1 | tail -n 3 | cut -c1-300; cp $M/hair/$s.json $M/hair/$s.bin game/characters/hair/;;
 skin) $N $B tools/people/skin.py $M/lisuna.npz $M/$s.npz $s $M/$s $K/people3 $M/hair 2>&1 | tail -n 3 | cut -c1-300;;
 body) $N $B tools/people/body.py $M/$s.npz $s $M/$s 2>&1 | tail -n 3 | cut -c1-300;;
 pack) $N $B tools/people/pack.py $M/lisuna.npz $M/template.npz $M $K/people3 $M/hair $s 2>&1 | tail -n 3 | cut -c1-400;;
esac; flock -u 8; echo "== $s $k $(( $(date +%s)-t )) s"; done
