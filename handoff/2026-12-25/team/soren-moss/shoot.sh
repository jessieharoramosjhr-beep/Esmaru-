#!/bin/bash
# shoot.sh <slug> <out> <face|close|full|back|eyes> [wind]   pictures in the lab; without "wind" the air is still
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); s=$1; o=$2; v=${3:-face}; W=620; HH=820
case $v in
 face) H='{"yaw":0,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":0.7,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":1.5,"view":"head","zoom":{"s":1.25,"x":0,"y":0.1}},{"yaw":3.1,"view":"head","zoom":{"s":1.1,"x":0,"y":0.1}}'; C=4;;
 close) W=820; H='{"yaw":0,"view":"head","zoom":{"s":2.5,"x":0,"y":-0.10}},{"yaw":0.9,"view":"head","zoom":{"s":2.4,"x":0,"y":-0.10}}'; C=2;;
 eyes) W=1000; HH=700; H='{"yaw":0,"view":"head","zoom":{"s":4.2,"x":0,"y":-0.12}}'; C=1;;
 top) W=820; H='{"yaw":0.1,"view":"head","zoom":{"s":2.2,"x":0,"y":-0.42}},{"yaw":2.5,"view":"head","zoom":{"s":1.9,"x":0,"y":-0.30}}'; C=2;;
 bust) H='{"yaw":0,"view":"head","zoom":{"s":0.9,"x":0,"y":0.35}},{"yaw":-0.9,"view":"head","zoom":{"s":0.9,"x":0,"y":0.35}},{"yaw":3.1,"view":"head","zoom":{"s":0.9,"x":0,"y":0.35}},{"yaw":-2.2,"view":"head","zoom":{"s":0.9,"x":0,"y":0.35}}'; C=4;;
 full) H='{"yaw":0.3,"view":"full"},{"yaw":1.6,"view":"full"},{"yaw":3.3,"view":"full"}'; C=3;;
esac
J="wind117=(x,y,z,o)=>{o=o||[0,0,0];o[0]=o[1]=o[2]=0;return o};1"; [ "$4" = wind ] && J="(()=>{const a=[0,0,0];wind117(0,1.6,0,a);return a})()"
cat > $S/bench/team-$o.json <<J
{"root":"$S/gM","name":"$o","w":$W,"h":$HH,"cols":$C,"js":"PEOPLE16.own.add('$s');PEOPLEHAIR16.own.add('$s');PEOPLE16.get('$s').state","sets":[{"who":"orig.$s","js":"$J","shots":[$H]}],"after":"JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err})"}
J
cd $S/bench && timeout 110 node shot.cjs @team-$o.json 2>&1 | cut -c1-300
