#!/bin/bash
# rd.sh <n> <what: all|hair|paint> <views> <slug...>: build and photograph
cd /tmp/claude-0/s/205418869059/scratchpad/team; n=$1; w=$2; V=$3; shift 3
for s in "$@"; do ./slot.sh build ./person.sh $s dressed $w 2>&1 | tail -4 | cut -c1-200; done
for s in "$@"; do for v in $V; do ./slot.sh browser ralena-young/look.sh $s r2-$s-$v$n $v | grep -v '^js' | tail -2; done; done
echo ROUND DONE $n
