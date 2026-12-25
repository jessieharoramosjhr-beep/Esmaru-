#!/bin/bash
# rd2.sh <tag> <slug>: build all of one, photograph as soon as a browser is free
cd /tmp/claude-0/s/205418869059/scratchpad/team; n=$1; s=$2; w=$3; shift 3
./slot.sh build ./person.sh $s dressed $w 2>&1 | tail -6 | cut -c1-260
echo BUILT $s $(date +%T)
