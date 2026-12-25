#!/bin/bash
# look.sh <out> [face|close|full|beard] : Gil in the game's lab, his own build
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); o=$1; v=${2:-face}
case $v in
 face) H='{"yaw":0,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":0.75,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":1.57,"view":"head","zoom":{"s":1.3,"x":0,"y":0.1}},{"yaw":3.1,"view":"head","zoom":{"s":1.2,"x":0,"y":0.1}}'; C=4;;
 close) H='{"yaw":0,"view":"head","zoom":{"s":2.7,"x":0,"y":-0.1}},{"yaw":0.9,"view":"head","zoom":{"s":2.5,"x":0,"y":-0.1}},{"yaw":0.1,"view":"head","zoom":{"s":2.7,"x":0,"y":0.25}}'; C=3;;
 full) H='{"yaw":0.3,"view":"full"},{"yaw":1.6,"view":"full"},{"yaw":3.3,"view":"full"}'; C=3;;
 all) H='{"yaw":0,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":0.75,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":-1.57,"view":"head","zoom":{"s":1.3,"x":0,"y":0.1}},{"yaw":3.1,"view":"head","zoom":{"s":1.2,"x":0,"y":0.1}},{"yaw":0,"view":"head","zoom":{"s":2.9,"x":0,"y":0.28}},{"yaw":0.9,"view":"head","zoom":{"s":2.7,"x":0,"y":-0.12}},{"yaw":0.1,"view":"head","zoom":{"s":2.9,"x":0,"y":-0.40}},{"yaw":0.3,"view":"full","zoom":{"s":1.25,"x":0,"y":0}},{"yaw":0.6,"view":"hand"},{"yaw":0.25,"view":"head","zoom":{"s":1.9,"x":0,"y":0},"face":{"gx":0,"gy":0,"lid":0,"jaw":0,"smile":0.9,"brow":0,"browIn":0,"wide":0,"pucker":0}}'; C=5;;
esac
cat > $S/bench/gil-$o.json <<J
{"root":"$S/crew/gil/game","name":"gil-$o","w":620,"h":820,"cols":$C,"js":"PEOPLE16.own.add('gil');PEOPLEHAIR16.own.add('gil');PEOPLE16.get('gil').wait.then(()=>{PEOPLE16.get('gil').J.hands.work=.42});PEOPLE16.get('gil').state","sets":[{"who":"crew.gil","shots":[$H]}],"after":"JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err})"}
J
cd $S/bench && timeout 560 node shotg.cjs @gil-$o.json
