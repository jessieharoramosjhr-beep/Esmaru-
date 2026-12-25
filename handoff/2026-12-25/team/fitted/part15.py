p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep(".0007 * K + .022 * K * (1 - Math.exp(-(d - .0014 * K) / (.045 * K)))",".0007 * K + .034 * K * (1 - Math.exp(-(d - .0014 * K) / (.045 * K)))")
rep("const B = M.B, on = new Set(B.L[0]); for (const t of B.L[5]) on.add(t);","const B = M.B, on = new Set(B.L[0]), T = B.T, arm = i => B.part[i] === 1 || B.part[i] === 2; for (const t of B.L[5]) if (arm(T[t * 3]) + arm(T[t * 3 + 1]) + arm(T[t * 3 + 2]) < 2 || B.P[T[t * 3] * 3 + 1] > M.O[10] - .012 * M.K) on.add(t);   /* of the arm only the top of the shoulder */")
rep("const n = L.n, m = list.length, base = s.n, K = M.K, was = new Uint8Array(n * m);","const n = L.n, m = list.length, base = s.n, K = M.K, was = new Uint8Array(n * m); for (let e = 0; e < 4; e++) for (let c = 0; c < 3; c++) { let q = L.d[c]; for (let i = 1; i + 1 < n; i++) { const o = i * 3 + c, x = L.d[o]; L.d[o] = x * .5 + (q + L.d[o + 3]) * .25; q = x; } }\n   ")
open(p,'w').write(s)
