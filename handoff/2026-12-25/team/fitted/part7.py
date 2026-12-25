p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'
s=open(p).read()
# soften: only along the way out, so free edges keep their place
a=s.index("  /* soften: places by `it` rounds"); b=s.index("    for (let r = 0; r < iw; r++) {")
s=s[:a]+r'''  /* soften: places by `it` rounds, only outward and only along the way out, so free edges stay where they are; weights by `iw` rounds */
  function* soften(s, it, iw) {
    const { d, l } = around(s), v = s.v, n = s.n, T = new Float32Array(n * NB), H = new Float32Array(n); if (late()) yield;
    for (let r = 0; r < it; r++) {
      for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const m = d[i + 1] - d[i]; if (!m) { T[i] = 0; continue; } for (let q = d[i]; q < d[i + 1]; q++) { const b = l[q] * ST; x += v[b]; y += v[b + 1]; z += v[b + 2]; } const o = i * ST; T[i] = ((x / m - v[o]) * v[o + 3] + (y / m - v[o + 1]) * v[o + 4] + (z / m - v[o + 2]) * v[o + 5]) * .7; }
      for (let i = 0; i < n; i++) { const o = i * ST, k = Math.max(-H[i], T[i]); H[i] += k; v[o] += v[o + 3] * k; v[o + 1] += v[o + 4] * k; v[o + 2] += v[o + 5] * k; }
      if (late()) yield;
    }
'''+s[b:]
s=s.replace("yield* soften(s, 8, 2); normals(s);","yield* soften(s, 9, 0); normals(s); if (late()) yield; yield* soften(s, 9, 2); normals(s);")
# tape picks the edge by which line it is nearest
a=s.index("    /* tape(piece, line, where)"); b=s.index("    let zone, rows = null;")
s=s[:a]+r'''    /* tape(piece, line, the piece's other lines): the edge that follows this line is bound with a strip and sewn down */
    const far = (f, x, y, z, w) => { const v = f(x, y, z, w), e = .002; return Math.abs(v) / Math.max(.35, Math.hypot(f(x + e, y, z, w) - v, f(x, y + e, z, w) - v) / e); };
    const tape = (o, line, ...rest) => o.tape.push((x, y, z, w) => { const d = far(line, x, y, z, w); let r = .035 * K; for (const f of rest) r = Math.min(r, far(f, x, y, z, w)); return r - d; });
'''+s[b:]
s=s.replace("tape(put({ line: l }), sl);\n      if (w.cut === 'cross')","tape(put({ line: l }), sl, hole, tuck);\n      if (w.cut === 'cross')")
s=s.replace("tape(o, d); tape(o, sl); }","tape(o, d, sl, hole, tuck, front); tape(o, sl, d, hole, tuck, front); }")
s=s.replace("z < M.zc ? seam(x, y) : 9) }), top);","z < M.zc ? seam(x, y) : 9) }), top, hole, tuck);")
s=s.replace(": A }), neck); tape(put({ line: c.min(over, hole, tuck, front), lift: th }), over);",": A }), neck, hole, tuck); tape(put({ line: c.min(over, hole, tuck, front), lift: th }), over, hole, tuck, front);")
s=s.replace("B0.fold = hang(.0062 * K, sd); tape(put({ line: l }), neck);","B0.fold = hang(.0062 * K, sd); tape(put({ line: l }), neck, hole, tuck);")
s=s.replace("tape(put({ line: l, uneven: 1.3 }), a);","tape(put({ line: l, uneven: 1.3 }), a, hole, (x, y, z) => z < M.zc ? b(x, y) : k(x, y));")
s=s.replace("tape(put({ line: l }), neck);\n    } else return;","tape(put({ line: l }), neck, hole2, hem);\n    } else return;")
# straps as ribbons on the sheet
s=s.replace("if (w.straps) { zone = c.max(l, c.min(st, up)); put({ line: c.min(st, up), lift: th * .6, mat: E, thick: .0022 * K, uneven: .3 }); }","if (w.straps) { zone = c.max(l, c.min(st, up)); strapped = xs; }")
s=s.replace("    let zone, rows = null;\n","    let zone, rows = null, strapped = 0;\n")
s=s.replace("    if (trims.n) add(trims);","""    if (strapped) for (const e of [-1, 1]) { const L = overShoulder(M, base, a => e * mix(.70 * c.Xa, strapped, Math.pow(Math.sin(a), .7)), .10, Math.PI + .02, 34, th * 1.15); if (L) { ribbon(trims, L, { hw: .0086 * K, th: .0021 * K, mat: E, wave: .35 }); for (const k of [2, L.n - 3]) for (const q of [-1, 1]) bead(trims, L.p[k * 3] + q * .0038 * K, L.p[k * 3 + 1], L.p[k * 3 + 2] + L.m[k * 3 + 2] * .0022 * K, [q * .7, .7, 0], [L.m[k * 3], L.m[k * 3 + 1], L.m[k * 3 + 2]], .0042 * K, .0013 * K, 1, mat.thread, L.w, k * NB); } if (late()) yield; }
    if (trims.n) add(trims);""")
i=s.index("  /* ================= 5. the cutter's lines on this body")
s=s[:i]+r'''  /* a line over the shoulder on a sheet of cloth: x(a) for a turning from level in front (0) over the top to level behind (pi) */
  function overShoulder(M, s, x, a0, a1, n, off) {
    const L = path(n), v = s.v, t = s.t, yA = M.yA, zc = M.zc; let k = 0; const list = []; for (let q = 0; q < t.length; q += 3) { const a = v[t[q] * ST + 1], b = v[t[q + 1] * ST + 1], c = v[t[q + 2] * ST + 1]; if (Math.max(a, b, c) > yA - .03 * M.K) list.push(q); }
    for (let i = 0; i < n; i++) { const an = mix(a0, a1, i / (n - 1)), X = x(cl(an, 0, Math.PI)), dy = Math.sin(an), dz = -Math.cos(an); let best = 0, bt = -1, b1 = 0, b2 = 0;
      for (const q of list) { const A = t[q] * ST, B = t[q + 1] * ST, C = t[q + 2] * ST, ax = v[A] - X; if ((ax > 0 && v[B] > X && v[C] > X) || (ax < 0 && v[B] < X && v[C] < X)) continue; const ex = v[B] - v[A], ey = v[B + 1] - v[A + 1], ez = v[B + 2] - v[A + 2], fx = v[C] - v[A], fy = v[C + 1] - v[A + 1], fz = v[C + 2] - v[A + 2], px = dy * fz - dz * fy, py = dz * fx, pz = -dy * fx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-12) continue; const sx = -ax, sy = yA - v[A + 1], sz = zc - v[A + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < -1e-4 || u > 1.0001) continue; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, w = (dy * qy + dz * qz) / det; if (w < -1e-4 || u + w > 1.0001) continue; const r = (fx * qx + fy * qy + fz * qz) / det; if (r > best) { best = r; bt = q; b1 = u; b2 = w; } }
      if (bt < 0) continue; const A = t[bt] * ST, B = t[bt + 1] * ST, C = t[bt + 2] * ST, b0 = 1 - b1 - b2; for (let c = 0; c < 3; c++) { const m = v[A + 3 + c] * b0 + v[B + 3 + c] * b1 + v[C + 3 + c] * b2; L.m[k * 3 + c] = m; L.p[k * 3 + c] = v[A + c] * b0 + v[B + c] * b1 + v[C + c] * b2 + m * off; } for (let c = 0; c < NB; c++) L.w[k * NB + c] = v[A + WT + c] * b0 + v[B + WT + c] * b1 + v[C + WT + c] * b2; k++; }
    L.n = k; return k > 5 ? L : null;
  }

'''+s[i:]
open(p,'w').write(s)
