#!/bin/bash
# lab.sh out [face,close,full,move,hesa | all] : pictures bench/<out>-0.jpg, -1 ... one row a file. Run through PRIO=1 slot.sh browser
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); export PYTHONDONTWRITEBYTECODE=1
python3 $S/team/tavi/lab.py "$@"; cp $S/team/tavi/shotc.cjs $S/bench/shotc-tavi.cjs; cd $S/bench; for i in 1 2; do timeout 500 node shotc-tavi.cjs @$1.json && break; done
