#!/bin/bash
# round.sh <n> [what]: make both, photograph both
cd /tmp/claude-0/s/205418869059/scratchpad/team; n=$1; w=${2:-all}
for s in mira-vale ralena-young; do ./slot.sh build ./person.sh $s dressed $w 2>&1 | tail -4 | cut -c1-200; done
for s in mira-vale ralena-young; do for v in prof close; do ./slot.sh browser ralena-young/look.sh $s $s-$v$n $v | grep -v '^js'; done; done
echo ROUND DONE
