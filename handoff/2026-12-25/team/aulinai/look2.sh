#!/bin/bash
# her head close and her body in one sheet: look2.sh <out> [root]
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g)
python3 - $1 ${2:-$S/gP4} <<'P'
import json,sys
S='/tmp/claude-0/s/205418869059/scratchpad'
J="(()=>{const p=CHARLAB.people[0],d=randomDNA('f',{skin:.12});Object.assign(d,{storyWear16:'Aulinai',islandBorn115:true,hhOriginalAge:19,fat:.01,fit:.06,hair:{style:'bob',col:0},skinRGB:[.72,.668,.604],uid:97408});d._v=(window.__wv=(window.__wv||1)+1);p.dn=d;p.age=19;p.e.v.dna=d;p.e.v.age=19;p.e.v.name='Aulinai';return PEOPLEHAIR16.fileOf(d)})()"
h=lambda y,s=1.4,yy=.1,n=30:dict(yaw=y,n=n,view='head',zoom=dict(s=s,x=0,y=yy))
shots=[h(0),h(.7),h(-1.2),h(.15,2.6,-.1),dict(yaw=.3,view='full'),dict(yaw=.2,view='full',zoom=dict(s=2.2,x=0,y=.25)),dict(yaw=1.6,view='full',zoom=dict(s=2.2,x=0,y=-.25)),h(-.9,2.2,.2)]
json.dump(dict(root=sys.argv[2],name=sys.argv[1],w=620,h=820,cols=4,js="PEOPLE16.get('aulinai').state",sets=[dict(who='orig.mira-vale',js=J,shots=shots)],after="JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err,strand:STRAND16.last})"),open(f'{S}/bench/{sys.argv[1]}.json','w'))
P
cd $S/bench && timeout 200 node shot.cjs @$1.json
