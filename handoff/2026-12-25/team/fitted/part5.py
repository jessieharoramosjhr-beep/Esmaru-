p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'
s=open(p).read()
i=s.index("  /* ================= 4. things wound, laid or strung on the body")
hem=r'''  /* the cut edges of a piece as lines: every run of edge for which pick(x, y, z, seam) > 0, evenly spaced and a little smoothed. Each gives places, ways out of the cloth, ways off its edge, weights */
  function runs(s, pick, step) {
    const E = s.cut, v = s.v, next = new Map(), prev = new Set(), out = []; for (let q = 0; q < E.length; q += 2) { next.set(E[q], E[q + 1]); prev.add(E[q + 1]); }
    const heads = []; for (const a of next.keys()) if (!prev.has(a)) heads.push(a); const seen = new Set(), walk = a => { const l = [a]; seen.add(a); while (next.has(a)) { a = next.get(a); l.push(a); if (seen.has(a)) break; seen.add(a); } return l; }, lines = heads.map(walk); for (const a of next.keys()) if (!seen.has(a)) lines.push(walk(a));
    const good = i => pick(v[i * ST], v[i * ST + 1], v[i * ST + 2], v[i * ST + 8]) > 0;
    for (const l of lines) { let a = 0; while (a < l.length) { while (a < l.length && !good(l[a])) a++; let b = a; while (b < l.length && good(l[b])) b++; if (b - a > 2) { let len = 0; for (let k = a + 1; k < b; k++) len += Math.hypot(v[l[k] * ST] - v[l[k - 1] * ST], v[l[k] * ST + 1] - v[l[k - 1] * ST + 1], v[l[k] * ST + 2] - v[l[k - 1] * ST + 2]);
      if (len > .03) { const n = Math.max(4, Math.round(len / step) + 1), L = path(n); L.d = new Float32Array(n * 3); L.len = len; let k = a, at = 0, sg = 0; for (let j = 0; j < n; j++) { const w = len * j / (n - 1); for (;;) { sg = Math.hypot(v[l[k + 1] * ST] - v[l[k] * ST], v[l[k + 1] * ST + 1] - v[l[k] * ST + 1], v[l[k + 1] * ST + 2] - v[l[k] * ST + 2]); if (at + sg >= w || k + 2 >= b) break; at += sg; k++; } const f = sg > 0 ? cl((w - at) / sg, 0, 1) : 0, A = l[k] * ST, B = l[k + 1] * ST; for (let c = 0; c < 3; c++) { L.p[j * 3 + c] = mix(v[A + c], v[B + c], f); L.m[j * 3 + c] = mix(v[A + 3 + c], v[B + 3 + c], f); } for (let c = 0; c < NB; c++) L.w[j * NB + c] = mix(v[A + WT + c], v[B + WT + c], f); }
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { let was = L.p[c]; for (let j = 1; j + 1 < n; j++) { const o = j * 3 + c, x = L.p[o]; L.p[o] = x * .5 + (was + L.p[o + 3]) * .25; was = x; } }
        for (let j = 0; j < n; j++) { const a3 = Math.max(0, j - 1) * 3, b3 = Math.min(n - 1, j + 1) * 3, o = j * 3, tx = L.p[b3] - L.p[a3], ty = L.p[b3 + 1] - L.p[a3 + 1], tz = L.p[b3 + 2] - L.p[a3 + 2], nx = L.m[o], ny = L.m[o + 1], nz = L.m[o + 2]; let x = ty * nz - tz * ny, y = tz * nx - tx * nz, z = tx * ny - ty * nx; const q = Math.hypot(x, y, z) || 1; L.d[o] = x / q; L.d[o + 1] = y / q; L.d[o + 2] = z / q; } out.push(L); } } a = b + 1; } }
    return out;
  }
  /* a strip of hide folded over such an edge, and the cord that sews it on */
  const TAPE = [[-1, -.2, -.9, .4, 0, .75], [-.94, .75, -.45, .9, .08, 1], [-.5, 1, 0, 1, .5, 1], [-.08, .95, .3, .95, 9, 1], [.16, .1, 1, .1, 9, .95], [.12, -1.6, .8, -.6, 9, .75], [-.45, -2.2, 0, -1, 9, .45]];
  function hem(s, L, q) {   /* wide, th, mat */
    const base = s.n, n = L.n, nr = TAPE.length, P = L.p, N = L.m, D = L.d; let run = 0;
    for (let i = 0; i < n; i++) { if (i) run += Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2], P[i * 3 + 2] - P[i * 3 - 1]); const w = q.wide * (1 + .45 * (noise(run * 70, q.seed, 2) - .5)), th = q.th * (1 + .5 * (noise(run * 110, q.seed, 5) - .5));
      for (let j = 0; j < nr; j++) { const f = TAPE[j], p = point(s), o = p * ST, v = s.v; for (let c = 0; c < 3; c++) { v[o + c] = P[i * 3 + c] + D[i * 3 + c] * f[0] * w + N[i * 3 + c] * f[1] * th; v[o + 3 + c] = D[i * 3 + c] * f[2] + N[i * 3 + c] * f[3]; } v[o + 6] = run; v[o + 7] = f[0] * w + (f[1] < 0 && j > 3 ? .01 : 0); v[o + 8] = 9; v[o + 9] = f[4] > 1 ? 9 : f[4] * w; v[o + 11] = f[5]; v[o + 12] = q.mat; for (let b = 0; b < NB; b++) v[o + WT + b] = L.w[i * NB + b]; } }
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < nr; j++) { const a = base + i * nr + j, b = a + nr; s.t.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  function sew(s, L, q) {   /* whip stitches: every so far a short cord, aslant over the seam. from, to: metres off the edge; rad; gap */
    const n = L.n, P = L.p, N = L.m, D = L.d, m = Math.max(1, Math.floor(L.len / q.gap)), nr = 5, na = 5; for (let i = 0; i < m; i++) { const u = (i + .5 + .25 * (hash(i, q.seed, 3) - .5)) / m * (n - 1), a = Math.min(n - 2, Math.floor(u)), f = u - a, base = s.n, T = [0, 0, 0], p0 = [0, 0, 0], N0 = [0, 0, 0], D0 = [0, 0, 0]; for (let c = 0; c < 3; c++) { p0[c] = mix(P[a * 3 + c], P[a * 3 + 3 + c], f); T[c] = P[a * 3 + 3 + c] - P[a * 3 + c]; N0[c] = mix(N[a * 3 + c], N[a * 3 + 3 + c], f); D0[c] = mix(D[a * 3 + c], D[a * 3 + 3 + c], f); } const tl = Math.hypot(...T) || 1; for (let c = 0; c < 3; c++) T[c] /= tl; const R = q.rad * (.85 + .3 * hash(i, q.seed, 5)), sl = q.slant * (.8 + .4 * hash(i, q.seed, 9));
      for (let k = 0; k < na; k++) { const e = k / (na - 1), x = mix(q.from, q.to, e), h = q.high + (Math.sin(e * Math.PI) - .55) * R * 1.5, sx = [0, 0, 0]; for (let c = 0; c < 3; c++) sx[c] = T[c] - D0[c] * sl; const l = Math.hypot(...sx); for (let j = 0; j < nr; j++) { const an = -HALF * 1.25 + j / (nr - 1) * HALF * 2.5, S0 = Math.sin(an), C0 = Math.cos(an), p = point(s), o = p * ST, v = s.v; for (let c = 0; c < 3; c++) { v[o + c] = p0[c] + D0[c] * x + T[c] * (x - q.from) * sl + N0[c] * (h + C0 * R) + sx[c] / l * S0 * R; v[o + 3 + c] = N0[c] * C0 + sx[c] / l * S0; } v[o + 6] = an * R; v[o + 7] = e * (q.to - q.from) + i * .013; v[o + 8] = v[o + 9] = 9; v[o + 11] = .55 + .45 * C0; v[o + 12] = q.mat; for (let b = 0; b < NB; b++) v[o + WT + b] = mix(L.w[a * NB + b], L.w[(a + 1) * NB + b], f); } }
      const fl = q.to > q.from; for (let k = 0; k + 1 < na; k++) for (let j = 0; j + 1 < nr; j++) { const A = base + k * nr + j, B = A + nr; if (fl) s.t.push(A, A + 1, B, B, A + 1, B + 1); else s.t.push(A, B, A + 1, A + 1, B, B + 1); } }
  }

'''
s=s[:i]+hem+s[i:]
# the tops use them
a=s.index("    const main = [], put = (q, on) =>"); b=s.index("    let zone, rows = null;")
s=s[:a]+r'''    const main = [], put = q => { const o = Object.assign({ thick: th, seed: sd, mat: A, tape: [] }, q); main.push(o); return o; };
    /* tape(piece, line, where): the edge that follows this line is bound with a strip and sewn down */
    const tape = (o, line, clip) => o.tape.push((x, y, z, w) => Math.min(.009 * K - Math.abs(line(x, y, z, w)), clip ? clip(x, y, z, w) : 9));
'''+s[b:]
s=s.replace("put({ line: l }); bind(sl, c.min(hole, tuck));\n      if (w.cut === 'cross')","tape(put({ line: l }), sl);\n      if (w.cut === 'cross')")
s=s.replace("put({ line: c.min(l, d, front), mat: mat(w.half, w.c1, 'half'), lift: th }); bind(d, c.min(sl, hole, tuck, front), th); }","const o = put({ line: c.min(l, d, front), mat: mat(w.half, w.c1, 'half'), lift: th }); tape(o, d); tape(o, sl); }")
s=s.replace("put({ line: l, seam: seam && ((x, y, z) => z < M.zc ? seam(x, y) : 9) }); bind(top, c.min(hole, tuck));","tape(put({ line: l, seam: seam && ((x, y, z) => z < M.zc ? seam(x, y) : 9) }), top);")
s=s.replace("zone = l; const over = (x, y) =>","zone = l; const over = (x, y) =>")
s=s.replace("put({ line: l, mat: w.half ? mat(w.half, w.c1, 'half') : A }); bind(neck, c.min(hole, tuck)); put({ line: c.min(over, hole, tuck, front), lift: th }); bind(over, c.min(hole, tuck, front), th);","tape(put({ line: l, mat: w.half ? mat(w.half, w.c1, 'half') : A }), neck); tape(put({ line: c.min(over, hole, tuck, front), lift: th }), over);")
s=s.replace("B0.fold = hang(.0062 * K, sd); put({ line: l }); bind(neck, c.min(hole, tuck));","B0.fold = hang(.0062 * K, sd); tape(put({ line: l }), neck);")
s=s.replace("put({ line: l, uneven: 1.3 }); bind(a, c.min(hole, (x, y, z) => z < M.zc ? b(x, y) : k(x, y)));","tape(put({ line: l, uneven: 1.3 }), a);")
s=s.replace("put({ line: l }); bind(neck, hole2);","tape(put({ line: l }), neck);")
s=s.replace("const base = yield* coat(M, Object.assign(B0, { zone })); for (const q of main) add(yield* piece(M, base, q));","""const base = yield* coat(M, Object.assign(B0, { zone })), trims = sheet(1500); trims.fine = .5;
    for (const q of main) { const p = yield* piece(M, base, q); add(p); for (const f of q.tape) for (const L of runs(p, f, .009 * K)) { hem(trims, L, { wide: .0088 * K, th: .0016 * K, mat: E, seed: sd + main.indexOf(q) * 3 }); sew(trims, L, { from: -.0125 * K, to: .0022 * K, rad: .00105 * K, gap: .0118 * K, slant: .5, high: .0016 * K, mat: mat.thread, seed: sd | 0 }); if (late()) yield; } }
    if (trims.n) add(trims);""")
assert "bind(" not in s[s.index("function* tops"):s.index("/* the wide sash")], s[s.index("function* tops"):s.index("/* the wide sash")].count("bind(")
# knot: solid
s=s.replace("    ribbon(s, L, { hw, th: .0032 * M.K, mat: mt, closed: true, wave: .3 });\n  }","""    const W = new Float32Array(NB), R0 = r + off - .001 * M.K; chW(M.C, y, g, W, 0); bead(s, sn * R0, y, M.zc + cs * R0, [cs * skew, 1, -sn * skew], [sn, 0, cs], hgt * .93, hw * .92, dep / hw * .98, mt, W, 0);
    ribbon(s, L, { hw, th: .0026 * M.K, mat: mt, closed: true, wave: .5 });
  }""")
open(p,'w').write(s)
