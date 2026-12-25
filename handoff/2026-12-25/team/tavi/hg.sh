#!/bin/bash
# hg.sh out : grow the style on her and look at it (30 s, no queue)
set -o pipefail; cd /tmp/claude-0/s/205418869059/scratchpad/team/tavi; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1; rm -f $1.jpg
../../bl/bin/python hgrow.py tavi waves-plaited-back ${2:+"$2"} 2>&1 | tail -2 | cut -c1-200 && ./hv.sh $1
