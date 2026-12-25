p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("  const skinG = function* (M)","""  /* a top is held by the shoulders and the trunk: under the arm it rides up a little with the arm (most: how much), it is not carried off by it */
  const ARM = [3, 4, 5, 6, 18, 19, 20, 21];
  function calm(D, o, most) { let a = 0, t = 0; for (let b = 0; b < NB; b++) { const w = D[o + b]; if (w) if (LIMB[b] === 1 || LIMB[b] === 2) a += w; else t += w; } if (a <= most * (a + t)) return; if (t < .02) { D[o + 2] += a * (1 - most); for (const b of ARM) D[o + b] *= most; return; } const k = most * t / (1 - most) / a, g = (a - a * k) / t; for (let b = 0; b < NB; b++) D[o + b] *= LIMB[b] === 1 || LIMB[b] === 2 ? k : 1 + g; }
  const skinG = function* (M)""")
rep("hitW(M.B, 1 - L, v, o + WT); } if ((i & 31)","hitW(M.B, 1 - L, v, o + WT); const h = sst(M.yA + .02 * K, M.O[10] - .01 * K, v[o + 1]); if (h < 1) calm(v, o + WT, .28 + .72 * h); } if ((i & 31)")
rep("hitW(M.B, 1, v, o + WT); v[o + 11] = list[j][1] * (1 - sst(.004 * K, .016 * K, HIT[0])); }","hitW(M.B, 1, v, o + WT); let a = 0; for (const b of ARM) a += v[o + WT + b]; v[o + 11] = list[j][1] * (1 - sst(.004 * K, .016 * K, HIT[0])) * (v[o + 1] < M.O[10] - .02 * K ? 1 - sst(.25, .6, a) : 1); }")
rep("  /* the ways off to one side of a line","""  /* runs that follow one another touch, so that the shade has no gaps */
  function joined(R) { for (const a of R) { const e = (a.n - 1) * 3; let b = null, m = .014 * .014; for (const q of R) { if (q === a) continue; const x = q.p[0] - a.p[e], y = q.p[1] - a.p[e + 1], z = q.p[2] - a.p[e + 2], d = x * x + y * y + z * z; if (d < m) { m = d; b = q; } } if (b) for (let c = 0; c < 3; c++) { a.p[e + c] = b.p[c]; a.m[e + c] = b.m[c]; a.d[e + c] = b.d[c] = (a.d[e + c] + b.d[c]) / 2; } else { const x = a.p[0] - a.p[e], y = a.p[1] - a.p[e + 1], z = a.p[2] - a.p[e + 2]; if (x * x + y * y + z * z < m) for (let c = 0; c < 3; c++) { a.p[e + c] = a.p[c]; a.m[e + c] = a.m[c]; a.d[e + c] = a.d[c] = (a.d[e + c] + a.d[c]) / 2; } } } return R; }
  /* the ways off to one side of a line""")
rep("for (const p of whole) for (const L of runs(p, (x, y)","for (const p of whole) for (const L of joined(runs(p, (x, y)"); rep("? 1 : -1, .012 * K)) yield* strip","? 1 : -1, .010 * K))) yield* strip")
open(p,'w').write(s)
