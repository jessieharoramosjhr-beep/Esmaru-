#!/bin/bash
# pictures of Aulinai or Oswin in the lab: look.sh <aulinai|oswin-reed> <out> <face|close|full|...> [extra json for the set]
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g); s=$1; o=$2; v=${3:-face}
case $v in
 face) H='{"yaw":0,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":0.7,"view":"head","zoom":{"s":1.4,"x":0,"y":0.1}},{"yaw":1.5,"view":"head","zoom":{"s":1.25,"x":0,"y":0.1}},{"yaw":3.1,"view":"head","zoom":{"s":1.1,"x":0,"y":0.1}}'; C=4;;
 close) H='{"yaw":0,"view":"head","zoom":{"s":2.6,"x":0,"y":-0.15}},{"yaw":0.9,"view":"head","zoom":{"s":2.4,"x":0,"y":-0.15}},{"yaw":0.2,"view":"head","zoom":{"s":2.6,"x":0,"y":0.25}}'; C=3;;
 rest) H='{"yaw":0.7,"n":30,"view":"head","zoom":{"s":1.0,"x":0,"y":0.1}},{"yaw":1.57,"n":45,"view":"head","zoom":{"s":1.0,"x":0,"y":0.1}},{"yaw":3.14,"n":45,"view":"head","zoom":{"s":1.0,"x":0,"y":0.1}},{"yaw":4.9,"n":45,"view":"head","zoom":{"s":1.0,"x":0,"y":0.1}}'; C=4;;
 full) H='{"yaw":0.3,"view":"full"},{"yaw":1.6,"view":"full"},{"yaw":3.3,"view":"full"}'; C=3;;
 one) H='{"yaw":0.35,"view":"head","zoom":{"s":1.5,"x":0,"y":0.1}}'; C=1;;
 body) H='{"yaw":0.0,"view":"full","zoom":{"s":2.2,"x":0,"y":-0.25}},{"yaw":1.6,"view":"full","zoom":{"s":2.2,"x":0,"y":-0.25}},{"yaw":3.2,"view":"full","zoom":{"s":2.2,"x":0,"y":-0.25}}'; C=3;;
 legs) H='{"yaw":0.3,"view":"full","zoom":{"s":2.2,"x":0,"y":0.55}},{"yaw":2.4,"view":"full","zoom":{"s":2.2,"x":0,"y":0.55}},{"yaw":1.5,"view":"head","zoom":{"s":2.2,"x":0,"y":-0.1}}'; C=3;;
 smile) H='{"yaw":0.2,"view":"head","zoom":{"s":1.8,"x":0,"y":0.0},"face":{"gx":0,"gy":0,"lid":0.1,"jaw":0.12,"smile":0.8,"brow":0.2,"browIn":0,"wide":0,"pucker":0}},{"yaw":-0.7,"view":"head","zoom":{"s":1.8,"x":0,"y":0.0},"face":{"gx":0,"gy":0,"lid":0.0,"jaw":0.45,"smile":0.2,"brow":0.5,"browIn":0,"wide":0.4,"pucker":0}},{"yaw":0.5,"view":"head","zoom":{"s":1.8,"x":0,"y":0.0},"face":{"gx":0,"gy":0,"lid":1,"jaw":0,"smile":0,"brow":0,"browIn":0.3,"wide":0,"pucker":0}}'; C=3;;
esac
if [ $s = aulinai ]; then J="(()=>{const p=CHARLAB.people[0],d=castDNA112('orig.aulinai','f');Object.assign(d,{storyWear16:'Aulinai',islandBorn115:true,hhOriginalAge:19,fat:.01,fit:.06,hair:{style:'bob',col:0},skinRGB:[.482,.392,.305],uid:97408});d._v=(window.__wv=(window.__wv||1)+1);p.dn=d;p.age=19;p.e.v.dna=d;p.e.v.age=19;p.e.v.name='Aulinai';return d.castId})()"
else J="(()=>{const p=CHARLAB.people[0],d0=castDNA112('pale.oswin-reed','m'),d=turnedDNA({dna:d0,uid:d0.uid,paint:[.62,.16,.1]});if(d.out&&d.out.everyday)d.out.everyday.cloak=false;Object.assign(d,{fat:.01,fit:.08,skinRGB:[.74,.72,.68],uid:94675});d._v=(window.__wv=(window.__wv||1)+500);p.dn=d;p.age=47;p.e.v.dna=d;p.e.v.age=47;p.e.v.name='Oswin Reed';return d.castId+' '+d.cann})()"; fi
python3 - "$S" "$o" "$C" "$H" "$J" "$s" "${ROOT:-$S/gM}" "$4" <<'P'
import json,sys
S,o,C,H,J,s,root,x=sys.argv[1:9]; g=dict(who='orig.mira-vale',js=J,shots=json.loads('['+H+']')); g.update(json.loads(x) if x else {})
json.dump(dict(root=root,name=o,w=620,h=820,cols=int(C),js=f"PEOPLE16.own.add('{s}');PEOPLEHAIR16.own.add('{s}');PEOPLE16.get('{s}').state",sets=[g],after="JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err,strand:STRAND16.last})"),open(f'{S}/bench/{o}.json','w'))
P
cd $S/bench && timeout 160 node shot.cjs @$o.json
