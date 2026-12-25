import re
p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'
s=open(p).read()
# --- trim learns bands and clips, and gets the seam value
a=s.index("  /* the cutter's line on the cloth itself: metres along the surface"); b=s.index("  /* how far every point is from the nearest cut edge")
s=s[:a]+r'''  /* the cutter's line on the cloth itself: metres along the surface, and no hand cuts straight. band: only a strip along that line; clip: and only where this is positive */
  function* trim(s, q, uneven, seed, K) {
    const e = .003, v = s.v, line = q.line, B = q.band, clip = q.clip; for (let i = 0; i < s.n; i++) { const o = i * ST, x = v[o], y = v[o + 1], z = v[o + 2], w = v[o + 8]; let f = line(x, y, z, w); if (Math.abs(f) < .06) { let gx = line(x + e, y, z, w) - f, gy = line(x, y + e, z, w) - f, gz = line(x, y, z + e, w) - f; const d = gx * v[o + 3] + gy * v[o + 4] + gz * v[o + 5]; gx -= d * v[o + 3]; gy -= d * v[o + 4]; gz -= d * v[o + 5]; f /= Math.max(.35, Math.hypot(gx, gy, gz) / e);
      if (uneven) f += uneven * K * ((noise(x * 11 + seed, y * 11, z * 11) - .5) * .010 + (noise(x * 34 + seed, y * 34, z * 34) - .5) * .007 + (noise(x * 90, y * 90, z * 90 + seed) - .5) * .0035); }
      if (B) f = Math.min(f + B[0], B[1] - f); if (clip) f = Math.min(f, clip(x, y, z, w)); v[o + 10] = f; if ((i & 63) === 63 && late()) yield; }
  }
'''+s[b:]
s=s.replace("yield* trim(s, q.line, q.uneven == null ? 1 : q.uneven, sd, K);","yield* trim(s, q, q.uneven == null ? 1 : q.uneven, q.cut || sd, K);")
# side panels: along mirrored at the seam
s=s.replace("V[o + 6] = x0 + sg * L[c]; V[o + 7] = mix(m0, m1, L[c] / l);","V[o + 6] = x0 + sg * Math.min(L[c], l - L[c]); V[o + 7] = mix(m0, m1, L[c] / l);")
i=s.index("  api._ = { measure"); 
body=r'''
  /* ================= 5. the cutter's lines on this body, seen from the front (metres, inside > 0) ================= */
  function cutter(M) {
    const K = M.K, Xa = .87 * M.hw, xm = .90 * Xa, xo = 1.25 * M.hw, yb = M.yA - .030 * K, H = M.yE - yb, yS = M.yS + .004 * K, xn = M.xn;
    /* an armhole: w wide at the shoulder, scooped in at chest height, round under the arm */
    const hole = w => (x, y) => { const t = cl((y - yb) / H, 0, 1.2); return (t > .35 ? xm + (w - xm) * sst(.35, 1, t) : xm + (xo - xm) * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((.35 - t) / .35, 2))))) - Math.abs(x); };
    /* a neckline: how low in front and behind, 1 a V, more a round */
    const scoop = (yf, pf, yk, pk) => (x, y, z) => { const f = z < M.zc, a = Math.abs(x) / xn, l = f ? yf : yk; return l + (yS - l) * Math.pow(a, f ? pf : pk) - y; };
    /* over one shoulder (sg: +1 the right, -1 the left), under the other arm */
    const slant = (sg, low, sag) => { const x0 = -sg * Xa, dx = sg * xn - x0, y0 = low, dy = yS - y0, l = Math.hypot(dx, dy); return (x, y) => { const t = cl(((x - x0) * dx + (y - y0) * dy) / l / l, 0, 1); return ((x - x0) * dy - (y - y0) * dx) / l * sg - (sag || 0) * Math.sin(Math.PI * t); }; };
    /* a straight line through two places; the side toward (px, py) is inside */
    const edge = (x0, y0, x1, y1, px, py) => { const l = Math.hypot(x1 - x0, y1 - y0), a = (y1 - y0) / l, b = -(x1 - x0) / l, c = a * x0 + b * y0, g = a * px + b * py > c ? 1 : -1; return (x, y) => (a * x + b * y - c) * g; };
    return { K, Xa, xm, xn, yS, yE: M.yE, xe: .86 * M.shX, xk: .97 * M.shX, yb, hole, scoop, slant, edge, min: (...f) => (x, y, z, w) => { let r = 9; for (const g of f) { const v = g(x, y, z, w); if (v < r) r = v; } return r; }, max: (...f) => (x, y, z, w) => { let r = -9; for (const g of f) { const v = g(x, y, z, w); if (v > r) r = v; } return r; } };
  }
  /* folds: along a pull (a, b), or straight down */
  const pull = (a, b, amp, sd, M) => (x, y, z) => { const h = z < M.zc ? 0 : 40, u = x * b - y * a, t = x * a + y * b; return amp * (Math.pow(1 - Math.abs(noise(u * 24 + sd, t * 2.6, h + sd) * 2 - 1), 1.6) - .3); };
  const hang = (amp, sd) => (x, y, z, mx, my) => amp * (noise(mx * 27 + sd, my * 2.4, sd) - .35);

  /* ================= 6. what each person wears ================= */
  /* where the brief (docs/CLOTHING.md, "Who wears what") and the older looks differ for something that lies on the body, the brief leads */
  const BRIEF = {
    'Willa Reed': { cut: 'cross', short: 1, sg: 1, c0: 'hide', half: 'pale' }, 'Toma Fen': { cut: 'strip', sg: 1, c0: 'pale', patch: [-1] }, 'Nessa Clay': { cut: 'band', straps: 1, slash: 1 }, 'Ivo Reed': { cut: 'one', sg: -1, c0: 'pale', c1: 'tan' }, 'Amara Vale': { cut: 'wrap', short: 1, so: 1, c0: 'tan' },
    'Soren Moss': { cut: 'wrap', so: -1 }, 'Lina Fen': { cut: 'shift', deep: 1 }, 'Dara Wren': { cut: 'band', straps: 1, strip: 'dark', sg: 1 }, 'Mira Vale': { cut: 'wrap', so: 1 }, 'Tobin Moss': { cut: 'strip', sg: 1, c0: 'pale', patch: [-1, 1] }, 'Sela Reed': { cut: 'shift', sleeves: 1 }, 'Kellan Fen': { cut: 'wrap', so: 1 }, 'Asha Wren': { cut: 'shift' }, 'Bram Vale': { cut: 'wrap', so: -1, c0: 'pale', c1: 'tan' }, 'Aulinai': { cut: 'shift' }, 'Oren Clay': { cut: 'bare' },
  };
  function* tops(M, w, mat, add) {
    const K = M.K, c = cutter(M), sd = w.seed, th = .0026 * K, short = w.short || w.cut === 'band', yw = M.yW - .035 * K, low = Math.max(M.yW + .080 * K, Math.min(M.yB - .115 * K, M.yW + .150 * K)), hole = c.hole(c.xe), tuck = (x, y) => y - (short ? low : yw - 1), front = (x, y, z, s) => s + .004, A = mat(w.c0, w.c1, 'top'), E = mat.edge(w.c1), B0 = { y0: short ? low - .025 * K : yw, sash: !short, blouse: .0045, ease: .0012 * K, seed: sd };
    const main = [], put = (q, on) => main.push(Object.assign({ thick: th, seed: sd, mat: A }, q)), bind = (line, clip, lift) => put({ line, band: [.0022 * K, .0105 * K], clip, mat: E, thick: .0015 * K, lift: th + (lift || 0) - .0004 * K, cut: sd, curl: .2 });
    let zone, rows = null;
    if (w.cut === 'one' || w.cut === 'cross') {
      const sg = w.sg, sl = c.slant(sg, M.yA - .002 * K, .010 * K), l = c.min(sl, hole, tuck); zone = l; B0.fold = pull(sg * .62, .78, .0052 * K, sd, M); put({ line: l }); bind(sl, c.min(hole, tuck));
      if (w.cut === 'cross') { const d = c.edge(sg * c.xe, c.yE + .012 * K, -sg * c.Xa * 1.05, low + .012 * K, -sg * c.Xa, M.yA); put({ line: c.min(l, d, front), mat: mat(w.half, w.c1, 'half'), lift: th }); bind(d, c.min(sl, hole, tuck, front), th); }
    } else if (w.cut === 'band') {
      const top = (x, y, z) => (z < M.zc ? M.yA + .024 * K + .006 * K * Math.cos(x / c.Xa * 3) : M.yA + .006 * K) - y, l = c.min(top, hole, tuck), xs = (c.xn + c.xe) / 2, st = (x, y) => .0088 * K - Math.abs(Math.abs(x) - mix(.70 * c.Xa, xs, sst(M.yA, c.yE, y))), up = (x, y) => y - M.yA + .010 * K;
      zone = l; B0.fold = pull(1, .1, .0034 * K, sd, M); const seam = w.slash ? c.edge(c.Xa * .75, M.yA + .03 * K, -c.Xa * .9, low + .02 * K, 1, 0) : null; put({ line: l, seam: seam && ((x, y, z) => z < M.zc ? seam(x, y) : 9) }); bind(top, c.min(hole, tuck));
      if (w.straps) { zone = c.max(l, c.min(st, up)); put({ line: c.min(st, up), lift: th * .6, mat: E, thick: .0022 * K, uneven: .3 }); }
      if (w.strip) { const sg = w.sg, a = c.edge(sg * c.xn, c.yS, -sg * c.Xa * .50, M.yW, sg * c.xe, M.yA), b = c.edge(sg * c.xe, c.yE, sg * c.Xa * .12, M.yW, 0, M.yA), r = c.min(a, b, hole); rows = { zone: r, q: Object.assign({}, B0, { y0: yw, sash: true, ease: .0050 * K, seed: sd + 5, fold: pull(-sg * .5, .86, .0036 * K, sd, M) }), put: [{ line: r, mat: mat(w.strip, w.c1, 'strip') }] }; }
    } else if (w.cut === 'wrap') {
      const so = w.so || 1, yv = M.yA + .026 * K, neck = c.scoop(yv, 1.12, c.yS - .034 * K, 2.4), l = c.min(neck, hole, tuck), ys = short ? low : M.yW + .03 * K; zone = l; const over = (x, y) => { const e = y > yv ? so * c.xn * Math.pow((y - yv) / (c.yS - yv), .9) : -so * c.Xa * .98 * Math.pow(cl((yv - y) / (yv - ys), 0, 1.4), .82); return (x - e) * so; };
      B0.fold = pull(so * .55, .83, .0050 * K, sd, M); put({ line: l, mat: w.half ? mat(w.half, w.c1, 'half') : A }); bind(neck, c.min(hole, tuck)); put({ line: c.min(over, hole, tuck, front), lift: th }); bind(over, c.min(hole, tuck, front), th);
    } else if (w.cut === 'shift') {
      const neck = c.scoop(M.yA + (w.deep ? .034 : .070) * K, w.deep ? 1.25 : 2.1, c.yS - .030 * K, 2.6), l = c.min(neck, hole, tuck); zone = l; B0.fold = hang(.0062 * K, sd); put({ line: l }); bind(neck, c.min(hole, tuck));
    } else if (w.cut === 'strip') {
      const sg = w.sg, a = c.edge(sg * c.xn, c.yS, -sg * c.Xa * .98, M.yW + .035 * K, sg * c.xe, M.yA), b = c.edge(sg * c.xe, c.yE, sg * c.Xa * .30, M.yW + .035 * K, 0, M.yA), k = c.edge(sg * c.xe, c.yE, sg * c.Xa * 1.02, M.yW + .10 * K, 0, M.yA), l = (x, y, z) => Math.min(a(x, y), z < M.zc ? b(x, y) : k(x, y), hole(x, y)); zone = l; B0.fold = pull(-sg * .60, .80, .0062 * K, sd, M); put({ line: l, uneven: 1.3 }); bind(a, c.min(hole, (x, y, z) => z < M.zc ? b(x, y) : k(x, y)));
    } else if (w.cut === 'kid') {
      const neck = c.scoop(c.yS - .078 * K, 2.2, c.yS - .026 * K, 2.6), hole2 = c.hole(c.xk), hem = (x, y) => y - (M.O[25] - .020 * K), l = c.min(neck, hole2, hem); zone = l; Object.assign(B0, { y0: M.O[25] - .045 * K, sash: true, kid: true, blouse: .004, wide: 1.12, fold: hang(.0075 * K, sd) }); put({ line: l }); bind(neck, hole2);
    } else return;
    const base = yield* coat(M, Object.assign(B0, { zone })); for (const q of main) add(yield* piece(M, base, q));
    if (rows) { const b = yield* coat(M, Object.assign(rows.q, { zone: rows.zone })); for (const q of rows.put) add(yield* piece(M, b, Object.assign({ thick: th, seed: sd + 5 }, q))); }
  }
  /* the wide sash, wound three or four times, its belt and their knots */
  function* waist(M, w, mat, add) {
    const K = M.K, sd = w.seed, h = i => hash(i, sd | 0, 7), y = M.yW, S0 = mat.sash, T = mat.belt, r = q => q * K;
    add(yield* wind(M, M.C, { cols: 72, th: r(.0032), crease: r(.0050), wave: r(.010), seed: sd, mat: S0, turns: [[y - r(.024), r(.021), r(.003), h(1) * 6, r(.0046)], [y + r(.022), r(.021), r(.005), h(2) * 6, r(.0058)], [y + r(.004), r(.021), r(.009), h(3) * 6, r(.0080)], [y - r(.008), r(.018), r(.013), h(4) * 6, r(.0104)]] }));
    const s = sheet(1600), yk = M.O[1] + r(.050), g0 = -2.53; if (late()) yield;
    const line = (dy, off) => onChart(M.C, 73, (t, q) => { const a = g0 + t * TAU; q[0] = yk + dy + r(.007) * (1 - Math.cos(a - g0)); q[1] = a / TAU * NA; }, off);
    if (w.cord) ribbon(s, line(0, r(.0150)), { round: true, hw: r(.0052), mat: mat.cord, closed: true, sit: .8 }); else ribbon(s, line(0, r(.0148)), { hw: r(.0086), th: r(.0034), mat: T, closed: true, wave: .35 });
    if (w.cross) for (const [d, e] of [[.026, 1], [.020, -1]]) ribbon(s, onChart(M.C, 73, (t, q) => { const a = g0 + t * TAU; q[0] = y + e * r(d) * Math.sin(a - g0 + .4 * e); q[1] = a / TAU * NA; }, r(.0152)), { round: true, hw: r(.0024), mat: mat.lace, closed: true });
    if (late()) yield; knot(M, s, g0, yk, r(.0118), r(.0145), r(.030), r(.0125), S0, .25); knot(M, s, g0 - .035, yk - r(.001), r(.0185), r(.0085), r(.0165), r(.0075), w.cord ? mat.cord : T, -.2); s.fine = .55; add(s);
  }
  /* a knot: a strip that goes round the ones it holds, a little askew */
  function knot(M, s, a, y, off, dep, hgt, hw, mt, skew) {
    const L = path(17), g = a / TAU * NA, r = chR(M.C, y, g), sn = Math.sin(a), cs = Math.cos(a); for (let i = 0; i < 17; i++) { const t = i / 16 * TAU, e = Math.cos(t), u = Math.sin(t), R = r + off + e * dep, sd = u * skew * hgt; L.p[i * 3] = sn * R + cs * sd; L.p[i * 3 + 1] = y + u * hgt; L.p[i * 3 + 2] = M.zc + cs * R - sn * sd; const l = Math.hypot(e * hgt, u * dep); L.m[i * 3] = sn * e * hgt / l; L.m[i * 3 + 1] = u * dep / l; L.m[i * 3 + 2] = cs * e * hgt / l; chW(M.C, y, g, L.w, i * NB); }
    ribbon(s, L, { hw, th: .0032 * M.K, mat: mt, closed: true, wave: .3 });
  }
  /* plaited cuffs, three or four rows of them */
  function* cuffs(M, w, mat, add) {
    const K = M.K, r = q => q * K; for (let q = 0; q < 2; q++) { const O = M.O, y = O[(q ? 21 : 19) * 3 + 1], C = yield* limb(M, q, y + r(.002), y + r(.078), r(.0095)); if (late()) yield; const n = w.rows || 3, tn = [];
      for (let i = 0; i < n; i++) tn.push([y + r(.017 + i * .0098), r(.0053), r(.0012), i * 2 + q, r(.0012)]); add(yield* wind(M, C, { cols: 28, th: r(.0034), mat: mat.cuff, seed: w.seed + q * 9 + 3, turns: tn, fine: .6 }));
      if (w.clay && q === 0) add(yield* wind(M, C, { cols: 28, th: r(.0040), crease: r(.0012), mat: mat.clay, seed: w.seed + 31, turns: [[y + r(.060), r(.014), 0, 0, r(.0014)]], fine: .6 }));
      if (w.door && q === 0) { const s = sheet(400); for (const d of [.049, .057]) ribbon(s, onChart(C, 29, (t, k) => { k[0] = y + r(d) + r(.0015) * Math.sin(t * TAU); k[1] = t * NL; }, 0), { round: true, hw: r(.0030), mat: mat.door, closed: true }); const L = onChart(C, 2, (t, k) => { k[0] = y + r(.053 - .004 * t); k[1] = NL * .22; }, r(.004)); bead(s, L.p[0], L.p[1], L.p[2], [0, 1, 0], [L.m[0], L.m[1], L.m[2]], r(.0085), r(.0075), .8, mat.door, L.w, 0); s.fine = .5; add(s); } } }
  /* dark hide wound round the ankle, laced across, and a sandal: one thick piece drawn up round the edge of the foot, with straps */
  function* feet(M, w, mat, add) {
    const K = M.K, B = M.B, P = B.P, O = M.O, r = q => q * K;
    for (let q = 0; q < 2; q++) {
      const F = 22 + q * 2, all = B.L[3 + q], T = B.T, pick = []; let sole = 9; for (let i = 0; i < all.length; i++) { const t = all[i] * 3, y = Math.min(P[T[t] * 3 + 1], P[T[t + 1] * 3 + 1], P[T[t + 2] * 3 + 1]); if (y < O[F * 3 + 1] + r(.075)) pick.push(all[i]); if (y < sole) sole = y; } const list = Int32Array.from(pick); if (late()) yield;
      let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (const t of list) for (let k = 0; k < 3; k++) { const i = T[t * 3 + k] * 3; if (P[i + 1] > sole + r(.032)) continue; x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); } if (!(x1 > x0)) continue;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, len = z1 - z0, s = sheet(1600); s.fine = .6; add.foot = { x0, x1, z0, z1, sole };
      /* the sole */
      cut(B, list, 0, list.length, [cx, sole + r(.0125), cz], X1, Z1, NF0, SF, CF); if (!span(NF0, SF, CF)) continue; const base = s.n, up = [[-.0010, .0128, .55], [.0016, .0138, .95], [.0042, .0112, 1], [.0052, .0050, .9], [.0040, -.0010, .7], [-.0040, -.0042, .5]], nr = up.length;
      for (let i = 0; i <= NF0; i++) { const j = i % NF0, pz = CF[j] * hR[j], wv = noise(j * .55 + w.seed, q * 9, 1) - .5, toe = sst(z0 - cz + r(.05), z0 - cz + r(.012), pz); for (let k = 0; k < nr; k++) { const p = point(s), o = p * ST, v = s.v, R = hR[j] + r(up[k][0]) + (k < 4 ? r(.0016) * wv : 0), h = r(up[k][1] * (k < 3 ? 1 + .30 * wv - .42 * toe : 1)); v[o] = cx + SF[j] * R; v[o + 1] = sole + h; v[o + 2] = cz + CF[j] * R; v[o + 6] = i / NF0 * len * 2.6; v[o + 7] = k * .004; v[o + 8] = k < 4 ? (k - 2.2) * .0040 : 9; v[o + 9] = k < 2 ? k * .002 : 9; v[o + 11] = up[k][2]; v[o + 12] = mat.sole; spanW(B, j, v, o + WT); } }
      const mid = point(s); { const v = s.v, o = mid * ST; v[o] = cx; v[o + 1] = sole - r(.0042); v[o + 2] = cz; v[o + 8] = v[o + 9] = 9; v[o + 11] = .5; v[o + 12] = mat.sole; v[o + WT + F] = 1; } for (let i = 0; i < NF0; i++) { for (let k = 0; k + 1 < nr; k++) { const a = base + i * nr + k, b = a + nr; s.t.push(a, a + 1, b, b, a + 1, b + 1); } s.t.push(base + i * nr + nr - 1, mid, base + (i + 1) * nr + nr - 1); } for (let k = 0; k < nr; k++) s.weld.push([base + k, base + NF0 * nr + k]);
      normals(s, base, 0); if (late()) yield;
      /* the straps: over the toes, and two that cross on the instep and go on to the ankle */
      const sd = q ? 1 : -1, ya = O[F * 3 + 1] + r(.012), za = O[F * 3 + 2], ball = z0 + len * .27, strap = (a, b, top, hw, th, off, m) => { const U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...U); for (let k = 0; k < 3; k++) U[k] /= l; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], V = [top[0] - c[0], top[1] - c[1], top[2] - c[2]], d = V[0] * U[0] + V[1] * U[1] + V[2] * U[2]; for (let k = 0; k < 3; k++) V[k] -= d * U[k]; const e = Math.hypot(...V) || 1; for (let k = 0; k < 3; k++) V[k] /= e; const L = arc(M, list, c, U, V, -HALF * 1.04, HALF * 1.04, 17, off); if (L) ribbon(s, L, { hw, th, mat: m, wave: .25 }); };
      const out = sd > 0 ? x1 : x0, inn = sd > 0 ? x0 : x1, h = sole + r(.010); s.t0 = s.t.length;
      strap([inn, h, ball - r(.004)], [out, h, ball + r(.016)], [cx, sole + r(.06), ball + r(.006)], r(.0085), r(.0026), r(.0006), mat.strap); if (late()) yield;
      strap([inn, h, ball + r(.030)], [mix(cx, out, .8), ya - r(.018), za + r(.004)], [cx, sole + r(.09), mix(ball, za, .62)], r(.0062), r(.0024), r(.0010), mat.strap); strap([mix(cx, inn, .8), ya - r(.016), za + r(.004)], [out, h, ball + r(.046)], [cx, sole + r(.09), mix(ball, za, .62)], r(.0062), r(.0024), r(.0030), mat.strap); if (late()) yield;
      /* round the heel, from the edge of the sole */
      strap([inn, h, za - r(.022)], [out, h, za - r(.022)], [cx, ya + r(.004), z1 + r(.01)], r(.0070), r(.0024), r(.0008), mat.strap); add(s); if (late()) yield;
      /* the ankle */
      const C = yield* limb(M, 2 + q, ya - r(.012), ya + r(.125), r(.0095)), hh = i => hash(i, q, w.seed | 0), y = ya + r(.004), tn = []; for (let i = 0; i < 5; i++) tn.push([y + r(.010 + i * .0185), r(.0125), r(.0055) * (hh(i) - .5), hh(i + 9) * 6, r(.0010 + .0007 * (i % 2))]);
      add(yield* wind(M, C, { cols: 28, th: r(.0024), crease: r(.0016), wave: r(.006), mat: mat.gaiter, seed: w.seed + q * 5, turns: tn })); const l = sheet(900); l.fine = .5;
      for (const e of [1, -1]) ribbon(l, onChart(C, 57, (t, k) => { k[0] = y + r(.006) + r(.080) * t; k[1] = NL * (.5 + e * 1.75 * t); }, r(.0044 + (e > 0 ? .0012 : 0))), { hw: r(.0026), th: r(.0018), mat: mat.lace });
      const g = NL * (.5 + 1.75 * sd), L = onChart(C, 2, (t, k) => { k[0] = y + r(.086); k[1] = g; }, r(.0068)); bead(l, L.p[0], L.p[1], L.p[2], [L.m[2], 0, -L.m[0]], [L.m[0], L.m[1], L.m[2]], r(.0062), r(.0045), .8, mat.lace, L.w, 0); for (const e of [-1, 1]) ribbon(l, onChart(C, 6, (t, k) => { k[0] = y + r(.086 - .034 * t); k[1] = g + e * NL * .04 * t; }, t => r(.0062 + .004 * Math.sin(t * 3))), { hw: r(.0026), th: r(.0016), mat: mat.lace, taper: 2 }); add(l); if (late()) yield;
    }
  }
'''
s=s[:i]+body.lstrip('\n')+s[i:].replace("api._ = { measure, limb, coat,","api._ = { cutter, tops, waist, cuffs, feet, BRIEF, measure, limb, coat,")
open(p,'w').write(s)
