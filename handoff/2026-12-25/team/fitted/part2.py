p='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js'
s=open(p).read()
i=s.index("  /* ================= 1. the body, measured =================")
head=s[:i]
head=head.replace("""  const LS = LEADSKIN16, CM = CLOTH16, TAU = Math.PI * 2, NB = 26;""","""  const LS = LEADSKIN16, CM = CLOTH16, TAU = Math.PI * 2, NB = 26, HALF = Math.PI / 2;""")
body=r'''  /* everything below is cut into slices: a slice stops when its time for this frame is up */
  let until = 0; const late = () => performance.now() > until;

  /* ================= 1. the body, measured =================
     B: P points (metres, rest pose, facing -z), J, W four joints and weights a point (0..255), T triangles, O the 26 joints. */
  const NA = 96, NX = 51, NK = 36, DXF = .0105, NL = 28;
  const circle = n => { const a = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++) { a[i] = Math.sin(i / n * TAU); b[i] = Math.cos(i / n * TAU); } return [a, b]; };
  const [SI, CO] = circle(NA), [SL, CL] = circle(NL), NF0 = 64, [SF, CF] = circle(NF0);
  const cR = new Float32Array(NA), cT = new Int32Array(NA * 3), cB = new Float32Array(NA * 3), hR = new Float32Array(NA), hA = new Int16Array(NA), hE = new Int16Array(NA), hS = new Float32Array(NA), stack = new Int16Array(NA * 2 + 4);
  /* which limb a point belongs to: 0 trunk, neck; 1, 2 arms; 3, 4 legs */
  const LIMB = new Uint8Array(NB); for (const j of [3, 4, 18, 19]) LIMB[j] = 1; for (const j of [5, 6, 20, 21]) LIMB[j] = 2; for (const j of [7, 8, 22, 23]) LIMB[j] = 3; for (const j of [9, 10, 24, 25]) LIMB[j] = 4;
  function limbs(B) {
    const part = B.part = new Uint8Array(B.n), s = [0, 0, 0, 0, 0];
    for (let i = 0; i < B.n; i++) { s[1] = s[2] = s[3] = s[4] = 0; for (let k = 0; k < 4; k++) s[LIMB[B.J[i * 4 + k]]] += B.W[i * 4 + k]; for (let q = 1; q < 5; q++) if (s[q] > 127) part[i] = q; }
  }
  function lists(B) {   /* trunk with legs; left arm; right arm; left leg; right leg; everything from the armpits up */
    const P = B.P, T = B.T, part = B.part, nt = T.length / 3, n = [0, 0, 0, 0, 0, 0], L = n.map(() => new Int32Array(nt));
    for (let t = 0; t < nt; t++) {
      const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2], pa = part[a], pb = part[b], pc = part[c], arm = (pa === 1 || pa === 2) + (pb === 1 || pb === 2) + (pc === 1 || pc === 2), q = pa === pb || pa === pc ? pa : pb === pc ? pb : 0;
      if (arm < 2) L[0][n[0]++] = t; if (q) L[q][n[q]++] = t; const y0 = P[a * 3 + 1], y1 = P[b * 3 + 1], y2 = P[c * 3 + 1];
      if (Math.max(y0, y1, y2) > B.yA && Math.min(y0, y1, y2) < B.yN) L[5][n[5]++] = t;
    }
    B.L = L.map((l, i) => l.slice(0, n[i]));
  }
  /* triangles sorted into level layers, so a level cut looks at its own layer only */
  function layers(B, L, h) {
    const P = B.P, T = B.T; let y0 = 1e9, y1 = -1e9; const lo = new Float32Array(L.length), hi = new Float32Array(L.length);
    for (let q = 0; q < L.length; q++) { const t = L[q] * 3, a = P[T[t] * 3 + 1], b = P[T[t + 1] * 3 + 1], c = P[T[t + 2] * 3 + 1]; lo[q] = Math.min(a, b, c); hi[q] = Math.max(a, b, c); if (lo[q] < y0) y0 = lo[q]; if (hi[q] > y1) y1 = hi[q]; }
    const n = Math.max(1, Math.ceil((y1 - y0) / h)), st = new Int32Array(n + 1); const ly = y => cl(Math.floor((y - y0) / h), 0, n - 1);
    for (let q = 0; q < L.length; q++) for (let k = ly(lo[q]), e = ly(hi[q]); k <= e; k++) st[k + 1]++;
    for (let k = 0; k < n; k++) st[k + 1] += st[k]; const at = st.slice(0, n), it = new Int32Array(st[n]); for (let q = 0; q < L.length; q++) for (let k = ly(lo[q]), e = ly(hi[q]); k <= e; k++) it[at[k]++] = L[q];
    return { it, st, ly, y0, y1 };
  }
  /* cut a list of triangles with the plane through c that holds U and V; the outline as a radius for each of n directions round c (0 = V, a quarter = U) */
  function cut(B, L, l0, l1, c, U, V, n, si, co) {
    const P = B.P, T = B.T, nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0], off = c[0] * nx + c[1] * ny + c[2] * nz, qn = n / TAU; cR.fill(0, 0, n);
    for (let q = l0; q < l1; q++) {
      const t = L[q] * 3; let a = T[t], b = T[t + 1], d = T[t + 2]; let da = P[a * 3] * nx + P[a * 3 + 1] * ny + P[a * 3 + 2] * nz - off, db = P[b * 3] * nx + P[b * 3 + 1] * ny + P[b * 3 + 2] * nz - off, dd = P[d * 3] * nx + P[d * 3 + 1] * ny + P[d * 3 + 2] * nz - off;
      const sa = da > 0, sb = db > 0, sd = dd > 0; if (sa === sb && sb === sd) continue;
      if (sa === sd) { const i = a, x = da; a = b; da = db; b = d; db = dd; d = i; dd = x; } else if (sa === sb) { const i = a, x = da; a = d; da = dd; d = b; dd = db; b = i; db = x; }
      const s1 = da / (da - db), s2 = da / (da - dd), a3 = a * 3, b3 = b * 3, d3 = d * 3;
      const x1 = P[a3] + (P[b3] - P[a3]) * s1 - c[0], y1 = P[a3 + 1] + (P[b3 + 1] - P[a3 + 1]) * s1 - c[1], z1 = P[a3 + 2] + (P[b3 + 2] - P[a3 + 2]) * s1 - c[2], x2 = P[a3] + (P[d3] - P[a3]) * s2 - c[0], y2 = P[a3 + 1] + (P[d3 + 1] - P[a3 + 1]) * s2 - c[1], z2 = P[a3 + 2] + (P[d3 + 2] - P[a3 + 2]) * s2 - c[2];
      const u1 = x1 * U[0] + y1 * U[1] + z1 * U[2], v1 = x1 * V[0] + y1 * V[1] + z1 * V[2], u2 = x2 * U[0] + y2 * U[1] + z2 * U[2], v2 = x2 * V[0] + y2 * V[1] + z2 * V[2];
      let g = Math.atan2(u1, v1) * qn, w = Math.atan2(u2, v2) * qn - g; if (w > n / 2) w -= n; else if (w < -n / 2) w += n; if (w < 0) { g += w; w = -w; }
      for (let j = Math.ceil(g); j <= g + w; j++) {
        const i = ((j % n) + n) % n, S0 = si[i], C0 = co[i], c1 = S0 * v1 - C0 * u1, c2 = S0 * v2 - C0 * u2, e = c1 - c2, s = Math.abs(e) < 1e-12 ? 0 : cl(c1 / e, 0, 1), r = S0 * (u1 + (u2 - u1) * s) + C0 * (v1 + (v2 - v1) * s);
        if (r > cR[i]) { cR[i] = r; cT[i * 3] = a; cT[i * 3 + 1] = b; cT[i * 3 + 2] = d; cB[i * 3] = (1 - s) * (1 - s1) + s * (1 - s2); cB[i * 3 + 1] = (1 - s) * s1; cB[i * 3 + 2] = s * s2; }
      }
    }
  }
  /* the outline cloth takes round a cut: straight from touch to touch. hR radius, hA/hE the touching directions on both sides, hS how far between them */
  function span(n, si, co) {
    let j0 = 0; for (let i = 1; i < n; i++) if (cR[i] > cR[j0]) j0 = i; if (!(cR[j0] > 0)) return false; let k = 0;
    for (let q = 0; q <= n; q++) { const i = (j0 + q) % n; if (!(cR[i] > 0)) continue; const x = si[i] * cR[i], y = co[i] * cR[i];
      while (k > 1) { const a = stack[k - 2], b = stack[k - 1], ax = si[a] * cR[a], ay = co[a] * cR[a], bx = si[b] * cR[b], by = co[b] * cR[b]; if ((bx - ax) * (y - by) - (by - ay) * (x - bx) >= 0) k--; else break; } stack[k++] = i; }
    for (let q = 0; q + 1 < k; q++) { const a = stack[q], b = stack[q + 1], ax = si[a] * cR[a], ay = co[a] * cR[a], bx = si[b] * cR[b], by = co[b] * cR[b]; let m = b - a; if (m <= 0) m += n;
      for (let i = 0; i < m; i++) { const j = (a + i) % n, c1 = si[j] * ay - co[j] * ax, c2 = si[j] * by - co[j] * bx, s = i === 0 ? 0 : cl(c1 / ((c1 - c2) || 1e-9), 0, 1); hA[j] = a; hE[j] = b; hS[j] = s; hR[j] = si[j] * (ax + (bx - ax) * s) + co[j] * (ay + (by - ay) * s); } }
    return true;
  }
  /* the weights of the skin at direction j of the last cut, times k, added to D from o */
  function skinW(B, j, k, D, o) { for (let q = 0; q < 3; q++) { const v = cT[j * 3 + q] * 4, b = cB[j * 3 + q] * k / 255; if (b) for (let m = 0; m < 4; m++) { const w = B.W[v + m]; if (w) D[o + B.J[v + m]] += w * b; } } }
  const spanW = (B, j, D, o) => { skinW(B, hA[j], 1 - hS[j], D, o); if (hS[j] > 0) skinW(B, hE[j], hS[j], D, o); };
  const X1 = [1, 0, 0], Z1 = [0, 0, 1], Y1 = [0, 1, 0];
  /* a chart: the outline of a trunk or limb level by level, from y0 up in steps of dy; radius r stretched like cloth, rs the skin itself, weights w, the middle cx, cz */
  function* chart(B, LT, y0, dy, ns, n, si, co, mid) {
    const C = { n, si, co, y0, dy, ns, r: new Float32Array(ns * n), rs: new Float32Array(ns * n), w: new Float32Array(ns * n * NB), cx: new Float32Array(ns), cz: new Float32Array(ns) }, c = [0, 0, 0];
    for (let s = 0; s < ns; s++) {
      c[1] = y0 + s * dy; mid(c, s, ns); C.cx[s] = c[0]; C.cz[s] = c[2]; const k = LT.ly(c[1]); cut(B, LT.it, LT.st[k], LT.st[k + 1], c, X1, Z1, n, si, co);
      if (!span(n, si, co)) { if (s) { C.r.copyWithin(s * n, (s - 1) * n, s * n); C.rs.copyWithin(s * n, (s - 1) * n, s * n); C.w.copyWithin(s * n * NB, (s - 1) * n * NB, s * n * NB); } continue; }
      for (let j = 0; j < n; j++) { C.r[s * n + j] = hR[j]; C.rs[s * n + j] = cR[j]; spanW(B, j, C.w, (s * n + j) * NB); }
      if (late()) yield;
    }
    return C;
  }
  function* measure(B) {
    const O = B.O, K = B.K, P = B.P, ox = Math.abs(O[9]), M = { B, O, K, f: B.f };
    B.yA = O[10] - .088 * K; B.yN = O[40] + .13 * K; limbs(B); if (late()) yield;
    /* where the neck leaves the shoulders: the first height at which the trunk is less than half as wide as the shoulders */
    { const w = new Float32Array(24), h = .008 * K, y0 = O[40] - .01 * K; for (let i = 0; i < B.n; i++) if (!B.part[i]) { const q = Math.round((P[i * 3 + 1] - y0) / h); for (let k = Math.max(0, q - 1); k <= q + 1 && k < 24; k++) w[k] = Math.max(w[k], Math.abs(P[i * 3])); } let k = 2; while (k < 23 && w[k] > .47 * ox) k++; M.yK = y0 + k * h; M.nw = Math.max(.35 * ox, w[k]); B.yN = Math.min(B.yN, M.yK + .015 * K); } if (late()) yield;
    lists(B); if (late()) yield; M.yA = B.yA; const LT = layers(B, B.L[0], .012 * K); if (late()) yield;
    /* the trunk, level by level from the knees to the armpits, about one upright line */
    let z0 = 1e9, z1 = -1e9; for (let i = 0; i < B.n; i++) { const y = P[i * 3 + 1]; if (B.part[i] || y < O[1] || y > M.yA) continue; const z = P[i * 3 + 2]; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const zc = M.zc = (z0 + z1) / 2 * .6, dy = .012 * K, yb = O[25] - .06 * K, NS = Math.ceil((M.yA - yb) / dy) + 1;
    const C = M.C = yield* chart(B, LT, M.yA - (NS - 1) * dy - 1e-5, dy, NS, NA, SI, CO, c => { c[2] = zc; }); if (late()) yield;
    /* over the shoulders: half planes turning about a line from armpit to armpit, 0 level to the front, 90 up, 180 level to the back */
    M.fr = new Float32Array((NK + 1) * NX); M.fw = new Float32Array((NK + 1) * NX * NB); M.dx = DXF * K; const F = B.L[5], T = B.T, dx = M.dx, xm = dx * (NX - 1) / 2, part = B.part;
    const wt = new Int32Array(NX * 3), wb = new Float32Array(NX * 3);
    for (let k = 0; k <= NK; k++) {
      const a = Math.PI * k / NK, sa = Math.sin(a), ca = Math.cos(a), row = k * NX, high = a > .85 && a < 2.35;
      for (let q = 0; q < F.length; q++) {
        const t = F[q] * 3; let i = T[t], j = T[t + 1], l = T[t + 2]; let di = (P[i * 3 + 1] - M.yA) * ca + (P[i * 3 + 2] - zc) * sa, dj = (P[j * 3 + 1] - M.yA) * ca + (P[j * 3 + 2] - zc) * sa, dl = (P[l * 3 + 1] - M.yA) * ca + (P[l * 3 + 2] - zc) * sa;
        const si = di > 0, sj = dj > 0, sl = dl > 0; if (si === sj && sj === sl) continue; if (!high && ((part[i] === 1 || part[i] === 2) + (part[j] === 1 || part[j] === 2) + (part[l] === 1 || part[l] === 2)) > 1) continue;
        if (si === sl) { const m = i, x = di; i = j; di = dj; j = l; dj = dl; l = m; dl = x; } else if (si === sj) { const m = i, x = di; i = l; di = dl; l = j; dl = dj; j = m; dj = x; }
        const s1 = di / (di - dj), s2 = di / (di - dl), i3 = i * 3, j3 = j * 3, l3 = l * 3, y1 = P[i3 + 1] + (P[j3 + 1] - P[i3 + 1]) * s1, y2 = P[i3 + 1] + (P[l3 + 1] - P[i3 + 1]) * s2; if (y1 > B.yN || y2 > B.yN) continue;
        const r1 = (y1 - M.yA) * sa - (P[i3 + 2] + (P[j3 + 2] - P[i3 + 2]) * s1 - zc) * ca, r2 = (y2 - M.yA) * sa - (P[i3 + 2] + (P[l3 + 2] - P[i3 + 2]) * s2 - zc) * ca; if (r1 <= 0 && r2 <= 0) continue;
        const x1 = (P[i3] + (P[j3] - P[i3]) * s1 + xm) / dx, x2 = (P[i3] + (P[l3] - P[i3]) * s2 + xm) / dx, lo = Math.max(0, Math.ceil(Math.min(x1, x2))), hi = Math.min(NX - 1, Math.floor(Math.max(x1, x2)));
        for (let c1 = lo; c1 <= hi; c1++) { const s = Math.abs(x2 - x1) < 1e-9 ? 0 : cl((c1 - x1) / (x2 - x1), 0, 1), r = r1 + (r2 - r1) * s; if (r > M.fr[row + c1]) { M.fr[row + c1] = r; wt[c1 * 3] = i; wt[c1 * 3 + 1] = j; wt[c1 * 3 + 2] = l; wb[c1 * 3] = (1 - s) * (1 - s1) + s * (1 - s2); wb[c1 * 3 + 1] = (1 - s) * s1; wb[c1 * 3 + 2] = s * s2; } }
      }
      for (let c1 = 0; c1 < NX; c1++) if (M.fr[row + c1] > 0) for (let q = 0; q < 3; q++) { const v = wt[c1 * 3 + q] * 4, b = wb[c1 * 3 + q] / 255; for (let m = 0; m < 4; m++) if (B.W[v + m]) M.fw[(row + c1) * NB + B.J[v + m]] += B.W[v + m] * b; }
      if (late()) yield;
    }
    /* where things sit on this body */
    let yB = M.yA - .03 * K, best = 0; for (let y = O[4] + .1 * K; y < M.yA - .008 * K; y += dy) { const r = Math.max(chR(C, y, NA / 2 - 6), chR(C, y, NA / 2 + 6)); if (r > best) { best = r; yB = y; } }
    M.yB = yB; M.yW = O[1] + .062 * K; let hw = 0; for (let j = 0; j < NA; j++) hw = Math.max(hw, Math.abs(C.r[(NS - 1) * NA + j] * SI[j])); M.hw = hw; M.shX = ox;
    M.xn = M.nw + .010 * K; M.yS = M.yA + fanR(M, M.xn, NK / 2); M.yE = M.yA + fanR(M, M.shX * .8, NK / 2); return M;   /* beside the neck, and the top of the shoulder there and at its end */
  }
  /* a forearm (0 left, 1 right) or a shin (2, 3) */
  function* limb(M, q, a, b, dy) {
    const B = M.B, O = M.O, A = q < 2 ? 4 + q * 2 : 8 + (q - 2) * 2, H = q < 2 ? 19 + q * 2 : 22 + (q - 2) * 2, LT = B.LT || (B.LT = []), lt = LT[q] || (LT[q] = layers(B, B.L[q + 1], .012 * M.K)), m = [0, 0, 0, 0], c = [0, 0, 0];
    for (let e = 0; e < 2; e++) { const y = e ? b : a, f = (O[A * 3 + 1] - y) / (O[A * 3 + 1] - O[H * 3 + 1]); c[0] = mix(O[A * 3], O[H * 3], f); c[1] = y; c[2] = mix(O[A * 3 + 2], O[H * 3 + 2], f); const k = lt.ly(y); cut(B, lt.it, lt.st[k], lt.st[k + 1], c, X1, Z1, NL, SL, CL); let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (let j = 0; j < NL; j++) if (cR[j] > 0) { const x = SL[j] * cR[j], z = CL[j] * cR[j]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } m[e * 2] = c[0] + (x0 < 9 ? (x0 + x1) / 2 : 0); m[e * 2 + 1] = c[2] + (x0 < 9 ? (z0 + z1) / 2 : 0); }
    const ns = Math.ceil((b - a) / dy) + 1; return yield* chart(B, lt, a, (b - a) / (ns - 1), ns, NL, SL, CL, (c, s, n) => { const f = s / (n - 1); c[0] = mix(m[0], m[2], f); c[2] = mix(m[1], m[3], f); });
  }
  /* the shoulder fan at x, row k (between columns); 0 where there is no body */
  function fanR(M, x, k) { const c = cl(x / M.dx + (NX - 1) / 2, 0, NX - 1.001), i = Math.floor(c), f = c - i, a = M.fr[k * NX + i], b = M.fr[k * NX + i + 1]; return a > 0 && b > 0 ? mix(a, b, f) : a > 0 ? a : b; }
  function fanW(M, x, k, D, o) { const c = cl(x / M.dx + (NX - 1) / 2, 0, NX - 1.001), i = Math.floor(c), f = c - i, a = k * NX + i, A = M.fr[a] > 0, B = M.fr[a + 1] > 0, wa = A && B ? 1 - f : A ? 1 : 0; for (let b = 0; b < NB; b++) D[o + b] = M.fw[a * NB + b] * wa + M.fw[(a + 1) * NB + b] * (1 - wa); }
  /* a chart at height y, direction g (0..n): radius, or weights */
  function chR(C, y, g, raw) { const n = C.n, s = cl((y - C.y0) / C.dy, 0, C.ns - 1.001), i = Math.floor(s), f = s - i, j0 = Math.floor(g), h = g - j0, a = ((j0 % n) + n) % n, b = (a + 1) % n, R = raw ? C.rs : C.r; return mix(mix(R[i * n + a], R[i * n + b], h), mix(R[(i + 1) * n + a], R[(i + 1) * n + b], h), f); }
  function chW(C, y, g, D, o) { const n = C.n, s = cl((y - C.y0) / C.dy, 0, C.ns - 1.001), i = Math.floor(s), f = s - i, j0 = Math.floor(g), h = g - j0, a = ((j0 % n) + n) % n, b = (a + 1) % n, A = (i * n + a) * NB, B = (i * n + b) * NB, E = ((i + 1) * n + a) * NB, F = ((i + 1) * n + b) * NB, W = C.w; for (let k = 0; k < NB; k++) D[o + k] = (W[A + k] * (1 - h) + W[B + k] * h) * (1 - f) + (W[E + k] * (1 - h) + W[F + k] * h) * f; }
  const chC = (C, y, A) => { const s = cl((y - C.y0) / C.dy, 0, C.ns - 1.001), i = Math.floor(s); return mix(A[i], A[i + 1], s - i); };

  /* ================= 2. a sheet of cloth while it is cut =================
     one row a point: 0-2 place, 3-5 way out, 6,7 metres along and down, 8 to the seam, 9 to the edge, 10 the cutter's line (inside > 0), 11 how open, 12 which material, then the 26 weights */
  const WT = 13, ST = WT + NB;
  const sheet = n => ({ v: new Float32Array(Math.max(64, n) * ST), n: 0, t: [], cut: [], weld: [] });
  function point(s) { if ((s.n + 1) * ST > s.v.length) { const v = new Float32Array(s.v.length * 2); v.set(s.v); s.v = v; } return s.n++; }
  function normals(s, a0, t0) {
    const v = s.v, t = s.t; for (let i = a0 || 0; i < s.n; i++) v[i * ST + 3] = v[i * ST + 4] = v[i * ST + 5] = 0;
    for (let q = t0 || 0; q < t.length; q += 3) { const a = t[q] * ST, b = t[q + 1] * ST, c = t[q + 2] * ST, ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
      v[a + 3] += x; v[a + 4] += y; v[a + 5] += z; v[b + 3] += x; v[b + 4] += y; v[b + 5] += z; v[c + 3] += x; v[c + 4] += y; v[c + 5] += z; }
    for (const [a, b] of s.weld) for (let k = 3; k < 6; k++) { const x = v[a * ST + k] + v[b * ST + k]; v[a * ST + k] = v[b * ST + k] = x; }
    for (let i = a0 || 0; i < s.n; i++) { const o = i * ST, l = Math.hypot(v[o + 3], v[o + 4], v[o + 5]) || 1; v[o + 3] /= l; v[o + 4] /= l; v[o + 5] /= l; }
  }
  function around(s) {   /* each point's neighbours */
    const d = new Int32Array(s.n + 1), t = s.t; for (let q = 0; q < t.length; q++) d[t[q] + 1] += 2; for (let i = 0; i < s.n; i++) d[i + 1] += d[i]; const e = d.slice(0, s.n), l = new Int32Array(d[s.n]);
    for (let q = 0; q < t.length; q += 3) for (let k = 0; k < 3; k++) { const a = t[q + k]; l[e[a]++] = t[q + (k + 1) % 3]; l[e[a]++] = t[q + (k + 2) % 3]; } return { d, l };
  }
  /* soften: places by `it` rounds, only ever outward; weights by `iw` rounds */
  function* soften(s, it, iw) {
    const { d, l } = around(s), v = s.v, n = s.n, T = new Float32Array(n * NB), H = new Float32Array(n * 3); for (let i = 0; i < n; i++) { H[i * 3] = v[i * ST]; H[i * 3 + 1] = v[i * ST + 1]; H[i * 3 + 2] = v[i * ST + 2]; } if (late()) yield;
    for (let r = 0; r < it; r++) {
      for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const m = d[i + 1] - d[i]; if (!m) continue; for (let q = d[i]; q < d[i + 1]; q++) { const b = l[q] * ST; x += v[b]; y += v[b + 1]; z += v[b + 2]; } T[i * 3] = v[i * ST] * .4 + x / m * .6; T[i * 3 + 1] = v[i * ST + 1] * .4 + y / m * .6; T[i * 3 + 2] = v[i * ST + 2] * .4 + z / m * .6; }
      for (let i = 0; i < n; i++) { if (d[i + 1] === d[i]) continue; const o = i * ST, e = (T[i * 3] - H[i * 3]) * v[o + 3] + (T[i * 3 + 1] - H[i * 3 + 1]) * v[o + 4] + (T[i * 3 + 2] - H[i * 3 + 2]) * v[o + 5], k = e < 0 ? -e : 0; v[o] = T[i * 3] + v[o + 3] * k; v[o + 1] = T[i * 3 + 1] + v[o + 4] * k; v[o + 2] = T[i * 3 + 2] + v[o + 5] * k; }
      if (late()) yield;
    }
    for (let r = 0; r < iw; r++) {
      for (let i = 0; i < n; i++) { const m = d[i + 1] - d[i], g = i * NB; for (let k = 0; k < NB; k++) T[g + k] = 0; for (let q = d[i]; q < d[i + 1]; q++) { const b = l[q] * ST + WT; for (let k = 0; k < NB; k++) T[g + k] += v[b + k]; } for (let k = 0; k < NB; k++) T[g + k] = m ? v[i * ST + WT + k] * .5 + T[g + k] / m * .5 : v[i * ST + WT + k]; if ((i & 255) === 255 && late()) yield; }
      for (let i = 0; i < n; i++) for (let k = 0; k < NB; k++) v[i * ST + WT + k] = T[i * NB + k]; if (late()) yield;
    }
  }
  /* cut along the line where column 10 is nothing; what is inside stays. The cut pairs of points are kept, in order, for the rim */
  function cutOut(s) {
    const t = s.t, out = [], on = new Map(), key = (a, b) => a < b ? a * 1048576 + b : b * 1048576 + a;
    const mid = (a, b) => { const k = key(a, b); let i = on.get(k); if (i !== undefined) return i; i = point(s); const v = s.v, A = a * ST, B = b * ST, o = i * ST, f = v[A + 10] / (v[A + 10] - v[B + 10]); for (let q = 0; q < ST; q++) v[o + q] = v[A + q] + (v[B + q] - v[A + q]) * f; v[o + 10] = 0; v[o + 12] = v[A + 12]; on.set(k, i); return i; };
    for (let i = 0; i < s.n; i++) if (Math.abs(s.v[i * ST + 10]) < 2e-4) s.v[i * ST + 10] = 2e-4;
    for (let q = 0; q < t.length; q += 3) {
      const a = t[q], b = t[q + 1], c = t[q + 2], A = s.v[a * ST + 10] > 0, B = s.v[b * ST + 10] > 0, C = s.v[c * ST + 10] > 0, n = A + B + C; if (!n) continue; if (n === 3) { out.push(a, b, c); continue; }
      let x = a, y = b, z = c; if (n === 1) { if (B) { x = b; y = c; z = a; } else if (C) { x = c; y = a; z = b; } const p = mid(x, y), r = mid(x, z); out.push(x, p, r); s.cut.push(p, r); }
      else { if (!B) { x = b; y = c; z = a; } else if (!C) { x = c; y = a; z = b; } const p = mid(x, y), r = mid(x, z); out.push(p, y, z, p, z, r); s.cut.push(r, p); }
    }
    s.t = out;
  }
  /* the rim: hide has a thickness. From the cut edge round to the underside and a little way back in */
  const RIM = [[.30, -.10, .62, .78, 0, 1], [.46, -.48, 1, 0, 0, .9], [.30, -.86, .55, -.83, 0, .7], [-.2, -1, 0, -1, .002, .55]];
  function rim(s, th, tuck) {
    const E = s.cut, at = new Map(), dir = []; if (!E.length) return; const v0 = s.v;
    for (let q = 0; q < E.length; q += 2) { const a = E[q], b = E[q + 1], A = a * ST, B = b * ST; let ex = v0[B] - v0[A], ey = v0[B + 1] - v0[A + 1], ez = v0[B + 2] - v0[A + 2];
      for (const i of [a, b]) { let k = at.get(i); if (k === undefined) { k = dir.length; at.set(i, k); dir.push([i, 0, 0, 0]); } const o = i * ST, nx = v0[o + 3], ny = v0[o + 4], nz = v0[o + 5]; dir[k][1] += ey * nz - ez * ny; dir[k][2] += ez * nx - ex * nz; dir[k][3] += ex * ny - ey * nx; } }
    const R = [...RIM, [-tuck / th, -1.5, 0, -1, tuck, .4]], nr = R.length, base = s.n;
    for (const [i, x, y, z] of dir) { const l = Math.hypot(x, y, z) || 1, ox = x / l, oy = y / l, oz = z / l;
      for (const [a, b, na, nb, e, op] of R) { const j = point(s), v = s.v, o = j * ST, A = i * ST; for (let q = 0; q < ST; q++) v[o + q] = v[A + q]; const nx = v[A + 3], ny = v[A + 4], nz = v[A + 5]; v[o] += (ox * a + nx * b) * th; v[o + 1] += (oy * a + ny * b) * th; v[o + 2] += (oz * a + nz * b) * th; v[o + 3] = ox * na + nx * nb; v[o + 4] = oy * na + ny * nb; v[o + 5] = oz * na + nz * nb; v[o + 9] = e; v[o + 11] = op; v[o + 6] += a * th * .4; v[o + 7] += a * th * .4; } }
    for (let q = 0; q < E.length; q += 2) { const a = at.get(E[q]) * nr + base, b = at.get(E[q + 1]) * nr + base; s.t.push(E[q], a, E[q + 1], E[q + 1], a, b); for (let k = 0; k + 1 < nr; k++) s.t.push(a + k, a + k + 1, b + k, b + k, a + k + 1, b + k + 1); }
  }
  /* the cutter's line on the cloth itself: metres along the surface, and no hand cuts straight */
  function* trim(s, line, uneven, seed, K) {
    const e = .003, v = s.v; for (let i = 0; i < s.n; i++) { const o = i * ST, x = v[o], y = v[o + 1], z = v[o + 2]; let f = line(x, y, z, v[o + 6], v[o + 7]); if (Math.abs(f) < .05) { let gx = line(x + e, y, z, v[o + 6], v[o + 7]) - f, gy = line(x, y + e, z, v[o + 6], v[o + 7]) - f, gz = line(x, y, z + e, v[o + 6], v[o + 7]) - f; const d = gx * v[o + 3] + gy * v[o + 4] + gz * v[o + 5]; gx -= d * v[o + 3]; gy -= d * v[o + 4]; gz -= d * v[o + 5]; f /= Math.max(.35, Math.hypot(gx, gy, gz) / e);
      if (uneven) f += uneven * K * ((noise(x * 11 + seed, y * 11, z * 11) - .5) * .010 + (noise(x * 34 + seed, y * 34, z * 34) - .5) * .007 + (noise(x * 90, y * 90, z * 90 + seed) - .5) * .0035); } v[o + 10] = f; if ((i & 63) === 63 && late()) yield; }
  }
  /* how far every point is from the nearest cut edge (only near ones matter) */
  function* edges(s) {
    const v = s.v, E = s.cut, h = .02, cells = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512; if (!E.length) return;
    for (let q = 0; q < E.length; q += 2) { const a = E[q] * ST, k = key(Math.floor(v[a] / h), Math.floor(v[a + 1] / h), Math.floor(v[a + 2] / h)); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(q); } if (late()) yield;
    for (let i = 0; i < s.n; i++) { const o = i * ST; if (v[o + 10] > .045) { v[o + 9] = Math.min(v[o + 9], .03); continue; } const X = Math.floor(v[o] / h), Y = Math.floor(v[o + 1] / h), Z = Math.floor(v[o + 2] / h); let best = .0009; for (let x = X - 1; x <= X + 1; x++) for (let y = Y - 1; y <= Y + 1; y++) for (let z = Z - 1; z <= Z + 1; z++) { const c = cells.get(key(x, y, z)); if (c) for (const q of c) { const a = E[q] * ST, b = E[q + 1] * ST, ex = v[b] - v[a], ey = v[b + 1] - v[a + 1], ez = v[b + 2] - v[a + 2], px = v[o] - v[a], py = v[o + 1] - v[a + 1], pz = v[o + 2] - v[a + 2], t = cl((px * ex + py * ey + pz * ez) / (ex * ex + ey * ey + ez * ez + 1e-12), 0, 1), dx = px - ex * t, dy = py - ey * t, dz = pz - ez * t, d2 = dx * dx + dy * dy + dz * dz; if (d2 < best) best = d2; } } v[o + 9] = Math.min(v[o + 9], best < .0009 ? Math.sqrt(best) : .03); if ((i & 63) === 63 && late()) yield; }
  }
'''
open('/tmp/claude-0/s/205418869059/scratchpad/team/fitted/_head.js','w').write(head+body)
print(len(head+body))
