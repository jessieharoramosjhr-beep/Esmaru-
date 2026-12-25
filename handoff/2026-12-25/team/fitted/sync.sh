#!/bin/bash
# newest main + newest 7c + our 7d + the two small edits, then build
S=/tmp/claude-0/s/205418869059/scratchpad; D=$S/wC2/source/main; cp -a $D/055zzz7d-dress.js $S/team/fitted/7d-keep.js && rm -f $D/* && cp -a /home/user/Esmaru-/source/main/* $D/ && cp -a $S/wC1/source/main/055zzz7c-cloth-look.js $D/ && cp -a $S/team/fitted/7d-keep.js $D/055zzz7d-dress.js
python3 - <<'P'
D='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/'
def edit(f,pairs):
    s=open(D+f).read()
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(D+f,'w').write(s)
edit('011-phase-2c-v54-the-face-scan.js',[("FV[k][i]=v;if(v>cov[i])cov[i]=v})}","FV[k][i]=v;if(v>cov[i]&&!q.over16)cov[i]=v})}"),("HMB.mats.push([s0,M.v.length/10,q.k==='shoe'?3:15]);","HMB.mats.push([s0,M.v.length/10,(q.k==='shoe'?3:15)+(q.over16?.25:0)]);")])
edit('055zzh-supplied-bodies.js',[("const v = F[i]; if (v > cov[i]) cov[i] = v; if (v > 0 && o < lift[i])","const v = F[i]; if (v > cov[i] && !q.over16) cov[i] = v; if (v > 0 && o < lift[i])")])
P
node --check $D/055zzz7d-dress.js && $S/team/slot.sh build $S/team/dev.sh $S/wC2 $S/gC2
