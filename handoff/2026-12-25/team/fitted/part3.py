body=r'''
  /* ================= 3. tops: one sheet over trunk and shoulders ================= */
  /* q: y0 where it starts, zone(x, y, z) metres inside the part that is wanted, sash: gathered under one, blouse: how far it falls over it, ease, fold(x, y, z, along, down) */
  const NF = 29, NQ = 10, cA = new Float32Array(NF), cE = new Float32Array(NF), cU = new Float32Array(400), cH = new Float32Array(400), cN = new Int16Array(400), cM = new Int16Array(400);
  function* coat(M, q) {
    const K = M.K, C = M.C, yA = M.yA, zc = M.zc, dg = .0125 * K, RT = Math.max(3, Math.round((yA - q.y0) / dg) + 1), R = RT * 2 + NK - 1, s = sheet(NF * R + NQ * 2 * RT + 900), Xa = .87 * M.hw, fan = (q.wide || 1.03) * M.shX / Xa, xOf = g => chR(C, yA, g) * Math.sin(g / NA * TAU);
    /* the columns: evenly across chest and back at the armpits, and between them down the sides */
    const gf = new Float32Array(NF), gb = new Float32Array(NF);
    for (let c = 0; c < NF; c++) { const x = Xa * (2 * c / (NF - 1) - 1); let st = x < 0 ? 1 : -1, g = NA / 2; for (let i = 0; i < NA; i++) { g = NA / 2 + st * i * .25; if (Math.abs(xOf(g)) >= Math.abs(x)) break; } gf[c] = g; st = -st; for (let i = 0; i < NA; i++) { g = st * i * .25; if (Math.abs(xOf(g)) >= Math.abs(x)) break; } gb[c] = g; }
    const yr = r => q.y0 + (yA - q.y0) * r / (RT - 1), alive = new Uint8Array(NF * R), id = (c, r) => r * NF + c, zone = q.zone, mg = -.022 * K, v = s.v;
    const put = (i, g, y, r) => { const o = i * ST, a = g / NA * TAU; s.v[o] = Math.sin(a) * r; s.v[o + 1] = y; s.v[o + 2] = zc + Math.cos(a) * r; };
    s.n = NF * R;
    for (let r = 0; r < R; r++) { for (let c = 0; c < NF; c++) {
      const i = id(c, r), o = i * ST;
      if (r < RT || r >= RT + NK - 1) { const g = r < RT ? gf[c] : gb[c], y = yr(r < RT ? r : R - 1 - r); put(i, g, y, chR(C, y, g)); chW(C, y, g, v, o + WT); alive[i] = 1; }
      else { const k = r - RT + 1, a = Math.PI * k / NK, sa = Math.sin(a), x = Xa * (2 * c / (NF - 1) - 1) * (1 + (fan - 1) * Math.pow(sa, 1.4)), ra = fanR(M, x, k); v[o] = x; v[o + 1] = yA + sa * ra; v[o + 2] = zc - Math.cos(a) * ra; fanW(M, x, k, v, o + WT); alive[i] = ra > 0 ? 1 : 0; }
      if (alive[i] && zone(v[o], v[o + 1], v[o + 2]) < mg) alive[i] = 0;
    } if (late()) yield; }
    /* straight from touch to touch, across (above the armpits; below them the trunk's own cuts already are) */
    for (let r = RT; r < RT + NK - 1; r++) { const k = r - RT + 1, a = Math.PI * k / NK, sa = Math.sin(a), ca = Math.cos(a);
      for (let c0 = 0; c0 < NF;) { if (!alive[id(c0, r)]) { c0++; continue; } let c1 = c0; while (c1 + 1 < NF && alive[id(c1 + 1, r)]) c1++; let m = 0;
        for (let c = c0; c <= c1; c++) { const o = id(c, r) * ST; cA[c] = v[o]; cE[c] = (v[o + 1] - yA) * sa - (v[o + 2] - zc) * ca; while (m > 1) { const p = cN[m - 2], n = cN[m - 1]; if ((cA[n] - cA[p]) * (cE[c] - cE[n]) - (cE[n] - cE[p]) * (cA[c] - cA[n]) >= 0) m--; else break; } cN[m++] = c; }
        for (let p = 0; p + 1 < m; p++) { const A = cN[p], B = cN[p + 1], oa = id(A, r) * ST, ob = id(B, r) * ST; for (let c = A + 1; c < B; c++) { const f = (cA[c] - cA[A]) / (cA[B] - cA[A]), e = mix(cE[A], cE[B], f), o = id(c, r) * ST; v[o + 1] = yA + sa * e; v[o + 2] = zc - ca * e; for (let b = WT; b < ST; b++) v[o + b] = mix(v[oa + b], v[ob + b], f); } }
        c0 = c1 + 1; } if (late()) yield; }
    /* and lengthways: from the sash (or the lower edge) up the chest, over the shoulder and down the back */
    const lo = q.sash ? M.yW + .02 * K : q.y0 - 1; let rl = 0; while (rl < RT - 2 && yr(rl) < lo) rl++;
    for (let c = 0; c < NF; c++) { const cf = -Math.cos(gf[c] / NA * TAU), cb = Math.cos(gb[c] / NA * TAU);
      for (let r0 = rl; r0 < R - rl;) { if (!alive[id(c, r0)]) { r0++; continue; } let r1 = r0; while (r1 + 1 < R - rl && alive[id(c, r1 + 1)]) r1++; let m = 0;
        for (let r = r0; r <= r1; r++) { const o = id(c, r) * ST; cU[r] = -(v[o + 2] - zc); cH[r] = v[o + 1] - yA; while (m > 1) { const p = cM[m - 2], n = cM[m - 1]; if ((cU[n] - cU[p]) * (cH[r] - cH[n]) - (cH[n] - cH[p]) * (cU[r] - cU[n]) <= 0) m--; else break; } cM[m++] = r; }
        for (let p = 0; p + 1 < m; p++) { const A = cM[p], B = cM[p + 1], oa = id(c, A) * ST, ob = id(c, B) * ST; for (let r = A + 1; r < B; r++) { const o = id(c, r) * ST; let f;
          if (r < RT || r >= RT + NK - 1) { f = Math.abs(cH[B] - cH[A]) < 1e-6 ? 0 : cl((cH[r] - cH[A]) / (cH[B] - cH[A]), 0, 1); const e = mix(cU[A], cU[B], f), front = r < RT, k = front ? cf : cb, rad = Math.max(front ? e / k : -e / k, 0), a = (front ? gf[c] : gb[c]) / NA * TAU, was = Math.hypot(v[o], v[o + 2] - zc); if (rad > was) { v[o] = Math.sin(a) * rad; v[o + 2] = zc + Math.cos(a) * rad; } }
          else { const a = Math.PI * (r - RT + 1) / NK, sa = Math.sin(a), ca = Math.cos(a), c1 = ca * cH[A] - sa * cU[A], c2 = ca * cH[B] - sa * cU[B]; f = cl(c1 / ((c1 - c2) || 1e-9), 0, 1); v[o + 1] = yA + mix(cH[A], cH[B], f); v[o + 2] = zc - mix(cU[A], cU[B], f); }
          for (let b = WT; b < ST; b++) v[o + b] = mix(v[oa + b], v[ob + b], f); } }
        r0 = r1 + 1; } if (late()) yield; }
    /* the sides, between the outermost columns of chest and back */
    const side = [[], []], live = i => i < alive.length ? alive[i] : 1; for (let d = 0; d < 2; d++) for (let r = 0; r < RT; r++) { side[d].push(s.n); const fc = d ? NF - 1 : 0, g0 = gf[fc], g1 = d ? gb[fc] : gb[fc] + NA, y = yr(r), i0 = id(fc, r) * ST, i1 = id(fc, R - 1 - r) * ST, r0 = Math.hypot(s.v[i0], s.v[i0 + 2] - zc) - chR(C, y, g0), r1 = Math.hypot(s.v[i1], s.v[i1 + 2] - zc) - chR(C, y, g1); for (let c = 1; c <= NQ; c++) { const f = c / (NQ + 1), g = mix(g0, g1, f), i = point(s); put(i, g, y, chR(C, y, g) + mix(r0, r1, f)); chW(C, y, g, s.v, i * ST + WT); } if (late()) yield; }
    const quad = (a, b, c, d) => { if (live(a) && live(b) && live(c) && live(d)) s.t.push(a, c, b, b, c, d); };   /* a b lower, c d upper; seen from outside, right to left */
    for (let r = 0; r + 1 < R; r++) for (let c = 0; c + 1 < NF; c++) quad(id(c, r), id(c + 1, r), id(c, r + 1), id(c + 1, r + 1));
    for (let d = 0; d < 2; d++) for (let r = 0; r + 1 < RT; r++) { const fc = d ? NF - 1 : 0, A = c => c === 0 ? id(fc, r) : c > NQ ? id(fc, R - 1 - r) : side[d][r] + c - 1, B = c => c === 0 ? id(fc, r + 1) : c > NQ ? id(fc, R - 2 - r) : side[d][r + 1] + c - 1; for (let c = 0; c <= NQ; c++) if (d) quad(A(c), A(c + 1), B(c), B(c + 1)); else quad(A(c + 1), A(c), B(c + 1), B(c)); }
    if (late()) yield;
    /* metres along and down, and how far to the seam that joins front and back over the shoulders and down the sides */
    const V = s.v; for (let c = 0; c < NF; c++) { const x = Xa * (2 * c / (NF - 1) - 1) * 1.12; for (let e = 0; e < 2; e++) { const a = RT + NK / 2 - 1, b = e ? R : -1, st = e ? 1 : -1, sg = e ? -1 : 1; let l = 0; for (let r = a; r !== b; r += st) { const o = id(c, r) * ST; if (r !== a) { const p = id(c, r - st) * ST; l += Math.hypot(V[o] - V[p], V[o + 1] - V[p + 1], V[o + 2] - V[p + 2]); } V[o + 6] = x; V[o + 7] = l; V[o + 8] = l * sg; } } }
    const L = new Float32Array(NQ + 2);
    for (let d = 0; d < 2; d++) for (let r = 0; r < RT; r++) { const fc = d ? NF - 1 : 0, sg = d ? 1 : -1; let l = 0, p = id(fc, r) * ST; for (let c = 1; c <= NQ + 1; c++) { const o = (c > NQ ? id(fc, R - 1 - r) : side[d][r] + c - 1) * ST; l += Math.hypot(V[o] - V[p], V[o + 1] - V[p + 1], V[o + 2] - V[p + 2]); L[c] = l; p = o; }
      const m0 = V[id(fc, r) * ST + 7], m1 = V[id(fc, R - 1 - r) * ST + 7], x0 = V[id(fc, r) * ST + 6]; for (let c = 1; c <= NQ; c++) { const o = (side[d][r] + c - 1) * ST; V[o + 6] = x0 + sg * L[c]; V[o + 7] = mix(m0, m1, L[c] / l); V[o + 8] = l / 2 - L[c]; }
      for (let c = 0; c < NF; c++) for (let e = 0; e < 2; e++) { const o = id(c, e ? R - 1 - r : r) * ST, w = l / 2 + Math.abs(V[o + 6] - x0); if (w < Math.abs(V[o + 8])) V[o + 8] = e ? -w : w; } }
    normals(s); if (late()) yield; yield* soften(s, 8, 2); normals(s); if (late()) yield;
    /* off the skin by the ease, gathered at the sash, falling a little over it, in folds */
    const yT = M.yW + .043 * K, sd = q.seed || 0; for (let i = 0; i < s.n; i++) { const o = i * ST, y = V[o + 1]; let k = q.ease; if (q.fold) k += q.fold(V[o], y, V[o + 2], V[o + 6], V[o + 7]);
      if (q.sash) { const t = (y - yT) / K, g = 1 - sst(.0, .13, t), up = sst(-.012, .016, t); k = k * up + .0015 * (1 - up) + up * g * (noise(V[o + 6] * 34 + sd, y * 5, sd) - .42) * .011 * K + (q.blouse || 0) * K * up * (1 - sst(.022, .085, t)) * (.7 + .6 * noise(V[o + 6] * 13 + sd, 3, sd)); }
      V[o] += V[o + 3] * k; V[o + 1] += V[o + 4] * k; V[o + 2] += V[o + 5] * k; V[o + 9] = 9; V[o + 11] = 1; if ((i & 127) === 127 && late()) yield; }
    normals(s); if (late()) yield; return s;
  }
  /* one cut piece of a sheet. line(x, y, z, along, down) the cutter's line, lift: how far above the sheet it lies, mat, thick, seam(x, y, z, along, down), uneven */
  function* piece(M, s0, q) {
    const s = { v: s0.v.slice(0, (s0.n + 800) * ST), n: s0.n, t: s0.t.slice(), cut: [], weld: [], fine: 1 }, v = s.v, K = M.K, sd = q.seed || 0, th = q.thick; if (late()) yield;
    yield* trim(s, q.line, q.uneven == null ? 1 : q.uneven, sd, K); if (late()) yield;
    for (let i = 0; i < s0.n; i++) { const o = i * ST, f = v[o + 10]; if (f < -.03) continue; const e = 1 - sst(0, .022, f), k = (q.lift || 0) + th + e * (.0004 + .0032 * Math.pow(noise(v[o] * 21 + sd, v[o + 1] * 21, v[o + 2] * 21), 2)) * (q.curl == null ? 1 : q.curl); v[o] += v[o + 3] * k; v[o + 1] += v[o + 4] * k; v[o + 2] += v[o + 5] * k; if (q.seam) { const d = q.seam(v[o], v[o + 1], v[o + 2], v[o + 6], v[o + 7]); if (q.only || Math.abs(d) < Math.abs(v[o + 8])) v[o + 8] = d; } if (q.along) { const a = q.along; const x = v[o + 6], y = v[o + 7]; v[o + 6] = x * a[0] + y * a[1]; v[o + 7] = y * a[0] - x * a[1]; } v[o + 12] = q.mat; if ((i & 255) === 255 && late()) yield; }
    cutOut(s); if (late()) yield; yield* edges(s); rim(s, th, q.under || .006 * K); if (late()) yield; return s;
  }

  /* ================= 4. things wound, laid or strung on the body ================= */
  /* a strip wound round a trunk or limb. turns: [height, half width, tilt, where it is highest, how far out], one after another, each over the last */
  const WV = [-1, -1, -.82, -.45, 0, .45, .82, 1, 1], WO = [-.6, .35, .9, 1, 1, 1, .9, .35, -.6];
  function* wind(M, C, q) {
    const s = sheet(q.turns.length * (q.cols + 1) * WV.length), K = M.K, nc = q.cols, nr = WV.length, sd = q.seed || 0, cr = q.crease || 0; s.fine = q.fine || 1;
    let ti = 0; for (const [y0, w, tilt, ph, e] of q.turns) { ti++; const base = s.n, per = TAU * chR(C, y0, 0); for (let i = 0; i <= nc; i++) { const th = i / nc * TAU, g = i / nc * C.n, yc = y0 + tilt * Math.cos(th - ph) + (q.wave || 0) * (noise(Math.sin(th) * 1.7 + sd, Math.cos(th) * 1.7, ti * 7) - .5);
      for (let j = 0; j < nr; j++) { const p = point(s), o = p * ST, v = s.v, x = WV[j], rough = Math.abs(x) > .9 ? (noise(Math.sin(th) * 9 + sd, Math.cos(th) * 9, ti * 3 + (x > 0 ? 50 : 0)) - .5) * w * .22 : 0, y = yc + x * w + rough;
        const c = cr ? cr * (noise(Math.sin(th) * 2.2 + ti * 5 + sd, Math.cos(th) * 2.2, x * 2.6 + ti * 3) + .6 * noise(Math.sin(th) * 6 + sd, Math.cos(th) * 6, x * 4.4 + ti) - .8) * (1 - x * x * .7) : 0, r = chR(C, y, g) + e + WO[j] * q.th + c;
        v[o] = chC(C, y, C.cx) + Math.sin(th) * r; v[o + 1] = y; v[o + 2] = chC(C, y, C.cz) + Math.cos(th) * r; chW(C, y, g, v, o + WT); v[o + 6] = i / nc * per + ti * .37; v[o + 7] = x * w + ti * .11; v[o + 8] = 9; v[o + 9] = Math.max(0, (1 - Math.abs(x)) * w); v[o + 11] = j === 0 || j === nr - 1 ? .35 : Math.abs(x) > .9 ? .75 : 1; v[o + 12] = q.mat; } if (late()) yield; }
      for (let i = 0; i < nc; i++) for (let j = 0; j + 1 < nr; j++) { const a = base + i * nr + j, b = a + nr; s.t.push(a, b, a + 1, a + 1, b, b + 1); } for (let j = 0; j < nr; j++) s.weld.push([base + j, base + nc * nr + j]); }
    normals(s); return s;
  }
  /* a line over the body: places, the way out, weights */
  const path = n => ({ n, p: new Float32Array(n * 3), m: new Float32Array(n * 3), w: new Float32Array(n * NB) });
  function onChart(C, n, at, off) {   /* at(t) gives height and direction */
    const L = path(n), q = [0, 0]; for (let i = 0; i < n; i++) { at(i / (n - 1), q); const y = q[0], g = q[1], a = g / C.n * TAU, r = chR(C, y, g), S0 = Math.sin(a), C0 = Math.cos(a), dr = (chR(C, y + .008, g) - chR(C, y - .008, g)) / .016, da = (chR(C, y, g + .6) - chR(C, y, g - .6)) / (1.2 * TAU / C.n);
      let nx = S0 * r - C0 * da, nz = C0 * r + S0 * da, ny = -dr * r; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const e = typeof off === 'function' ? off(i / (n - 1)) : off; L.p[i * 3] = chC(C, y, C.cx) + S0 * r + nx * e; L.p[i * 3 + 1] = y + ny * e; L.p[i * 3 + 2] = chC(C, y, C.cz) + C0 * r + nz * e; L.m[i * 3] = nx; L.m[i * 3 + 1] = ny; L.m[i * 3 + 2] = nz; chW(C, y, g, L.w, i * NB); }
    return L;
  }
  /* the line where a plane through c crosses a list of triangles, from angle a0 to a1 (0 = along V, a quarter = along U) */
  function arc(M, list, c, U, V, a0, a1, n, off) {
    const B = M.B, P = B.P, L = path(n); cut(B, list, 0, list.length, c, U, V, NF0, SF, CF); if (!span(NF0, SF, CF)) return null; const nr = new Float32Array(NF0 * 3), sg = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
    for (let j = 0; j < NF0; j++) { const k = hA[j], a = cT[k * 3] * 3, b = cT[k * 3 + 1] * 3, d = cT[k * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[d] - P[a], wy = P[d + 1] - P[a + 1], wz = P[d + 2] - P[a + 2]; let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const q = SF[j] * (U[0] * x + U[1] * y + U[2] * z) + CF[j] * (V[0] * x + V[1] * y + V[2] * z), l = (Math.hypot(x, y, z) || 1) * (q < 0 ? -1 : 1); nr[j * 3] = x / l; nr[j * 3 + 1] = y / l; nr[j * 3 + 2] = z / l; }
    for (let i = 0; i < n; i++) { const an = mix(a0, a1, i / (n - 1)), g = ((an / TAU * NF0) % NF0 + NF0) % NF0, j0 = Math.floor(g) % NF0, j1 = (j0 + 1) % NF0, f = g - Math.floor(g), r = mix(hR[j0], hR[j1], f), sn = Math.sin(an), cs = Math.cos(an); let nx = 0, ny = 0, nz = 0; for (let e = -2; e <= 3; e++) { const j = ((j0 + e) % NF0 + NF0) % NF0; nx += nr[j * 3]; ny += nr[j * 3 + 1]; nz += nr[j * 3 + 2]; } const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      for (let k = 0; k < 3; k++) { L.p[i * 3 + k] = c[k] + (U[k] * sn + V[k] * cs) * r + (k ? k === 1 ? ny : nz : nx) * off; } L.m[i * 3] = nx; L.m[i * 3 + 1] = ny; L.m[i * 3 + 2] = nz; const o = i * NB; skinW(B, hA[j0], (1 - hS[j0]) * (1 - f), L.w, o); skinW(B, hE[j0], hS[j0] * (1 - f), L.w, o); skinW(B, hA[j1], (1 - hS[j1]) * f, L.w, o); skinW(B, hE[j1], hS[j1] * f, L.w, o); }
    return L;
  }
  /* a strap (flat) or cord (round) along such a line */
  const FLAT = [[-1, -.7, -1, 0, 0, .45], [-1, .1, -.9, .4, 0, .8], [-.86, .8, -.45, .9, .14, 1], [-.4, 1, 0, 1, .6, 1], [.4, 1, 0, 1, .6, 1], [.86, .8, .45, .9, .14, 1], [1, .1, .9, .4, 0, .8], [1, -.7, 1, 0, 0, .45]], ROUND = []; for (let i = 0; i <= 7; i++) { const a = -Math.PI * 1.0 + i / 7 * TAU; ROUND.push([Math.sin(a), Math.cos(a), Math.sin(a), Math.cos(a), .5, .7 + .3 * Math.cos(a)]); }
  function ribbon(s, L, q) {   /* hw half width, th thick (round: hw is its radius), mat, taper: ends run out, wave */
    const F = q.round ? ROUND : FLAT, nr = F.length, base = s.n, n = L.n, P = L.p, N = L.m; let run = q.start || 0;
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, c = q.closed && (i === 0 || i === n - 1); const a1 = c ? (n - 2) * 3 : a, b1 = c ? 3 : b; let tx = P[b1] - P[a1], ty = P[b1 + 1] - P[a1 + 1], tz = P[b1 + 2] - P[a1 + 2]; let l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; if (i) run += Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2], P[i * 3 + 2] - P[i * 3 - 1]);
      let nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2]; const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const sx = ny * tz - nz * ty, sy = nz * tx - nx * tz, sz = nx * ty - ny * tx, e = Math.min(i, n - 1 - i), k = q.taper && e < q.taper ? .35 + .65 * e / q.taper : 1, wv = q.wave ? 1 + q.wave * (noise(run * 60, base, 1) - .5) : 1, hw = q.hw * k * wv, th = (q.round ? q.hw * k * wv : q.th * (.6 + .4 * k));
      for (let j = 0; j < nr; j++) { const f = F[j], p = point(s), o = p * ST, v = s.v, x = f[0] * hw, y = q.round ? (f[1] + (q.sit == null ? 1 : q.sit)) * th : f[1] * th; v[o] = P[i * 3] + sx * x + nx * y; v[o + 1] = P[i * 3 + 1] + sy * x + ny * y; v[o + 2] = P[i * 3 + 2] + sz * x + nz * y; v[o + 3] = sx * f[2] + nx * f[3]; v[o + 4] = sy * f[2] + ny * f[3]; v[o + 5] = sz * f[2] + nz * f[3]; v[o + 6] = q.round ? (j / (nr - 1)) * TAU * hw : f[0] * hw; v[o + 7] = run; v[o + 8] = 9; v[o + 9] = q.round ? 9 : f[4] * hw; v[o + 11] = f[5]; v[o + 12] = q.mat; for (let b = 0; b < NB; b++) v[o + WT + b] = L.w[i * NB + b]; } }
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < nr; j++) { const a = base + i * nr + j, b = a + nr; s.t.push(a, b, a + 1, a + 1, b, b + 1); } return s;
  }
  /* a bead: along t, half as long as a, r thick; flat < 1 for plates and shells; drop: a tear that hangs */
  function bead(s, x, y, z, t, n, a, r, flat, mat, W, wo, drop) {
    const nu = 7, nv = 6, base = s.n, bx = n[1] * t[2] - n[2] * t[1], by = n[2] * t[0] - n[0] * t[2], bz = n[0] * t[1] - n[1] * t[0], sd = hash(x * 9999 | 0, y * 9999 | 0, z * 9999 | 0);
    for (let j = 0; j <= nv; j++) { const e = j / nv * Math.PI, ca = -Math.cos(e), sa = Math.sin(e), k = drop ? Math.pow(sa, 1.1) * (.62 - .42 * ca) * 1.45 : Math.pow(sa, .62), l = drop ? ca : Math.sign(ca) * Math.pow(Math.abs(ca), .8);
      for (let i = 0; i <= nu; i++) { const u = i / nu * TAU, cu = Math.cos(u), su = Math.sin(u), p = point(s), o = p * ST, v = s.v, X = cu * r * k, Y = su * r * k * flat, nl = Math.hypot(cu * sa * a, su * sa * a / flat, ca * r) || 1, na = cu * sa * a / nl, nb = su * sa * a / flat / nl, nc = ca * r / nl; v[o] = x + bx * X + n[0] * Y + t[0] * l * a; v[o + 1] = y + by * X + n[1] * Y + t[1] * l * a; v[o + 2] = z + bz * X + n[2] * Y + t[2] * l * a; v[o + 3] = bx * na + n[0] * nb + t[0] * nc; v[o + 4] = by * na + n[1] * nb + t[1] * nc; v[o + 5] = bz * na + n[2] * nb + t[2] * nc; v[o + 6] = u * r + sd; v[o + 7] = l * a + sd * 3; v[o + 8] = 9; v[o + 9] = 9; v[o + 11] = .55 + .45 * Math.max(0, nb); v[o + 12] = mat; for (let b = 0; b < NB; b++) v[o + WT + b] = W[wo + b]; } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const A = base + j * (nu + 1) + i, B = A + nu + 1; s.t.push(A, A + 1, B, B, A + 1, B + 1); }
  }
'''
s=open('/tmp/claude-0/s/205418869059/scratchpad/team/fitted/_head.js').read()
tail='''  api._ = { measure, limb, coat, piece, wind, onChart, arc, ribbon, bead, sheet, normals, path, ST, WT, NB, NA, NX, NK, chR, chW, fanR, noise, slice(ms) { until = performance.now() + ms; } };
  try { window.GARB16 = api; } catch (_) {} return api;
})();
'''
open('/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js','w').write(s+body+tail)
