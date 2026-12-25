#!/bin/bash
# pic.sh <job.json>: Mateo's hair drawn by the game's own modules without a browser (gles/pic.cjs, from ck/C/t/gles; src/ = my changed modules) -> out/<name>.jpg
cd /tmp/claude-0/s/205418869059/scratchpad/team/mateo-hair2; . gles/env.sh; exec node gles/pic.cjs $1
