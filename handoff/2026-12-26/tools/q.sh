#!/bin/bash
# q.sh <tag> <tree> <test> [args]: waits its turn (one heavy test of mine at a time), runs tests/<test>.cjs in the tree, prints one line
S=$S; . $S/a/env.sh; tag=$1; w=$2; t=$3; shift 3; cd $S/$w || exit 9
exec 9>$S/tmpjs/q$SLOT.lock; flock 9; L=$S/tmpjs/reg/$tag-$t.txt; s=$(date +%s)
timeout ${T:-900} node tests/$t.cjs "$@" > $L 2>&1 9>&-; e=$?; echo "$(date +%T) $tag $w $t exit $e $(( $(date +%s)-s ))s load $(cut -d' ' -f1 /proc/loadavg) $(grep -E 'FAIL|PAGE ERROR|Error' $L | head -2 | cut -c1-220 | tr '\n' ' ')" | tee -a $S/tmpjs/q-log.txt
