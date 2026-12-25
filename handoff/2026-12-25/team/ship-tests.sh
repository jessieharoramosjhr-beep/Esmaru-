#!/bin/bash
S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/wS; export NODE_PATH=$(npm root -g) CHROME=/opt/pw-browsers/chromium PRIO=1
MAX_MS=600000 $S/team/slot.sh browser node tests/people-look.cjs lab > $S/q/t-lab.log 2>&1 & a=$!
ISLAND_SEED=847347741 $S/team/slot.sh browser node tests/first-encounter.cjs > $S/q/t-fe1.log 2>&1 & b=$!
$S/team/slot.sh browser node tests/first-encounter.cjs > $S/q/t-fe2.log 2>&1 & c=$!
wait $a; echo "lab exit $?"; tail -4 $S/q/t-lab.log | cut -c1-500; wait $b; echo "fight on 847347741 exit $?"; tail -5 $S/q/t-fe1.log | cut -c1-400; wait $c; echo "fight on 905357006 exit $?"; tail -5 $S/q/t-fe2.log | cut -c1-400
