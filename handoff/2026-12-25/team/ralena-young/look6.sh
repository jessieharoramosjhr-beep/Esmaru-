#!/bin/bash
# ralena-young/look.sh <mira-vale|ralena-young> <out> <face|close|eyes|full|prof>: the lab, as team/look.sh; the young one is Mira Vale's card at thirty-two
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); s=$1; o=$2; v=${3:-face}; W=620; HH=820
case $v in
 face) H='{"yaw":0,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":0.7,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":1.5,"view":"head","zoom":{"s":1.25,"x":0,"y":0.1}},{"yaw":3.1,"view":"head","zoom":{"s":1.1,"x":0,"y":0.1}}'; C=4;;
 close) W=800; H='{"yaw":0.4,"view":"head","zoom":{"s":2.5,"x":0,"y":-0.05}},{"yaw":2.0,"view":"head","zoom":{"s":2.3,"x":0,"y":-0.05}}'; C=2;;
 eyes) W=1100; HH=700; H='{"yaw":0.4,"view":"head","zoom":{"s":4.4,"x":0,"y":-0.12}}'; C=1;;
 prof) H='{"yaw":0.45,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":2.0,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":-1.15,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}}'; C=3;;
 full) H='{"yaw":0.3,"view":"full"},{"yaw":1.6,"view":"full"},{"yaw":3.3,"view":"full"}'; C=3;;
six) W=800; H='{"yaw":0,"view":"head","zoom":{"s":1.5,"x":0,"y":0.1}},{"yaw":0.4,"view":"head","zoom":{"s":2.5,"x":0,"y":-0.05}},{"yaw":2.0,"view":"head","zoom":{"s":2.3,"x":0,"y":-0.05}},{"yaw":-1.2,"view":"head","zoom":{"s":1.5,"x":0,"y":0.1}},{"yaw":2.9,"view":"head","zoom":{"s":1.5,"x":0,"y":0.0}},{"yaw":0.3,"view":"full"}'; C=3;;
esac
J="1"; [ $s = ralena-young ] && J="(()=>{const p=CHARLAB.people[0];p.dn=Object.assign({},p.dn,{hhOriginalAge:32,uid:991700,hair:{...p.dn.hair,col:0}});p.age=32;p.e.v.dna=p.dn;p.e.v.age=32;PEOPLE16.get('ralena-young');return p.dn.castId})()"
cat > $S/bench/team-$o.json <<Q
{"root":"$S/gM","name":"$o","w":$W,"h":$HH,"cols":$C,"js":"PEOPLE16.get('$s');PEOPLEHAIR16.own.has('$s')","sets":[{"who":"orig.mira-vale","js":"$J","shots":[$H]}],"after":"JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err})"}
Q
cd $S/bench && timeout 110 node shot.cjs @team-$o.json 2>&1 | cut -c1-260
