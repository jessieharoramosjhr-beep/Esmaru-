#!/bin/bash
# my own set of pictures: shots.sh <slug> <out> <set> [cols]   sets: hair (hairline, side, ear, nape, crown), face (front, three quarter, eyes, mouth), body
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); s=$1; o=$2
case $3 in
 hair) H='{"yaw":0,"view":"head","zoom":{"s":2.2,"x":0,"y":-0.25}},{"yaw":-0.8,"view":"head","zoom":{"s":2.0,"x":0,"y":-0.05}},{"yaw":-1.57,"view":"head","zoom":{"s":1.9,"x":0.05,"y":0.0}},{"yaw":1.57,"view":"head","zoom":{"s":1.9,"x":-0.05,"y":0.0}},{"yaw":2.4,"view":"head","zoom":{"s":1.8,"x":0,"y":0.05}},{"yaw":3.14,"view":"head","zoom":{"s":1.8,"x":0,"y":0.1}},{"yaw":3.14,"view":"head","zoom":{"s":3.2,"x":0,"y":0.3}},{"yaw":-2.4,"view":"head","zoom":{"s":1.8,"x":0,"y":0.05}}'; C=4;;
 face) H='{"yaw":0,"view":"head","zoom":{"s":2.0,"x":0,"y":0.05}},{"yaw":0.5,"view":"head","zoom":{"s":2.0,"x":0,"y":0.05}},{"yaw":-0.5,"view":"head","zoom":{"s":2.0,"x":0,"y":0.05}},{"yaw":1.57,"view":"head","zoom":{"s":2.0,"x":-0.1,"y":0.05}}'; C=4;;
 near) H='{"yaw":0,"view":"head","zoom":{"s":4.2,"x":0.06,"y":0.0}},{"yaw":0.6,"view":"head","zoom":{"s":4.2,"x":0.0,"y":0.0}},{"yaw":0.2,"view":"head","zoom":{"s":4.2,"x":0.02,"y":0.26}},{"yaw":0.9,"view":"head","zoom":{"s":3.2,"x":0.05,"y":0.38}}'; C=4;;
 body) H='{"yaw":0.0,"view":"full"},{"yaw":0.8,"view":"full"},{"yaw":1.6,"view":"full"},{"yaw":3.14,"view":"full"}'; C=4;;
 walk) H='{"yaw":0.4,"view":"full","state":"walk","n":10},{"yaw":0.4,"view":"full","state":"walk","n":7},{"yaw":-1.2,"view":"full","state":"walk","n":7},{"yaw":3.0,"view":"full","state":"walk","n":7}'; C=4;;
 *) H=$3; C=${4:-4};;
esac
cat > $S/bench/mine-$o.json <<J
{"root":"${ROOT:-$S/gM}","name":"$o","w":620,"h":820,"cols":$C,"js":"PEOPLE16.own.add('$s');PEOPLEHAIR16.own.add('$s');PEOPLE16.get('$s').state","sets":[{"who":"orig.$s","light":${LIGHT:-null},"shots":[$H]}],"after":"JSON.stringify({last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err})"}
J
cd $S/bench && timeout 170 node shot.cjs @mine-$o.json 2>&1 | grep -E "after|pictures|rror" | cut -c1-170
