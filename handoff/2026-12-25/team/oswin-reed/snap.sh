#!/bin/bash
# all pictures of him: snap.sh <out> <face|close|body|...>
S=/tmp/claude-0/s/205418869059/scratchpad; for v in "${@:2}"; do ROOT=${ROOT:-$S/gP4} $S/team/slot.sh browser $S/team/aulinai/look.sh oswin-reed $1-$v $v 2>&1 | cut -c1-420 | tail -2; done
