#!/bin/bash
# grow one person's hair and look at it offline: grow.sh <slug> <out> <yaws> <size> <span> <off>
S=/tmp/claude-0/s/205418869059/scratchpad; cd /home/user/Esmaru-; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1
nice -n 5 $S/bl/bin/python tools/hair/people.py $S/people2 $S/hair/p2 $S/work2 $1 2>&1 | tail -3 | cut -c1-300
[ -n "$2" ] && nice -n 5 $S/bl/bin/python $S/hair/look2.py $1 $S/team/willa-reed/$2.jpg ${3:-0,-90,180} ${4:-600} ${5:-.34} ${6:-.0} 2>&1 | grep -i error
exit 0
