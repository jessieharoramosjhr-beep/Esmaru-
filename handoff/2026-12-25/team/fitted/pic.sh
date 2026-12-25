#!/bin/bash
# pic.sh <out> '<sets json>' [cols] [w] [h] [extra js]
S=/tmp/claude-0/s/205418869059/scratchpad; export NODE_PATH=$(npm root -g)
cat > $S/bench/fit-$1.json <<J
{"root":"$S/gC2","name":"fit-$1","w":${4:-520},"h":${5:-820},"cols":${3:-3},"js":"${6:-setInterval(()=>GARB16.tick(),30);for(const k in ISW117.looks){delete ISW117.looks[k].cape;delete ISW117.looks[k].shawl};for(const n of ['willa-reed','soren-moss','toma-fen']){PEOPLE16.own.add(n);PEOPLEHAIR16.own.add(n)}}","sets":$2,"after":"JSON.stringify({err:GARB16.err,made:GARB16.made,last:GARB16.last,draws:GARB16.draws,worst:GARB16.worst,st:[...GARB16.sets.values()].map(e=>[e.key,e.state,e.points]),cloth:CLOTH16.err,ppl:PEOPLE16.err,hair:PEOPLEHAIR16.err,bl:typeof BLOOD16!=='undefined'?[BLOOD16.err,BLOOD16.patched.join()]:0})"}
J
cd $S/bench && timeout 280 node shotfit.cjs @fit-$1.json
