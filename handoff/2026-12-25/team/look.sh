#!/bin/bash
# pictures of someone in the game's own lab (30 s): look.sh <slug> <out name> [face|full|close]   ->  $S/bench/<out name>.jpg
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); s=$1; o=$2; v=${3:-face}
case $v in
 face) H='{"yaw":0,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":0.7,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":1.5,"view":"head","zoom":{"s":1.25,"x":0,"y":0.1}},{"yaw":3.1,"view":"head","zoom":{"s":1.1,"x":0,"y":0.1}}'; C=4;;
 close) H='{"yaw":0,"view":"head","zoom":{"s":2.6,"x":0,"y":-0.15}},{"yaw":0.9,"view":"head","zoom":{"s":2.4,"x":0,"y":-0.15}},{"yaw":0.2,"view":"head","zoom":{"s":2.6,"x":0,"y":0.25}}'; C=3;;
 full) H='{"yaw":0.3,"view":"full"},{"yaw":1.6,"view":"full"},{"yaw":3.3,"view":"full"}'; C=3;;
esac
cat > $S/bench/team-$o.json <<J
{"root":"${ROOT:-$S/gM}","name":"$o","w":620,"h":820,"cols":$C,"js":"PEOPLE16.own.add('$s');PEOPLEHAIR16.own.add('$s');PEOPLE16.get('$s').state","sets":[{"who":"orig.$s","shots":[$H]}],"after":"JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err})"}
J
cd $S/bench && timeout 110 node shot.cjs @team-$o.json
