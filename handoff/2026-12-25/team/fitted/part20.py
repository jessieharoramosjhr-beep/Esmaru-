p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
a=s.index("    /* hide is stiff: over the chest it goes in one round line, so the skin"); b=s.index("    return M.G = yield* ground(Object.assign"); e=s.index("\n",b)
s=s[:a]+"    return M.G = yield* ground(B, [...on], M.O[22] - .17 * M.K); };"+s[e:]
rep("const D = HIT[0], r = rimAt[i]; if (!pass) d0[i] = D; const t =","const D = HIT[0], r = rimAt[i]; if (!pass) d0[i] = D; let chest = 0; if (HIT[3] < M.zc && !s.limb) for (let e = 0; e < 6; e += 3) { const X = v[o] - M.tips[e], Y = v[o + 1] - M.tips[e + 1]; chest = Math.max(chest, 1 - sst(.030 * K, .095 * K, Math.hypot(X, Y))); } const t =")
import re
i=s.index("t = mix(pass ? Math.min(D, slack(D, K) * 1.6)"); print(s[i:i+420])
open(p,'w').write(s)
