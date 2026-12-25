#!/bin/bash
# hair only, then a quick picture without a browser: hair.sh <slug> <out> [yaws] [span] [off]
S=/tmp/claude-0/s/205418869059/scratchpad; cd /home/user/Esmaru-; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1; B=$S/bl/bin/python
$B tools/hair/people.py $S/people2 $S/hair/p2 $S/work2 $1 > $S/team/aulinai/hair.log 2>&1 || { tail -n 6 $S/team/aulinai/hair.log | cut -c1-500; exit 1; }
tail -n 2 $S/team/aulinai/hair.log | cut -c1-300; $B $S/team/aulinai/look2.py $1 $S/team/aulinai/$2.jpg ${3:-0,35,90} 760 ${4:-.52} ${5:--.06}
