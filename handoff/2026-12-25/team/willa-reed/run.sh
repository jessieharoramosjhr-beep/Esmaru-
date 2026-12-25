#!/bin/bash
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); cd $S/bench && timeout ${2:-170} node shot.cjs @$1.json 2>&1 | grep -E "after|pictures|rror|js" | cut -c1-200
