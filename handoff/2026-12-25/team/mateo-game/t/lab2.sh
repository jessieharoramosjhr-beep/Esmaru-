#!/bin/bash
cd /home/user/Esmaru-; ROWS=5,6,7 GAME=/tmp/claude-0/s/205418869059/scratchpad/crew/mateo-game/game OUT=/tmp/claude-0/s/205418869059/scratchpad/team/mateo-game/pics MAX_MS=1200000 node tests/mateo-model.cjs lab
cd /tmp/claude-0/s/205418869059/scratchpad/crew/mateo-game && UNTIL=encounter-watch SHOTS=1 timeout 900 node /tmp/claude-0/s/205418869059/scratchpad/team/mateo-game/t/enc.cjs
