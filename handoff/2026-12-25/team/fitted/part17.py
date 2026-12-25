p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep(".28 + .72 * h)",".12 + .88 * h)")
rep("hitW(M.B, 1, v, o + WT); let a = 0; for (const b of ARM) a += v[o + WT + b]; v[o + 11] = list[j][1] * (1 - sst(.004 * K, .016 * K, HIT[0])) * (v[o + 1] < M.O[10] - .02 * K ? 1 - sst(.25, .6, a) : 1); }","hitW(M.B, 1, v, o + WT); let a = 0; for (const b of ARM) a += v[o + WT + b]; if (v[o + 1] < M.O[10] - .02 * K && a > .22 && j) continue; v[o + 11] = list[j][1] * (1 - sst(.004 * K, .016 * K, HIT[0])) * (v[o + 1] < M.O[10] - .02 * K ? 1 - sst(.08, .22, a) : 1); }")
# rounded over the chest
rep("    M.yB = yB; M.yW","    { const X = M.tips = [0, 0, 9, 0, 0, 9]; for (let i = 0; i < B.n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], q = x < 0 ? 0 : 3; if (!B.part[i] && y > yB - .05 * K && y < yB + .05 * K && Math.abs(x) > .035 * K && z < X[q + 2]) { X[q] = x; X[q + 1] = y; X[q + 2] = z; } } }   /* the two foremost places of the chest: hide goes over them in one round line */\n    M.yB = yB; M.yW")
rep("HIT[6]; v[o] = HIT[1] + dx * q;","HIT[6]; let q = q0; if (HIT[3] < M.zc) for (let e = 0; e < 6; e += 3) { const X = v[o] - M.tips[e], Y = v[o + 1] - M.tips[e + 1], w = Math.exp(-(X * X + Y * Y) / (.0009 * K * K)); q = Math.max(q, .0060 * K * w * r); } v[o] = HIT[1] + dx * q;")
rep("t, D, L), q = Math.max(.0003 * K,","t, D, L), q0 = Math.max(.0003 * K,") if "t, D, L), q = Math.max(.0003 * K," in s else rep("D, L), q = Math.max(.0003 * K,","D, L), q0 = Math.max(.0003 * K,")
open(p,'w').write(s)
