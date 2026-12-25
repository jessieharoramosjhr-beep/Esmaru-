p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:80],s.count(a)); s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# 1 the strip stops where the sash begins
rep("let r = .035 * K; for (const f of rest) r = Math.min(r, far(f, x, y, z, w)); return r - d; });",
    "let r = short ? .035 * K : Math.min(.035 * K, .035 * K + (y - M.yW - .040 * K) * 4); for (const f of rest) r = Math.min(r, far(f, x, y, z, w)); return r - d; });")
# 2 no strap under the strip that crosses that shoulder
rep("if (strapped) for (const e of [-1, 1]) {","if (strapped) for (const e of [-1, 1]) { if (w.strip && e === w.sg) continue;")
# 4 what goes under the sash is pressed flat by it
rep("yield* trim(s, q, q.uneven == null ? 1 : q.uneven, q.cut || sd, K); if (late()) yield;",
    "yield* trim(s, q, q.uneven == null ? 1 : q.uneven, q.cut || sd, K); if (late()) yield; const yT = q.free ? -9 : M.yW + .038 * K;")
rep("* (q.curl == null ? 1 : q.curl); v[o] += v[o + 3] * k;","* (q.curl == null ? 1 : q.curl), k = k0 * mix(.30, 1, sst(yT - .016 * K, yT + .010 * K, v[o + 1])); v[o] += v[o + 3] * k;")
rep("const e = 1 - sst(0, .022, f), k = (q.lift || 0) + th","const e = 1 - sst(0, .022, f), k0 = (q.lift || 0) + th")
# 3 a pin is straight
rep("if (w.pin) { const D = onFront(M, F, 9, (t, q) => { q[0] = M.xn * (.95 - .55 * t); q[1] = M.yA + r(.105 - .035 * t); }, t => r(.0048 - .0030 * Math.abs(t - .5))); if (D.n > 6) {",
    "if (w.pin) { const D = onFront(M, F, 9, (t, q) => { q[0] = M.xn * (.95 - .55 * t); q[1] = M.yA + r(.105 - .035 * t); }, r(.0030)); if (D.n > 6) { { const a = [0, 1, 2].map(c => D.p[c]), b = [0, 1, 2].map(c => D.p[(D.n - 1) * 3 + c]); let up = 0; for (let i = 0; i < D.n; i++) up = Math.min(up, D.p[i * 3 + 2] - mix(a[2], b[2], i / (D.n - 1))); for (let i = 0; i < D.n; i++) for (let c = 0; c < 3; c++) D.p[i * 3 + c] = mix(a[c], b[c], i / (D.n - 1)) + (c === 2 ? up : 0); }")
# 5 knots
a=s.index("  /* a knot: a strip that goes round the ones it holds, a little askew */"); b=s.index("  /* plaited cuffs, three or four rows of them */")
s=s[:a]+r'''  /* a knot: short fat folds of hide pulled tight over one another, each diving under the last. list: [slant, half length, half width, how high, sideways, up] */
  const FOLD = [[-1, -2.6, -.9, -.4, 0, .30], [-1.02, -.9, -1, .1, 9, .55], [-.86, .3, -.75, .66, 9, .85], [-.46, .85, -.30, .95, 9, 1], [-.10, .70, .15, .98, 9, .86], [.12, .74, -.15, .98, 9, .86], [.46, .90, .30, .95, 9, 1], [.86, .3, .75, .66, 9, .85], [1.02, -.9, 1, .1, 9, .55], [1, -2.6, .9, -.4, 0, .30]];
  function knot(M, s, a, y, off, list, mt) {
    const g = a / TAU * NA, r = chR(M.C, y, g) + off, sn = Math.sin(a), cs = Math.cos(a), W = new Float32Array(NB), n = 11, nr = FOLD.length, Z = [cs, 0, -sn]; chW(M.C, y, g, W, 0);
    for (const [sl, L, hw, hg, dx, dy] of list) { const base = s.n, dr = [Z[0] * Math.sin(sl), Math.cos(sl), Z[2] * Math.sin(sl)], sd = [Z[0] * Math.cos(sl), -Math.sin(sl), Z[2] * Math.cos(sl)];
      for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, e = Math.pow(Math.max(0, 1 - t * t), .5), w = hw * (.62 + .38 * Math.pow(1 - Math.abs(t), .5)), up = hg * (e * 1.35 - .35), tn = [0, 0, 0], lean = t * .8; for (let j = 0; j < nr; j++) { const f = FOLD[j], p = point(s), o = p * ST, v = s.v, h = up + f[1] * hg * .42 * (.5 + .5 * e), x = f[0] * w; const R = r + h; const px = dr[0] * t * L + sd[0] * x + Z[0] * dx, py = dr[1] * t * L + sd[1] * x + dy, pz = dr[2] * t * L + sd[2] * x + Z[2] * dx;
        v[o] = sn * R + px; v[o + 1] = y + py; v[o + 2] = M.zc + cs * R + pz; const k = f[3] * Math.sqrt(Math.max(.1, 1 - lean * lean * .6)); v[o + 3] = sd[0] * f[2] + sn * k + dr[0] * lean * .7; v[o + 4] = sd[1] * f[2] + dr[1] * lean * .7; v[o + 5] = sd[2] * f[2] + cs * k + dr[2] * lean * .7; const l = Math.hypot(v[o + 3], v[o + 4], v[o + 5]) || 1; v[o + 3] /= l; v[o + 4] /= l; v[o + 5] /= l; v[o + 6] = x + sl; v[o + 7] = t * L + sl * .3; v[o + 8] = v[o + 9] = 9; v[o + 11] = f[5] * (.55 + .45 * e); v[o + 12] = mt; for (let b = 0; b < NB; b++) v[o + WT + b] = W[b]; } }
      for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < nr; j++) { const A = base + i * nr + j, B = A + nr; s.t.push(A, B, A + 1, A + 1, B, B + 1); } }
  }
'''+s[b:]
a=s.index("    if (late()) yield; knot(M, s, g0, yk,"); b=s.index("s.fine = .55; add(s);",a)
s=s[:a]+r'''    if (late()) yield; knot(M, s, g0, yk, r(.0125), [[.50, r(.030), r(.0125), r(.0085), 0, 0], [-.62, r(.027), r(.0120), r(.0125), r(.002), r(.001)], [1.45, r(.0125), r(.0105), r(.0165), r(.001), r(.002)]], S0); if (late()) yield;
    if (w.cord) knot(M, s, g0 - .10, yk - r(.001), r(.0150), [[.7, r(.012), r(.0060), r(.0060), 0, 0], [-.7, r(.012), r(.0060), r(.0085), 0, 0]], mat.cord); else knot(M, s, g0 - .10, yk - r(.001), r(.0145), [[.85, r(.0150), r(.0075), r(.0055), 0, 0], [-.75, r(.0140), r(.0072), r(.0085), r(.001), 0]], T); '''+s[b:]
# 6 the instep straps run on up under the binding at the ankle
rep("strap([inn, h, ball + r(.030)], [mix(cx, out, .8), ya - r(.018), za + r(.004)], [cx, sole + r(.09), mix(ball, za, .62)]","strap([inn, h, ball + r(.030)], [mix(cx, out, .8), ya + r(.012), za + r(.010)], [cx, sole + r(.10), mix(ball, za, .60)]")
rep("strap([mix(cx, inn, .8), ya - r(.016), za + r(.004)], [out, h, ball + r(.046)], [cx, sole + r(.09), mix(ball, za, .62)]","strap([mix(cx, inn, .8), ya + r(.013), za + r(.010)], [out, h, ball + r(.046)], [cx, sole + r(.10), mix(ball, za, .60)]")
# 7 a cap over the shoulder
i=s.index("  /* the wide sash, wound three or four times, its belt and their knots */")
s=s[:i]+r'''  /* a piece of hide over the end of a shoulder: half planes turning about a line from front to back through the joint. side -1 left, 1 right.
     from, to: how far it reaches, from the neck (below 0) over the top and down the arm; half: how far round to front and back */
  function* cap(M, side, q) {
    const K = M.K, O = M.O, J = side < 0 ? 3 : 5, c = [O[J * 3], O[J * 3 + 1] - .012 * K, M.zc * .5 + O[J * 3 + 2] * .5], nr = q.rows || 15, nc = 19, s = sheet(nr * nc + 500); let l0 = null;
    const list = M.B.shl || (M.B.shl = (() => { const L = [], T = M.B.T, P = M.B.P, y0 = O[10] - .17 * K; for (const k of [0, 1, 2]) for (const t of M.B.L[k]) if (Math.min(P[T[t * 3] * 3 + 1], P[T[t * 3 + 1] * 3 + 1], P[T[t * 3 + 2] * 3 + 1]) > y0 && Math.max(P[T[t * 3] * 3 + 1], P[T[t * 3 + 1] * 3 + 1], P[T[t * 3 + 2] * 3 + 1]) < M.B.yN) L.push(t); return Int32Array.from(L); })()); if (late()) yield;
    for (let r = 0; r < nr; r++) { const th = mix(q.from, q.to, r / (nr - 1)), V = [Math.sin(th) * side, Math.cos(th), 0], L = arc(M, list, c, Z1, V, -q.half, q.half, nc, q.off); if (!L) return null;
      for (let i = 0; i < nc; i++) { const o = point(s) * ST, v = s.v; for (let k = 0; k < 3; k++) { v[o + k] = L.p[i * 3 + k]; v[o + 3 + k] = L.m[i * 3 + k]; } for (let b = 0; b < NB; b++) v[o + WT + b] = L.w[i * NB + b]; if (i) { const e = o - ST; v[o + 6] = v[e + 6] + Math.hypot(v[o] - v[e], v[o + 1] - v[e + 1], v[o + 2] - v[e + 2]); } v[o + 7] = r ? s.v[o - nc * ST + 7] + Math.hypot(v[o] - v[o - nc * ST], v[o + 1] - v[o - nc * ST + 1], v[o + 2] - v[o - nc * ST + 2]) : 0; v[o + 9] = 9; v[o + 11] = 1; } if (late()) yield; }
    for (let r = 0; r + 1 < nr; r++) for (let i = 0; i + 1 < nc; i++) { const a = r * nc + i, b = a + 1, d = a + nc, e = d + 1; if (side > 0) s.t.push(a, b, d, d, b, e); else s.t.push(a, d, b, b, d, e); }
    normals(s); yield* soften(s, 7, 2); normals(s); if (late()) yield;
    /* how far inside its outline: an ellipse, torn */
    const v = s.v, w = v[(nr * nc - 1) * ST + 6], h = v[((nr - 1) * nc + (nc >> 1)) * ST + 7]; for (let r = 0; r < nr; r++) { const len = v[((r + 1) * nc - 1) * ST + 6]; for (let i = 0; i < nc; i++) { const o = (r * nc + i) * ST, x = (v[o + 6] / len) * 2 - 1, y = v[o + 7] / Math.max(1e-3, v[((nr - 1) * nc + i) * ST + 7]) * 2 - 1, e = Math.pow(Math.pow(Math.abs(x), 2.6) + Math.pow(Math.abs(y), 2.6), 1 / 2.6); v[o + 8] = (1 - e) * .5 * Math.min(len, h) - .012 * K - (q.torn || 0) * K * (Math.pow(noise(v[o + 6] * 55 + q.seed, v[o + 7] * 55, 3), 2) * .040 + noise(v[o + 6] * 19, v[o + 7] * 19, q.seed) * .016); v[o + 6] -= len / 2; } }
    return s;
  }
'''+s[i:]
rep("    if (trims.n) add(trims);\n    if (rows)",r'''    /* a ragged piece of hide on the shoulder, tied down; or short wide sleeves */
    if (w.patch) for (const e of w.patch) { const s = yield* cap(M, e, { from: -.55, to: 1.95, half: 1.18, off: .0030 * K + (e === w.sg ? th * 1.5 : 0), torn: 1, seed: sd + e * 7 }); if (s) { const p = yield* piece(M, s, { line: (x, y, z, d) => d, mat: mat(w.patchC || w.c0, w.c1, 'patch'), thick: th * 1.2, seed: sd + e * 3 + 9, uneven: 2.2, seam: () => 9, only: true, free: true, curl: 1.8 }); p.fine = .8; add(p); } if (late()) yield; }
    if (w.sleeves) for (const e of [-1, 1]) { const s = yield* cap(M, e, { from: -.30, to: 2.45, half: 2.2, off: .0052 * K, torn: 0, seed: sd + e, rows: 19 }); if (s) { const p = yield* piece(M, s, { line: (x, y, z, d) => d + .012 * K, mat: A, thick: th, seed: sd + e * 3, uneven: 1, seam: () => 9, only: true, free: true }); for (const L of runs(p, () => 1, .009 * K)) hem(trims, L, { wide: .0075 * K, th: .0015 * K, mat: E, seed: sd + e }); add(p); } if (late()) yield; }
    if (trims.n) add(trims);
    if (rows)''')
# kids: a cord at the waist; and everything one person wears, in order
i=s.index("  /* a knot: short fat folds of hide")
s=s[:i]+r'''  function* girdle(M, w, mat, add) {   /* a child's cord, twice round, tied in front */
    const K = M.K, r = q => q * K, s = sheet(1400), g0 = -2.75; s.fine = .55; const line = (dy, off, ph) => onChart(M.C, 73, (t, q) => { const a = g0 + t * TAU; q[0] = M.yW + dy + r(.004) * Math.sin(a * 2 + ph); q[1] = a / TAU * NA; }, off);
    for (const [d, e] of [[r(.0045), 0], [-r(.0045), 2]]) ribbon(s, line(d, r(.0052), e), { round: true, hw: r(.0042), mat: mat.cord, closed: true, sit: .8 }); if (late()) yield; knot(M, s, g0, M.yW, r(.0060), [[.7, r(.0125), r(.0065), r(.0065), 0, 0], [-.7, r(.0125), r(.0065), r(.0090), 0, 0]], mat.cord);
    for (const e of [-1, 1]) ribbon(s, onChart(M.C, 12, (t, q) => { q[0] = M.yW - r(.004) - t * r(.105 + .02 * e); q[1] = (g0 + e * (.05 + .07 * t)) / TAU * NA; }, t => r(.0085 + .012 * t)), { round: true, hw: r(.0036), mat: mat.cord, taper: 1, sit: 0 }); add(s); if (late()) yield;
  }
  function* dress(M, w, mat, add) {
    const top = []; yield* tops(M, w, mat, s => { top.push(s); return add(s); }); if (late()) yield; if (w.cut === 'kid') yield* girdle(M, w, mat, add); else yield* waist(M, w, mat, add); if (late()) yield;
    if (w.cut !== 'kid') { yield* beads(M, w, mat, add, top); if (late()) yield; yield* tucked(M, w, mat, add); } if (!w.bareArms) yield* cuffs(M, w, mat, add); if (late()) yield; yield* feet(M, w, mat, add);
  }
'''+s[i:]
rep("api._ = { frontMap,","api._ = { dress, girdle, cap, frontMap,")
open(p,'w').write(s)
