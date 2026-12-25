p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
# --- taut outline: follows shallow hollows, spans deep ones
rep("for (let j = 0; j < n; j++) { C.r[s * n + j] = hR[j]; C.rs[s * n + j] = cR[j];","for (let j = 0; j < n; j++) { C.r[s * n + j] = cR[j] > 0 ? hR[j] - Math.min(.6 * (hR[j] - cR[j]), .005 * B.K) : hR[j]; C.rs[s * n + j] = cR[j];")
# --- section: on the skin
rep("  /* ================= 2. a sheet of cloth while it is cut =================","""  /* ================= 1b. on the skin =================
     Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of
     interacting with the skin the way real fabric would". Every point of cloth asks which place of the skin is nearest to it. Where the body carries
     the cloth it lies on it; over a hollow it hangs slack, the deeper the more (never an even gap); every edge comes down onto the skin; and it moves
     with exactly the skin it lies on. HIT: 0 signed distance, 1-3 the place, 4-6 the way out of the skin, 7 triangle, 8-10 how much of each corner */
  const HIT = new Float64Array(11), GH = .024;
  function* ground(B, list, y0) {   /* the triangles of the skin in boxes of GH */
    const P = B.P, T = B.T, lo = [9, 9, 9], hi = [-9, -9, -9], L = []; for (let q = 0; q < list.length; q++) { const t = list[q] * 3; if (Math.max(P[T[t] * 3 + 1], P[T[t + 1] * 3 + 1], P[T[t + 2] * 3 + 1]) < y0) continue; L.push(t); for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) { const x = P[T[t + k] * 3 + c]; if (x < lo[c]) lo[c] = x; if (x > hi[c]) hi[c] = x; } } if (late()) yield;
    const d = [0, 1, 2].map(c => Math.max(1, Math.ceil((hi[c] - lo[c]) / GH + .01))), st = new Int32Array(d[0] * d[1] * d[2] + 1), r = new Int32Array(6), box = t => { for (let c = 0; c < 3; c++) { const a = P[T[t] * 3 + c], b = P[T[t + 1] * 3 + c], e = P[T[t + 2] * 3 + c]; r[c] = cl(Math.floor((Math.min(a, b, e) - lo[c]) / GH), 0, d[c] - 1); r[c + 3] = cl(Math.floor((Math.max(a, b, e) - lo[c]) / GH), 0, d[c] - 1); } };
    for (const t of L) { box(t); for (let x = r[0]; x <= r[3]; x++) for (let y = r[1]; y <= r[4]; y++) for (let z = r[2]; z <= r[5]; z++) st[(x * d[1] + y) * d[2] + z + 1]++; } if (late()) yield; for (let i = 1; i < st.length; i++) st[i] += st[i - 1]; const at = st.slice(), it = new Int32Array(st[st.length - 1]); for (const t of L) { box(t); for (let x = r[0]; x <= r[3]; x++) for (let y = r[1]; y <= r[4]; y++) for (let z = r[2]; z <= r[5]; z++) it[at[(x * d[1] + y) * d[2] + z]++] = t; } if (late()) yield;
    /* which way round the triangles run */
    let sg = 0; for (const t of L) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, nx = (P[b + 1] - P[a + 1]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c + 1] - P[a + 1]), nz = (P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]); sg += nz * (P[a + 2] - (lo[2] + hi[2]) / 2) + nx * P[a]; }
    return { B, lo, d, st, it, sg: sg < 0 ? -1 : 1, seen: new Int32Array(B.T.length).fill(-1), k: 0 };
  }
  function near(G, x, y, z, nx, ny, nz, far) {   /* nearest skin that faces the same way as (nx, ny, nz); false if there is none within reach */
    const { B, lo, d, st, it, sg, seen } = G, P = B.P, T = B.T, gx = Math.floor((x - lo[0]) / GH), gy = Math.floor((y - lo[1]) / GH), gz = Math.floor((z - lo[2]) / GH), me = ++G.k; let best = far * far, got = false;
    for (let R = 0; R <= 4; R++) { if (R > 0 && (R - 1) * GH > Math.sqrt(best)) break;
      for (let i = gx - R; i <= gx + R; i++) { if (i < 0 || i >= d[0]) continue; const ei = i === gx - R || i === gx + R; for (let j = gy - R; j <= gy + R; j++) { if (j < 0 || j >= d[1]) continue; const ej = ei || j === gy - R || j === gy + R; for (let k = gz - R; k <= gz + R; k += ej || R === 0 ? 1 : 2 * R) { if (k < 0 || k >= d[2]) continue; const c0 = (i * d[1] + j) * d[2] + k;
        for (let q = st[c0]; q < st[c0 + 1]; q++) { const t = it[q]; if (seen[t] === me) continue; seen[t] = me; const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[c] - ax, vy = P[c + 1] - ay, vz = P[c + 2] - az;
          let mx = (uy * vz - uz * vy) * sg, my = (uz * vx - ux * vz) * sg, mz = (ux * vy - uy * vx) * sg; const ml = Math.hypot(mx, my, mz); if (ml < 1e-12) continue; mx /= ml; my /= ml; mz /= ml; if (mx * nx + my * ny + mz * nz < .1) continue;
          const px = x - ax, py = y - ay, pz = z - az, d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz, uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, D = uu * vv - uv * uv; let v = (vv * d1 - uv * d2) / D, w = (uu * d2 - uv * d1) / D;
          if (v < 0 || w < 0 || v + w > 1) { const v1 = cl(d1 / uu, 0, 1), w2 = cl(d2 / vv, 0, 1), f = cl(((px - ux) * (vx - ux) + (py - uy) * (vy - uy) + (pz - uz) * (vz - uz)) / (uu + vv - 2 * uv), 0, 1); let m = 1e9; for (let e = 0; e < 3; e++) { const V = e === 0 ? v1 : e === 1 ? 0 : 1 - f, W = e === 0 ? 0 : e === 1 ? w2 : f, X = px - ux * V - vx * W, Y = py - uy * V - vy * W, Z = pz - uz * V - vz * W, q2 = X * X + Y * Y + Z * Z; if (q2 < m) { m = q2; v = V; w = W; } } }
          const X = px - ux * v - vx * w, Y = py - uy * v - vy * w, Z = pz - uz * v - vz * w, q2 = X * X + Y * Y + Z * Z; if (q2 < best) { best = q2; got = true; HIT[0] = X * mx + Y * my + Z * mz < 0 ? -1 : 1; HIT[1] = x - X; HIT[2] = y - Y; HIT[3] = z - Z; HIT[4] = mx; HIT[5] = my; HIT[6] = mz; HIT[7] = t; HIT[8] = 1 - v - w; HIT[9] = v; HIT[10] = w; } } } } } }
    if (got) HIT[0] *= Math.sqrt(best); return got;
  }
  function hitW(B, k, D, o) { for (let q = 0; q < 3; q++) { const v = B.T[HIT[7] + q] * 4, b = HIT[8 + q] * k / 255; for (let m = 0; m < 4; m++) { const w = B.W[v + m]; if (w) D[o + B.J[v + m]] += w * b; } } }
  const skinG = function* (M) { if (M.G) return M.G; const B = M.B, on = new Set(B.L[0]); for (const t of B.L[5]) on.add(t); return M.G = yield* ground(B, [...on], M.O[22] - .17 * M.K); };

  /* ================= 2. a sheet of cloth while it is cut =================""")
# --- settle after sheet type is known (needs ST): put before section 3
rep("  /* ================= 3. tops: one sheet over trunk and shoulders ================= */","""  /* let a sheet down onto the skin. edge(x, y, z): metres to the nearest edge that has to lie on the skin; loose(y): 1 where it hangs free.
     s.gap keeps how far each point ended up from the skin, s.rim how near such an edge it is (0 on it, 1 well inside) */
  const slack = (d, K) => d <= .0014 * K ? Math.max(0, d) * .5 : .0007 * K + .022 * K * (1 - Math.exp(-(d - .0014 * K) / (.045 * K)));
  function* settle(M, s, G, edge, loose) {
    const v = s.v, n = s.n, K = M.K, gap = s.gap = new Float32Array(n), rimAt = s.rim = new Float32Array(n).fill(1), T = new Float32Array(n * 3), { d, l } = around(s), e = .003; if (late()) yield;
    if (edge) for (let i = 0; i < n; i++) { const o = i * ST, x = v[o], y = v[o + 1], z = v[o + 2], f = edge(x, y, z, 9); rimAt[i] = f > .09 ? 1 : sst(.004 * K, .042 * K, f / Math.max(.5, Math.hypot(edge(x + e, y, z, 9) - f, edge(x, y + e, z, 9) - f) / e)); if ((i & 255) === 255 && late()) yield; }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) { const o = i * ST, L = loose ? loose(v[o + 1]) : 0; if (L > .98 || d[i + 1] === d[i]) { gap[i] = L > .98 ? .02 * K : 0; continue; } if (!near(G, v[o], v[o + 1], v[o + 2], v[o + 3], v[o + 4], v[o + 5], .085)) { gap[i] = .01 * K; continue; }
        const D = HIT[0], r = rimAt[i], t = mix(pass ? Math.min(D, slack(D, K) * 1.6) : slack(D, K) * r, D, L), q = Math.max(.0003 * K, pass ? Math.min(t, .0003 * K + .030 * K * r) : t), a = D > .0004 ? 1 / D : 0;
        const dx = a ? (v[o] - HIT[1]) * a : HIT[4], dy = a ? (v[o + 1] - HIT[2]) * a : HIT[5], dz = a ? (v[o + 2] - HIT[3]) * a : HIT[6]; v[o] = HIT[1] + dx * q; v[o + 1] = HIT[2] + dy * q; v[o + 2] = HIT[3] + dz * q; gap[i] = q;
        if (pass) { for (let b = 0; b < NB; b++) v[o + WT + b] *= L; hitW(M.B, 1 - L, v, o + WT); } if ((i & 31) === 31 && late()) yield; }
      if (pass) break;
      for (let r = 0; r < 3; r++) { for (let i = 0; i < n; i++) { const m = d[i + 1] - d[i], o = i * ST; if (!m) continue; let x = 0, y = 0, z = 0; for (let q = d[i]; q < d[i + 1]; q++) { const b = l[q] * ST; x += v[b]; y += v[b + 1]; z += v[b + 2]; } const k = .5 * sst(.002 * K, .007 * K, gap[i]) + .12, ax = x / m - v[o], ay = y / m - v[o + 1], az = z / m - v[o + 2], open = m < 9 ? 0 : k; T[i * 3] = ax * open; T[i * 3 + 1] = ay * open; T[i * 3 + 2] = az * open; } for (let i = 0; i < n; i++) { const o = i * ST; v[o] += T[i * 3]; v[o + 1] += T[i * 3 + 1]; v[o + 2] += T[i * 3 + 2]; } if (late()) yield; }
      normals(s); if (late()) yield;
    }
    normals(s);
  }
  /* the shade where cloth meets skin: a soft dark strip on the skin beside an edge. L: a line with places, ways out and (d) ways off the edge; list: [how far off the edge, how dark] */
  const SHADE = [[-.0050, .75], [.0010, .80], [.0045, .42], [.0100, .15], [.0170, 0]];
  function* strip(M, s, L, G, mat, list, high) {
    const n = L.n, m = list.length, base = s.n, K = M.K, was = new Uint8Array(n * m); for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { const p = point(s), o = p * ST, v = s.v, f = list[j][0] * K, x = L.p[i * 3] + L.d[i * 3] * f, y = L.p[i * 3 + 1] + L.d[i * 3 + 1] * f, z = L.p[i * 3 + 2] + L.d[i * 3 + 2] * f, nx = L.m[i * 3], ny = L.m[i * 3 + 1], nz = L.m[i * 3 + 2]; v[o + 8] = v[o + 9] = 9; v[o + 12] = mat;
        if (G) { if (!near(G, x, y, z, nx, ny, nz, .020)) continue; for (let c = 0; c < 3; c++) { v[o + c] = HIT[1 + c] + HIT[4 + c] * .0007 * K; v[o + 3 + c] = HIT[4 + c]; } hitW(M.B, 1, v, o + WT); v[o + 11] = list[j][1] * (1 - sst(.004 * K, .016 * K, HIT[0])); } else { v[o] = x + nx * high; v[o + 1] = y + ny * high; v[o + 2] = z + nz * high; v[o + 3] = nx; v[o + 4] = ny; v[o + 5] = nz; for (let b = 0; b < NB; b++) v[o + WT + b] = L.w[i * NB + b]; v[o + 11] = list[j][1]; }
        was[i * m + j] = 1; } if (late()) yield; }
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < m; j++) { const a = i * m + j, b = a + m; if (was[a] && was[b] && was[a + 1] && was[b + 1]) s.t.push(base + a, base + a + 1, base + b, base + b, base + a + 1, base + b + 1); }
  }
  /* the ways off to one side of a line (for strips beside a strap or a cord): both sides at once */
  function sides(L) { const n = L.n, P = L.p; L.d = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, o = i * 3, tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], x = ty * L.m[o + 2] - tz * L.m[o + 1], y = tz * L.m[o] - tx * L.m[o + 2], z = tx * L.m[o + 1] - ty * L.m[o], l = Math.hypot(x, y, z) || 1; L.d[o] = x / l; L.d[o + 1] = y / l; L.d[o + 2] = z / l; } return L; }
  const beside = (hw, w, k) => [[-hw - w, 0], [-hw - w * .4, .4 * k], [-hw, k], [hw, k], [hw + w * .4, .4 * k], [hw + w, 0]];

  /* ================= 3. tops: one sheet over trunk and shoulders ================= */""")
rep("yield* soften(s, 9, 2); normals(s); if (late()) yield;\n    /* off the skin by the ease","yield* soften(s, 9, 0); normals(s); if (late()) yield;\n    yield* settle(M, s, yield* skinG(M), q.skin || zone, q.kid ? y => 1 - sst(M.O[22] - .10 * K, M.O[22] + .02 * K, y) : null); if (late()) yield; yield* soften(s, 0, 1);\n    /* off the skin by the ease")
rep("let k = q.ease; if (q.fold) k += q.fold(V[o], y, V[o + 2], V[o + 6], V[o + 7]);","const lo = sst(.0010 * K, .0070 * K, s.gap[i]), rm = s.rim[i]; let k = q.ease; if (q.fold) k = Math.max(0, k + q.fold(V[o], y, V[o + 2], V[o + 6], V[o + 7]) * (.16 + 1.05 * lo)) * rm;")
rep("k = k * up + .0015 * (1 - up)","k = k * up + .0002 * (1 - up)"); rep("(q.blouse || 0) * K * up","(q.blouse || 0) * K * rm * up")
rep("+ .0012 * c + g * (noise","+ .0004 * c + g * (noise")
rep("e * (.0004 + .0032 * Math.pow(noise(","e * (q.free ? .0004 : .0001) + e * (q.free ? .0032 : .0009) * Math.pow(noise("); rep("v[o + 2] * 21), 2)) * (q.curl == null","v[o + 2] * 21), 2) * (q.curl == null")
rep("blouse: .0045, ease: .0012 * K, seed: sd };","blouse: .0040, ease: .0003 * K, seed: sd };"); rep("ease: .0050 * K, seed: sd + 5","ease: .0034 * K, seed: sd + 5")
rep("Object.assign(B0, { y0: M.O[25] - .045 * K,","Object.assign(B0, { skin: c.min(neck, hole2), y0: M.O[25] - .045 * K,")
# --- sash closer
rep("th: r(.0032), crease: r(.0050), wave: r(.010)","th: r(.0032), crease: r(.0034), wave: r(.010)")
rep("h(1) * 6, r(.0046)]","h(1) * 6, r(.0018)]"); rep("h(2) * 6, r(.0058)]","h(2) * 6, r(.0026)]"); rep("h(3) * 6, r(.0080)]","h(3) * 6, r(.0050)]"); rep("h(4) * 6, r(.0104)]","h(4) * 6, r(.0074)]")
rep("ribbon(s, line(0, r(.0150))","ribbon(s, line(0, r(.0118))"); rep("ribbon(s, line(0, r(.0148))","ribbon(s, line(0, r(.0116))"); rep("knot(M, s, g0, yk, r(.0125),","knot(M, s, g0, yk, r(.0095),"); rep("yk - r(.001), r(.0150)","yk - r(.001), r(.0120)"); rep("yk - r(.001), r(.0145)","yk - r(.001), r(.0115)")
rep("R = chR(M.C, y, g) + off; chW(M.C, y, g, W, 0);","R = chR(M.C, y, g) + off - r(.0030); chW(M.C, y, g, W, 0);")
rep("line(d, r(.0052), e)","line(d, r(.0040), e)"); rep("M.yW, r(.0060), [[.7","M.yW, r(.0048), [[.7")
# cuffs, ankles
rep("i * 2 + q, r(.0012)]);","i * 2 + q, r(-.0004)]);"); rep("0, 0, r(.0014)]], fine: .6 }));","0, 0, r(0)]], fine: .6 }));"); rep("r(.0010 + .0007 * (i % 2))","r(-.0002 + .0007 * (i % 2))"); rep("r(.0044 + (e > 0 ? .0012 : 0))","r(.0032 + (e > 0 ? .0012 : 0))")
# band straps on the skin, on the band where it is sewn down
rep("Math.PI + .02, 34, th * 1.15); if (L) {","Math.PI + .02, 34, .0007 * K); if (L) { { const h = new Float32Array(L.n); for (let i = 0; i < L.n; i++) h[i] = sst(-.006 * K, .004 * K, zone0(L.p[i * 3], L.p[i * 3 + 1], L.p[i * 3 + 2])); for (let i = 0; i < L.n; i++) for (let q = 0; q < 3; q++) L.p[i * 3 + q] += L.m[i * 3 + q] * th * 1.05 * h[i]; } shades.push([L, beside(.0086, .010, .62)]);")
rep("let zone, rows = null, strapped = 0;","let zone, zone0 = null, rows = null, strapped = 0; const shades = [];")
rep("zone = l; B0.fold = pull(1, .1, .0034 * K, sd, M);","zone = zone0 = l; B0.fold = pull(1, .1, .0034 * K, sd, M);")
# shade strips of the tops
rep("    if (trims.n) add(trims);\n","""    if (trims.n) add(trims);
    { const sh = add.shade, G = yield* skinG(M); for (const p of whole) for (const L of runs(p, (x, y) => y > M.yW + .050 * K || w.cut === 'kid' && y > M.O[25] + .05 * K ? 1 : -1, .012 * K)) yield* strip(M, sh, L, G, mat.shade, SHADE); for (const [L, f] of shades) yield* strip(M, sh, sides(L), G, mat.shade, f); if (late()) yield; }
""")
rep("const p = yield* piece(M, base, q); add(p); for (const f of q.tape)","const p = yield* piece(M, base, q); add(p); whole.push(p); for (const f of q.tape)"); rep("trims = sheet(1500); trims.fine = .5;","trims = sheet(1500), whole = []; trims.fine = .5;")
# waist shade, cuffs, ankles
rep("  function* waist(M, w, mat, add) {\n    const K = M.K, sd = w.seed,","""  /* shade round a trunk or limb above and below something wound on it */
  function* rings(M, C, s, mat, list, cols) { for (const [y, up, k, high] of list) { const L = onChart(C, cols, (t, q) => { q[0] = y; q[1] = t * C.n; }, 0); L.d = new Float32Array(cols * 3); for (let i = 0; i < cols; i++) L.d[i * 3 + 1] = up; yield* strip(M, s, L, null, mat, [[-.004, .8 * k], [.0015, .8 * k], [.005, .42 * k], [.010, .15 * k], [.017, 0]], (high || .0009) * M.K); } }
  function* waist(M, w, mat, add) {
    const K = M.K, sd = w.seed,""")
rep("mat.cord); else knot(M, s, g0 - .10, yk - r(.001), r(.0115), [[.85, r(.0150), r(.0075), r(.0055), 0, 0], [-.75, r(.0140), r(.0072), r(.0085), r(.001), 0]], T); s.fine = .55; add(s);","mat.cord); else knot(M, s, g0 - .10, yk - r(.001), r(.0115), [[.85, r(.0150), r(.0075), r(.0055), 0, 0], [-.75, r(.0140), r(.0072), r(.0085), r(.001), 0]], T); s.fine = .55; add(s);\n    const bare = w.short || w.cut === 'band' || w.cut === 'bare' || w.cut === 'strip'; yield* rings(M, M.C, add.shade, mat.shade, [[y + r(.044), 1, .9, bare ? .0009 : .0060], [y - r(.046), -1, .6]], 73);")
rep("turns: tn, fine: .6 }));\n      if (w.clay","turns: tn, fine: .6 })); yield* rings(M, C, add.shade, mat.shade, [[y + r(.0115), -1, .8], [y + r(.022 + (n - 1) * .0098), 1, .8]], 29);\n      if (w.clay")
rep("seed: w.seed + q * 5, turns: tn }));","seed: w.seed + q * 5, turns: tn })); yield* rings(M, C, add.shade, mat.shade, [[y + r(.099), 1, .8]], 29);")
rep("const top = []; yield* tops(M, w, mat, s => { top.push(s); return add(s); });","const top = [], put = s => { top.push(s); return add(s); }; add.shade = put.shade = sheet(1800); add.shade.fine = .5; yield* tops(M, w, mat, put);")
rep("if (late()) yield; yield* feet(M, w, mat, add);\n  }","if (late()) yield; yield* feet(M, w, mat, add); add(add.shade);\n  }")
rep("if (L) ribbon(s, L, { hw, th, mat: m, wave: .25 }); };","if (L) { ribbon(s, L, { hw, th, mat: m, wave: .25 }); shy.push([L, hw / K]); } };"); rep("h = sole + r(.010); s.t0 = s.t.length;","h = sole + r(.010), shy = []; s.t0 = s.t.length;")
rep("mat.strap); add(s); if (late()) yield;\n      /* the ankle */","mat.strap); add(s); if (late()) yield; for (const [L, hw] of shy) yield* strip(M, add.shade, sides(L), null, mat.shade, beside(hw, .006, .5), .0004 * K);\n      /* the ankle */")
# beads: on the skin, with shade
rep("}, r(.0016)); if (late()) yield;\n    ribbon(s, L, { round: true, hw: r(.0011), mat: mat.string }); let run = 0;","""}, r(.0016)); if (late()) yield;
    { const G = yield* skinG(M), P = L.p, h = r(.0016); for (let i = 0; i < L.n; i++) { const o = i * 3; if (!near(G, P[o], P[o + 1], P[o + 2], L.m[o], L.m[o + 1], L.m[o + 2], .05)) continue; const D = HIT[0]; if (D > h && L.skin[i]) { for (let c = 0; c < 3; c++) { P[o + c] = HIT[1 + c] + HIT[4 + c] * h; L.m[o + c] = HIT[4 + c]; } } } for (let e = 0; e < 2; e++) for (let c = 0; c < 3; c++) { let was = L.m[c]; for (let i = 1; i + 1 < L.n; i++) { const o = i * 3 + c, x = L.m[o]; L.m[o] = x * .5 + (was + L.m[o + 3]) * .25; was = x; } } if (late()) yield; yield* strip(M, add.shade, sides(L), null, mat.shade, beside(.0012, .0075, .60), -.0009 * K); }
    ribbon(s, L, { round: true, hw: r(.0011), mat: mat.string }); let run = 0;""")
rep("const L = path(n), q = [0, 0], B = M.B, z = (i, j)","const L = path(n), q = [0, 0], B = M.B; L.skin = new Uint8Array(n); const z = (i, j)")
rep("src = F.s[c]; for (let m = 0; m < 3; m++)","src = F.s[c]; L.skin[k] = src < 0 ? 1 : 0; for (let m = 0; m < 3; m++)")
# material and shader
rep("mat.string = put('leather', 'sand', 0, .3); return mat;","mat.string = put('leather', 'sand', 0, .3); mat.shade = all.length; all.push(Object.assign({}, all[0], { kind: 9, colA: [.01, .004, .002], colB: [.01, .004, .002] })); return mat;")
rep("float oc=clamp(vK.w,0.,1.),kind=vK.x,","float oc=clamp(vK.w,0.,1.),kind=vK.x;if(kind>8.5){gl_FragColor=vec4(post(vec3(.050,.020,.011),vD),oc*.62*uAlpha);return;}float ")
rep("float e=vE.z,se=vE.w;","float e=vE.z,se=vE.w;")
# pale linen: brown band on a pale skin
rep("float li=smoothstep(.035,.10,c.b/max(c.r,.02)-sk.b/max(sk.r,.02));","float kb=c.b/max(c.r,.02)-sk.b/max(sk.r,.02),li=max(smoothstep(.035,.10,kb),smoothstep(.62,.72,sk.b/max(sk.r,.02))*smoothstep(.16,.26,-kb));")
rep("up = .0022 * c.K;","up = .0008 * c.K;")
rep("api._ = { wearOf,","api._ = { near, skinG, HIT, settle, runs, wearOf,")
open(p,'w').write(s)
