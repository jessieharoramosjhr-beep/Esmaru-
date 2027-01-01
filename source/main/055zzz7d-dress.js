/* =====================================================================================================================
   055zzz7d GARB16: clothes cut to the body that wears them.
   What: everything the Keilan wear that lies ON the body: chest bands, one-shoulder tops, crossed wraps, shifts, the sash
   wound at the waist with its belt and knot, beads and pendants, wrist cuffs, ankle ties, laced sandals, and the small things
   each person has (Willa's pin, Dara's ferry knot, Toma's clay cuff ...). What hangs free (skirts, capes, shawls, ties,
   pouches) belongs to CLOTH16 (055zzz7c), which also gives both sides one material: hide, suede, plait, leather, bead.
   Why: Jessie, 24 Dec 2026: "make the clothing look like it's actually on their body like how it would look in real life",
   and "I do like how the clothing looks now, so you don't have to completely change it." So: the same garments, colours and
   patterns (docs/CLOTHING.md, ISW117.looks), made the way a hand makes them. The old ones were copies of the old body's own
   skin pushed outward: jagged, full of holes, and cut for somebody else once a person has a body model of their own.
   How: the body is measured where the garment lies, by cutting it with planes: level ones up to the armpits, then a fan of
   them over the shoulders. Hide is stiff, so it spans the hollows between the points that touch (the convex outline of every
   cut), hangs from the chest, is gathered under the sash and blouses over it. Neck, armhole and hem are cut out of that sheet
   along drawn lines, a little unevenly, and get a rim with real thickness, turned under. Each point of the cloth moves with
   the joints of the skin it lies on (four of them), so it bends as she bends.
   On the skin (Jessie, 24 Dec 2026: "it looks like it's floating closely around their bodies instead of interacting with the skin the way real
   fabric would"): the sheet is then let down onto the skin, point by point: it lies on what carries it, hangs slack over the hollows, comes down
   onto the skin at every edge, and a soft shade is laid on the skin beside each edge. Where the body bends together it creases (section 9).
   Research: docs/CLOTHING.md; the close-up sheet docs/concepts/keilan/hide-and-rush-detail.png (whip-stitched hide with the
   hair on, plaited cuffs, cord wound round the ankle, clay and bone beads); the sheet of fifteen (sash and belt). [S] goat and
   sheep hide sewn with gut and thongs, holes made with bone awls (Gobierno de Canarias, GEVIC, in CLOTHING.md). [G] every
   measure in here.
   Frame rules: made once a person, a few milliseconds a frame, nearest first; nothing allocated while drawing; three lists of
   triangles over the same points (near, across a room, far); buffers freed when nobody has seen the person for a minute.
   Switches: S.garb16 === false (or S.cloth16 === false, or any failure): the old clothes are drawn as before.
   ===================================================================================================================== */
const GARB16 = (() => {
  const LS = LEADSKIN16, CM = CLOTH16, TAU = Math.PI * 2, NB = 26, HALF = Math.PI / 2;
  const api = { on: true, err: null, made: 0, draws: 0, tris: 0, ms: 0, worst: 0, last: null, sets: new Map() };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295; };
  function noise(x, y, z) {   /* smooth, 0 to 1 */
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    return mix(mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
  }

  /* everything below is cut into slices: a slice stops when its time for this frame is up */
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
      for (let j = 0; j < n; j++) { C.r[s * n + j] = cR[j] > 0 ? hR[j] - Math.min(.6 * (hR[j] - cR[j]), .005 * B.K) : hR[j]; C.rs[s * n + j] = cR[j]; spanW(B, j, C.w, (s * n + j) * NB); }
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
    { const X = M.tips = [0, 0, 9, 0, 0, 9]; for (let i = 0; i < B.n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], q = x < 0 ? 0 : 3; if (!B.part[i] && y > yB - .05 * K && y < yB + .05 * K && Math.abs(x) > .035 * K && z < X[q + 2]) { X[q] = x; X[q + 1] = y; X[q + 2] = z; } } }   /* the two foremost places of the chest: hide goes over them in one round line */
    M.yB = yB; M.yW = O[1] + .062 * K; let hw = 0; for (let j = 0; j < NA; j++) hw = Math.max(hw, Math.abs(C.r[(NS - 1) * NA + j] * SI[j])); M.hw = hw; M.shX = ox; M.full = cl((M.zc - Math.min(M.tips[2], M.tips[5])) / K / .045 - 3, 0, 1);      /* 0 to 1: full breasts, that stand up past the armpit and out past the ribs: the cloth in front has to reach further round, and the armhole is not cut out of them */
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

  /* ================= 1b. on the skin =================
     Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of
     interacting with the skin the way real fabric would". Every point of cloth asks which place of the skin is nearest to it. Where the body carries
     the cloth it lies on it; over a hollow it hangs slack, the deeper the more (never an even gap); every edge comes down onto the skin; and it moves
     with exactly the skin it lies on. HIT: 0 signed distance, 1-3 the place, 4-6 the way out of the skin, 7 triangle, 8-10 how much of each corner */
  const HIT = new Float64Array(11), GH = .018;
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
    for (let R = 0; R <= 5; R++) { if (R > 0 && (R - 1) * GH > Math.sqrt(best)) break;
      for (let i = gx - R; i <= gx + R; i++) { if (i < 0 || i >= d[0]) continue; const ei = i === gx - R || i === gx + R, bx = i > gx ? lo[0] + i * GH - x : i < gx ? x - lo[0] - (i + 1) * GH : 0; if (bx * bx > best) continue; for (let j = gy - R; j <= gy + R; j++) { if (j < 0 || j >= d[1]) continue; const ej = ei || j === gy - R || j === gy + R, by = j > gy ? lo[1] + j * GH - y : j < gy ? y - lo[1] - (j + 1) * GH : 0, bxy = bx * bx + by * by; if (bxy > best) continue; for (let k = gz - R; k <= gz + R; k += ej || R === 0 ? 1 : 2 * R) { if (k < 0 || k >= d[2]) continue; const bz = k > gz ? lo[2] + k * GH - z : k < gz ? z - lo[2] - (k + 1) * GH : 0; if (bxy + bz * bz > best) continue; const c0 = (i * d[1] + j) * d[2] + k;
        for (let q = st[c0]; q < st[c0 + 1]; q++) { const t = it[q]; if (seen[t] === me) continue; seen[t] = me; const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[c] - ax, vy = P[c + 1] - ay, vz = P[c + 2] - az;
          let mx = (uy * vz - uz * vy) * sg, my = (uz * vx - ux * vz) * sg, mz = (ux * vy - uy * vx) * sg; const ml = Math.hypot(mx, my, mz); if (ml < 1e-12) continue; mx /= ml; my /= ml; mz /= ml; if (mx * nx + my * ny + mz * nz < .1) continue;
          const px = x - ax, py = y - ay, pz = z - az, d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz, uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, D = uu * vv - uv * uv; let v = (vv * d1 - uv * d2) / D, w = (uu * d2 - uv * d1) / D;
          if (v < 0 || w < 0 || v + w > 1) { const v1 = cl(d1 / uu, 0, 1), w2 = cl(d2 / vv, 0, 1), f = cl(((px - ux) * (vx - ux) + (py - uy) * (vy - uy) + (pz - uz) * (vz - uz)) / (uu + vv - 2 * uv), 0, 1); let m = 1e9; for (let e = 0; e < 3; e++) { const V = e === 0 ? v1 : e === 1 ? 0 : 1 - f, W = e === 0 ? 0 : e === 1 ? w2 : f, X = px - ux * V - vx * W, Y = py - uy * V - vy * W, Z = pz - uz * V - vz * W, q2 = X * X + Y * Y + Z * Z; if (q2 < m) { m = q2; v = V; w = W; } } }
          const X = px - ux * v - vx * w, Y = py - uy * v - vy * w, Z = pz - uz * v - vz * w, q2 = X * X + Y * Y + Z * Z; if (q2 < best) { best = q2; got = true; HIT[0] = X * mx + Y * my + Z * mz < 0 ? -1 : 1; HIT[1] = x - X; HIT[2] = y - Y; HIT[3] = z - Z; HIT[4] = mx; HIT[5] = my; HIT[6] = mz; HIT[7] = t; HIT[8] = 1 - v - w; HIT[9] = v; HIT[10] = w; } } } } } }
    if (got) HIT[0] *= Math.sqrt(best); return got;
  }
  function hitW(B, k, D, o) { for (let q = 0; q < 3; q++) { const v = B.T[HIT[7] + q] * 4, b = HIT[8 + q] * k / 255; for (let m = 0; m < 4; m++) { const w = B.W[v + m]; if (w) D[o + B.J[v + m]] += w * b; } } }
  /* a top is held by the shoulders and the trunk: under the arm it rides up a little with the arm (most: how much), it is not carried off by it */
  const ARM = [3, 4, 5, 6, 18, 19, 20, 21];
  function calm(D, o, most) { let a = 0, t = 0; for (let b = 0; b < NB; b++) { const w = D[o + b]; if (w) if (LIMB[b] === 1 || LIMB[b] === 2) a += w; else t += w; } if (a <= most * (a + t)) return; if (t < .02) { D[o + 2] += a * (1 - most); for (const b of ARM) D[o + b] *= most; return; } const k = most * t / (1 - most) / a, g = (a - a * k) / t; for (let b = 0; b < NB; b++) D[o + b] *= LIMB[b] === 1 || LIMB[b] === 2 ? k : 1 + g; }
  const skinG = function* (M) { if (M.G) return M.G; const B = M.B, on = new Set(B.L[0]), T = B.T, arm = i => B.part[i] === 1 || B.part[i] === 2; for (const t of B.L[5]) if (arm(T[t * 3]) + arm(T[t * 3 + 1]) + arm(T[t * 3 + 2]) < 2 || B.P[T[t * 3] * 3 + 1] > M.O[10] - .012 * M.K) on.add(t);   /* of the arm only the top of the shoulder */
    return M.G = yield* ground(B, [...on], M.O[22] - .17 * M.K); };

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
  /* soften: places by `it` rounds, only outward and only along the way out, so free edges stay where they are; weights by `iw` rounds */
  function* soften(s, it, iw) {
    const { d, l } = around(s), v = s.v, n = s.n, T = new Float32Array(n * NB), H = new Float32Array(n); if (late()) yield;
    for (let r = 0; r < it; r++) {
      for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const m = d[i + 1] - d[i]; if (!m) { T[i] = 0; continue; } for (let q = d[i]; q < d[i + 1]; q++) { const b = l[q] * ST; x += v[b]; y += v[b + 1]; z += v[b + 2]; } const o = i * ST; T[i] = ((x / m - v[o]) * v[o + 3] + (y / m - v[o + 1]) * v[o + 4] + (z / m - v[o + 2]) * v[o + 5]) * .7; }
      for (let i = 0; i < n; i++) { const o = i * ST, k = Math.max(-H[i], T[i]); H[i] += k; v[o] += v[o + 3] * k; v[o + 1] += v[o + 4] * k; v[o + 2] += v[o + 5] * k; }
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
    /* a knife runs on: take the corners out of the cut line */
    const E = s.cut, v = s.v, at = new Map(), L = []; for (let q = 0; q < E.length; q++) { let k = at.get(E[q]); if (k === undefined) { at.set(E[q], k = L.length); L.push([E[q], 0, 0, 0, 0]); } const b = E[q ^ 1] * ST, l = L[k]; l[1] += v[b]; l[2] += v[b + 1]; l[3] += v[b + 2]; l[4]++; }
    for (let r = 0; r < 3; r++) { if (r) { for (const l of L) l[1] = l[2] = l[3] = 0; for (let q = 0; q < E.length; q++) { const l = L[at.get(E[q])], b = E[q ^ 1] * ST; l[1] += v[b]; l[2] += v[b + 1]; l[3] += v[b + 2]; } }
      for (const l of L) if (l[4] === 2) { const o = l[0] * ST, x = l[1] / 2 - v[o], y = l[2] / 2 - v[o + 1], z = l[3] / 2 - v[o + 2], d = x * v[o + 3] + y * v[o + 4] + z * v[o + 5]; l[5] = v[o] + (x - d * v[o + 3]) * .5; l[6] = v[o + 1] + (y - d * v[o + 4]) * .5; l[7] = v[o + 2] + (z - d * v[o + 5]) * .5; } for (const l of L) if (l[4] === 2) { const o = l[0] * ST; v[o] = l[5]; v[o + 1] = l[6]; v[o + 2] = l[7]; } }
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
  /* the cutter's line on the cloth itself: metres along the surface, and no hand cuts straight. band: only a strip along that line; clip: and only where this is positive */
  function* trim(s, q, uneven, seed, K) {
    const e = .003, v = s.v, line = q.line, B = q.band, clip = q.clip; for (let i = 0; i < s.n; i++) { const o = i * ST, x = v[o], y = v[o + 1], z = v[o + 2], w = v[o + 8]; let f = line(x, y, z, w); if (Math.abs(f) < .06) { let gx = line(x + e, y, z, w) - f, gy = line(x, y + e, z, w) - f, gz = line(x, y, z + e, w) - f; const d = gx * v[o + 3] + gy * v[o + 4] + gz * v[o + 5]; gx -= d * v[o + 3]; gy -= d * v[o + 4]; gz -= d * v[o + 5]; f /= Math.max(.35, Math.hypot(gx, gy, gz) / e);
      if (uneven) f += uneven * K * ((noise(x * 11 + seed, y * 11, z * 11) - .5) * .010 + (noise(x * 31 + seed, y * 31, z * 31) - .5) * .006); }
      if (B) f = Math.min(f + B[0], B[1] - f); if (clip) f = Math.min(f, clip(x, y, z, w)); v[o + 10] = f; if ((i & 63) === 63 && late()) yield; }
  }
  /* how far every point is from the nearest cut edge (only near ones matter) */
  function* edges(s) {
    const v = s.v, E = s.cut, h = .02, cells = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512; if (!E.length) return;
    for (let q = 0; q < E.length; q += 2) { const a = E[q] * ST, k = key(Math.floor(v[a] / h), Math.floor(v[a + 1] / h), Math.floor(v[a + 2] / h)); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(q); } if (late()) yield;
    for (let i = 0; i < s.n; i++) { const o = i * ST; if (v[o + 10] > .045) { v[o + 9] = Math.min(v[o + 9], .03); continue; } const X = Math.floor(v[o] / h), Y = Math.floor(v[o + 1] / h), Z = Math.floor(v[o + 2] / h); let best = .0009; for (let x = X - 1; x <= X + 1; x++) for (let y = Y - 1; y <= Y + 1; y++) for (let z = Z - 1; z <= Z + 1; z++) { const c = cells.get(key(x, y, z)); if (c) for (const q of c) { const a = E[q] * ST, b = E[q + 1] * ST, ex = v[b] - v[a], ey = v[b + 1] - v[a + 1], ez = v[b + 2] - v[a + 2], px = v[o] - v[a], py = v[o + 1] - v[a + 1], pz = v[o + 2] - v[a + 2], t = cl((px * ex + py * ey + pz * ez) / (ex * ex + ey * ey + ez * ez + 1e-12), 0, 1), dx = px - ex * t, dy = py - ey * t, dz = pz - ez * t, d2 = dx * dx + dy * dy + dz * dz; if (d2 < best) best = d2; } } v[o + 9] = Math.min(v[o + 9], best < .0009 ? Math.sqrt(best) : .03); if ((i & 63) === 63 && late()) yield; }
  }

  /* let a sheet down onto the skin. edge(x, y, z): metres to the nearest edge that has to lie on the skin; loose(y): 1 where it hangs free.
     s.gap keeps how far each point ended up from the skin, s.rim how near such an edge it is (0 on it, 1 well inside) */
  const slack = (d, K) => d <= .0014 * K ? Math.max(0, d) * .5 : .0007 * K + .034 * K * (1 - Math.exp(-(d - .0014 * K) / (.045 * K)));
  function* settle(M, s, G, edge, loose) {
    const v = s.v, n = s.n, K = M.K, gap = s.gap = new Float32Array(n), d0 = s.d0 = new Float32Array(n), rimAt = s.rim = new Float32Array(n).fill(1), T = new Float32Array(n * 3), { d, l } = around(s), e = .003; if (late()) yield;
    if (edge) for (let i = 0; i < n; i++) { const o = i * ST, x = v[o], y = v[o + 1], z = v[o + 2], f = edge(x, y, z, 9); rimAt[i] = f > .09 ? 1 : sst(.004 * K, .042 * K, f / Math.max(.5, Math.hypot(edge(x + e, y, z, 9) - f, edge(x, y + e, z, 9) - f) / e)); if ((i & 255) === 255 && late()) yield; }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) { const o = i * ST, L = loose ? loose(v[o + 1]) : 0; if (L > .98 || d[i + 1] === d[i]) { gap[i] = L > .98 ? .02 * K : 0; continue; } if (!near(G, v[o], v[o + 1], v[o + 2], v[o + 3], v[o + 4], v[o + 5], .085)) { gap[i] = .01 * K; continue; }
        const D = HIT[0], r = rimAt[i]; if (!pass) d0[i] = D; let chest = 0; if (HIT[3] < M.zc && !s.limb) for (let e = 0; e < 6; e += 3) { const X = v[o] - M.tips[e], Y = v[o + 1] - M.tips[e + 1]; chest = Math.max(chest, 1 - sst(.030 * K, .095 * K, Math.hypot(X, Y))); } const t = mix(pass ? mix(Math.min(D, slack(D, K) * 1.6), D, chest) : mix(slack(D, K), D, chest) * r, D, L), q0 = Math.max(.0003 * K + .0032 * K * chest * chest * r, pass ? Math.min(t, .0003 * K + (.030 + .05 * chest) * K * r) : t), a = D > .0004 ? 1 / D : 0;
        const dx = a ? (v[o] - HIT[1]) * a : HIT[4], dy = a ? (v[o + 1] - HIT[2]) * a : HIT[5], dz = a ? (v[o + 2] - HIT[3]) * a : HIT[6]; const q = q0; { let x = HIT[1] + dx * q - v[o], y = HIT[2] + dy * q - v[o + 1], z = HIT[3] + dz * q - v[o + 2]; if (!pass) { const nx = v[o + 3], ny = v[o + 4], nz = v[o + 5], m = (x * nx + y * ny + z * nz) * .75; x = x * .25 + nx * m; y = y * .25 + ny * m; z = z * .25 + nz * m; } v[o] += x; v[o + 1] += y; v[o + 2] += z; } gap[i] = q;
        if (pass) { for (let b = 0; b < NB; b++) v[o + WT + b] *= L; hitW(M.B, 1 - L, v, o + WT); const h = sst(M.yA + .02 * K, M.O[10] - .01 * K, v[o + 1]); if (h < 1) calm(v, o + WT, .12 + .88 * h); } if ((i & 31) === 31 && late()) yield; }
      if (pass) break;
      for (let r = 0; r < 3; r++) { for (let i = 0; i < n; i++) { const m = d[i + 1] - d[i], o = i * ST; if (!m) continue; let x = 0, y = 0, z = 0; for (let q = d[i]; q < d[i + 1]; q++) { const b = l[q] * ST; x += v[b]; y += v[b + 1]; z += v[b + 2]; } const k = .5 * sst(.002 * K, .007 * K, gap[i]) + .12, ax = x / m - v[o], ay = y / m - v[o + 1], az = z / m - v[o + 2], open = m < 9 ? 0 : k; T[i * 3] = ax * open; T[i * 3 + 1] = ay * open; T[i * 3 + 2] = az * open; } for (let i = 0; i < n; i++) { const o = i * ST; v[o] += T[i * 3]; v[o + 1] += T[i * 3 + 1]; v[o + 2] += T[i * 3 + 2]; } if (late()) yield; }
      normals(s); if (late()) yield;
    }
    normals(s); if (late()) yield;
    /* no crumples: a point that turns away from all its neighbours goes to their middle */
    for (let r = 0; r < 6; r++) { let any = 0; for (let i = 0; i < n; i++) { const m = d[i + 1] - d[i], o = i * ST; if (!m) continue; let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0; for (let q = d[i]; q < d[i + 1]; q++) { const e = l[q] * ST; x += v[e]; y += v[e + 1]; z += v[e + 2]; a += v[e + 3]; b += v[e + 4]; c += v[e + 5]; } const g = (a * v[o + 3] + b * v[o + 4] + c * v[o + 5]) / (Math.hypot(a, b, c) || 1), w = Math.hypot(a, b, c) / m; T[i * 3] = 9; if (g > .86 && w > .80) continue; any = 1; T[i * 3] = x / m; T[i * 3 + 1] = y / m; T[i * 3 + 2] = z / m; } if (!any) break; for (let i = 0; i < n; i++) if (T[i * 3] < 8) { const o = i * ST; for (let c = 0; c < 3; c++) v[o + c] = mix(v[o + c], T[i * 3 + c], .8); } normals(s); if (late()) yield; }
  }
  /* the shade where cloth meets skin: a soft dark strip on the skin beside an edge. L: a line with places, ways out and (d) ways off the edge; list: [how far off the edge, how dark] */
  const SHADE = [[-.0050, .75], [.0010, .80], [.0045, .42], [.0100, .15], [.0170, 0]];
  function* strip(M, s, L, G, mat, list, high) {
    const n = L.n, m = list.length, base = s.n, K = M.K, was = new Uint8Array(n * m); for (let e = 0; e < 4; e++) for (let c = 0; c < 3; c++) { let q = L.d[c]; for (let i = 1; i + 1 < n; i++) { const o = i * 3 + c, x = L.d[o]; L.d[o] = x * .5 + (q + L.d[o + 3]) * .25; q = x; } }
    for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { const p = point(s), o = p * ST, v = s.v, f = list[j][0] * K, x = L.p[i * 3] + L.d[i * 3] * f, y = L.p[i * 3 + 1] + L.d[i * 3 + 1] * f, z = L.p[i * 3 + 2] + L.d[i * 3 + 2] * f, nx = L.m[i * 3], ny = L.m[i * 3 + 1], nz = L.m[i * 3 + 2]; v[o + 8] = v[o + 9] = 9; v[o + 12] = mat;
        if (G) { if (!near(G, x, y, z, nx, ny, nz, .020)) continue; for (let c = 0; c < 3; c++) { v[o + c] = HIT[1 + c] + HIT[4 + c] * .0007 * K; v[o + 3 + c] = HIT[4 + c]; } hitW(M.B, 1, v, o + WT); let a = 0; for (const b of ARM) a += v[o + WT + b]; if (v[o + 1] < M.O[10] - .02 * K && a > .22 && j) continue; v[o + 11] = list[j][1] * (1 - sst(.004 * K, .016 * K, HIT[0])) * (v[o + 1] < M.O[10] - .02 * K ? 1 - sst(.08, .22, a) : 1); } else { v[o] = x + nx * high; v[o + 1] = y + ny * high; v[o + 2] = z + nz * high; v[o + 3] = nx; v[o + 4] = ny; v[o + 5] = nz; for (let b = 0; b < NB; b++) v[o + WT + b] = L.w[i * NB + b]; v[o + 11] = list[j][1]; }
        was[i * m + j] = 1; } if (late()) yield; }
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < m; j++) { const a = i * m + j, b = a + m; if (was[a] && was[b] && was[a + 1] && was[b + 1]) s.t.push(base + a, base + a + 1, base + b, base + b, base + a + 1, base + b + 1); }
  }
  /* runs that follow one another touch, so that the shade has no gaps */
  function joined(R) { for (const a of R) { const e = (a.n - 1) * 3; let b = null, m = .014 * .014; for (const q of R) { if (q === a) continue; const x = q.p[0] - a.p[e], y = q.p[1] - a.p[e + 1], z = q.p[2] - a.p[e + 2], d = x * x + y * y + z * z; if (d < m) { m = d; b = q; } } if (b) for (let c = 0; c < 3; c++) { a.p[e + c] = b.p[c]; a.m[e + c] = b.m[c]; a.d[e + c] = b.d[c] = (a.d[e + c] + b.d[c]) / 2; } else { const x = a.p[0] - a.p[e], y = a.p[1] - a.p[e + 1], z = a.p[2] - a.p[e + 2]; if (x * x + y * y + z * z < m) for (let c = 0; c < 3; c++) { a.p[e + c] = a.p[c]; a.m[e + c] = a.m[c]; a.d[e + c] = a.d[c] = (a.d[e + c] + a.d[c]) / 2; } } } return R; }
  /* the ways off to one side of a line (for strips beside a strap or a cord): both sides at once */
  function sides(L) { const n = L.n, P = L.p; L.d = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, o = i * 3, tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], x = ty * L.m[o + 2] - tz * L.m[o + 1], y = tz * L.m[o] - tx * L.m[o + 2], z = tx * L.m[o + 1] - ty * L.m[o], l = Math.hypot(x, y, z) || 1; L.d[o] = x / l; L.d[o + 1] = y / l; L.d[o + 2] = z / l; } return L; }
  const beside = (hw, w, k) => [[-hw - w, 0], [-hw - w * .4, .4 * k], [-hw, k], [hw, k], [hw + w * .4, .4 * k], [hw + w, 0]];

  /* ================= 3. tops: one sheet over trunk and shoulders ================= */
  /* q: y0 where it starts, zone(x, y, z) metres inside the part that is wanted, sash: gathered under one, blouse: how far it falls over it, ease, fold(x, y, z, along, down) */
  const NF = 29, NQ = 10, cA = new Float32Array(NF), cE = new Float32Array(NF), cU = new Float32Array(400), cH = new Float32Array(400), cN = new Int16Array(400), cM = new Int16Array(400);
  function* coat(M, q) {
    const K = M.K, C = M.C, yA = M.yA, zc = M.zc, dg = .0125 * K, RT = Math.max(3, Math.round((yA - q.y0) / dg) + 1), R = RT * 2 + NK - 1, s = sheet(NF * R + NQ * 2 * RT + 900), Xa = (.87 + .10 * M.full) * M.hw, fan = (q.wide || 1.03) * M.shX / Xa, xOf = g => chR(C, yA, g) * Math.sin(g / NA * TAU);
    /* the columns: evenly across chest and back at the armpits, and between them down the sides */
    const gf = new Float32Array(NF), gb = new Float32Array(NF);
    for (let c = 0; c < NF; c++) { const x = Xa * (2 * c / (NF - 1) - 1); let st = x < 0 ? 1 : -1, g = NA / 2; for (let i = 0; i < NA; i++) { g = NA / 2 + st * i * .25; if (Math.abs(xOf(g)) >= Math.abs(x)) break; } gf[c] = g; st = -st; for (let i = 0; i < NA; i++) { g = st * i * .25; if (Math.abs(xOf(g)) >= Math.abs(x)) break; } gb[c] = g; }
    const yr = r => q.y0 + (yA - q.y0) * r / (RT - 1), alive = new Uint8Array(NF * R), id = (c, r) => r * NF + c, zone = q.zone, mg = -.022 * K, v = s.v;
    const put = (i, g, y, r) => { const o = i * ST, a = g / NA * TAU; s.v[o] = Math.sin(a) * r; s.v[o + 1] = y; s.v[o + 2] = zc + Math.cos(a) * r; };
    s.n = NF * R; const pd = new Float32Array(NF), py = new Float32Array(NF);
    for (let r = 0; r < R; r++) { for (let c = 0; c < NF; c++) {
      const i = id(c, r), o = i * ST;
      if (r < RT || r >= RT + NK - 1) { const g = r < RT ? gf[c] : gb[c], y = yr(r < RT ? r : R - 1 - r); put(i, g, y, chR(C, y, g)); chW(C, y, g, v, o + WT); alive[i] = 1; }
      else { const k = r - RT + 1, a = Math.PI * k / NK, sa = Math.sin(a), x = Xa * (2 * c / (NF - 1) - 1) * (1 + (fan - 1) * Math.pow(sa, 1.4)), ra = fanR(M, x, k); v[o] = x; v[o + 1] = yA + sa * ra; v[o + 2] = zc - Math.cos(a) * ra; fanW(M, x, k, v, o + WT); alive[i] = ra > 0 ? 1 : 0;
        /* behind a full breast the skin falls below the armpit again and these half planes find nothing: the cloth goes on from the breast to the arm in one line, as cloth does */
        if (ra > 0) { if (k < NK / 2) { pd[c] = zc - v[o + 2]; py[c] = v[o + 1] - yA; } } else if (M.full > 0 && k < NK / 2 && pd[c] > .06 * K) { const h = .006 * K, sl = (py[c] - h) / pd[c], u = sa - sl * Math.cos(a), rb = u > 1e-3 ? Math.min(h / u, pd[c]) : pd[c]; v[o + 1] = yA + sa * rb; v[o + 2] = zc - Math.cos(a) * rb; const from = id(c, r - 1) * ST; for (let b = WT; b < ST; b++) v[o + b] = v[from + b]; alive[i] = 1; } }
      if (alive[i]) { const x = v[o], y = v[o + 1], z = v[o + 2], f = zone(x, y, z, 9), e = .003; if (f < mg && f / Math.max(.5, Math.hypot(zone(x + e, y, z, 9) - f, zone(x, y + e, z, 9) - f) / e) < mg) alive[i] = 0; }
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
          if (r < RT || r >= RT + NK - 1) { f = Math.abs(cH[B] - cH[A]) < 1e-6 ? 0 : cl((cH[r] - cH[A]) / (cH[B] - cH[A]), 0, 1); const e = mix(cU[A], cU[B], f), front = r < RT, k = front ? cf : cb, was = Math.hypot(v[o], v[o + 2] - zc), rad = k > .2   /* a column at the very side of the ribs looks sideways: what it lacks in depth, divided by almost nothing, was a metre (seen on bodies made in the creator) */ ? Math.min(Math.max(front ? e / k : -e / k, 0), was + .05 * K) : 0, a = (front ? gf[c] : gb[c]) / NA * TAU; if (rad > was) { v[o] = Math.sin(a) * rad; v[o + 2] = zc + Math.cos(a) * rad; } }
          else { const a = Math.PI * (r - RT + 1) / NK, sa = Math.sin(a), ca = Math.cos(a), c1 = ca * cH[A] - sa * cU[A], c2 = ca * cH[B] - sa * cU[B]; f = cl(c1 / ((c1 - c2) || 1e-9), 0, 1); v[o + 1] = yA + mix(cH[A], cH[B], f); v[o + 2] = zc - mix(cU[A], cU[B], f); }
          for (let b = WT; b < ST; b++) v[o + b] = mix(v[oa + b], v[ob + b], f); } }
        r0 = r1 + 1; } if (late()) yield; }
    /* the sides, between the outermost columns of chest and back */
    const side = [[], []], live = i => i < alive.length ? alive[i] : 1; for (let d = 0; d < 2; d++) for (let r = 0; r < RT; r++) { side[d].push(s.n); const fc = d ? NF - 1 : 0, g0 = gf[fc], g1 = d ? gb[fc] : gb[fc] + NA, y = yr(r), i0 = id(fc, r) * ST, i1 = id(fc, R - 1 - r) * ST, r0 = Math.hypot(s.v[i0], s.v[i0 + 2] - zc) - chR(C, y, g0), r1 = Math.hypot(s.v[i1], s.v[i1 + 2] - zc) - chR(C, y, g1); for (let c = 1; c <= NQ; c++) { const f = c / (NQ + 1), g = mix(g0, g1, f), i = point(s); put(i, g, y, chR(C, y, g) + mix(r0, r1, f)); chW(C, y, g, s.v, i * ST + WT); } if (late()) yield; }
    const quad = (a, b, c, d) => { if (live(a) && live(b) && live(c) && live(d)) s.t.push(a, c, b, b, c, d); };   /* a b lower, c d upper; seen from outside, right to left */
    for (let r = 0; r + 1 < R; r++) for (let c = 0; c + 1 < NF; c++) quad(id(c, r), id(c + 1, r), id(c, r + 1), id(c + 1, r + 1));
    for (let d = 0; d < 2; d++) for (let r = 0; r + 1 < RT; r++) { const fc = d ? NF - 1 : 0, A = c => c === 0 ? id(fc, r) : c > NQ ? id(fc, R - 1 - r) : side[d][r] + c - 1, B = c => c === 0 ? id(fc, r + 1) : c > NQ ? id(fc, R - 2 - r) : side[d][r + 1] + c - 1; for (let c = 0; c <= NQ; c++) if (d) quad(A(c), A(c + 1), B(c), B(c + 1)); else quad(A(c + 1), A(c), B(c + 1), B(c)); }
    /* a gusset at the front and the back of each armpit, where chest and back part above the level of the armpits: only for what comes up to the arm (the close piece under a shawl worn alone) */
    if (q.gusset) for (let d = 0; d < 2; d++) { const fc = d ? NF - 1 : 0, S0 = j => j === 0 ? id(fc, RT - 1) : j > NQ ? id(fc, R - RT) : side[d][RT - 1] + j - 1, turn = (a, b, c, e) => d ? quad(a, b, c, e) : quad(b, a, e, c);
      for (let k = 0; k < 4; k++) { turn(S0(k), S0(k + 1), id(fc, RT - 1 + k), id(fc, RT + k)); turn(S0(NQ - k), S0(NQ + 1 - k), id(fc, R - RT - k - 1), id(fc, R - RT - k)); } }
    if (late()) yield;
    /* metres along and down, and how far to the seam that joins front and back over the shoulders and down the sides */
    const V = s.v; for (let c = 0; c < NF; c++) { const x = Xa * (2 * c / (NF - 1) - 1) * 1.12; for (let e = 0; e < 2; e++) { const a = RT + NK / 2 - 1, b = e ? R : -1, st = e ? 1 : -1, sg = e ? -1 : 1; let l = 0; for (let r = a; r !== b; r += st) { const o = id(c, r) * ST; if (r !== a) { const p = id(c, r - st) * ST; l += Math.hypot(V[o] - V[p], V[o + 1] - V[p + 1], V[o + 2] - V[p + 2]); } V[o + 6] = x; V[o + 7] = l; V[o + 8] = l * sg; } } }
    const L = new Float32Array(NQ + 2);
    for (let d = 0; d < 2; d++) for (let r = 0; r < RT; r++) { const fc = d ? NF - 1 : 0, sg = d ? 1 : -1; let l = 0, p = id(fc, r) * ST; for (let c = 1; c <= NQ + 1; c++) { const o = (c > NQ ? id(fc, R - 1 - r) : side[d][r] + c - 1) * ST; l += Math.hypot(V[o] - V[p], V[o + 1] - V[p + 1], V[o + 2] - V[p + 2]); L[c] = l; p = o; }
      const m0 = V[id(fc, r) * ST + 7], m1 = V[id(fc, R - 1 - r) * ST + 7], x0 = V[id(fc, r) * ST + 6]; for (let c = 1; c <= NQ; c++) { const o = (side[d][r] + c - 1) * ST; V[o + 6] = x0 + sg * Math.min(L[c], l - L[c]); V[o + 7] = mix(m0, m1, L[c] / l); V[o + 8] = l / 2 - L[c]; }
      for (let c = 0; c < NF; c++) for (let e = 0; e < 2; e++) { const o = id(c, e ? R - 1 - r : r) * ST, w = l / 2 + Math.abs(V[o + 6] - x0); if (w < Math.abs(V[o + 8])) V[o + 8] = e ? -w : w; } }
    normals(s); if (late()) yield; yield* soften(s, 9, 0); normals(s); if (late()) yield; yield* soften(s, 9, 0); normals(s); if (late()) yield;
    yield* settle(M, s, yield* skinG(M), q.skin || zone, q.kid ? y => 1 - sst(M.O[22] - .10 * K, M.O[22] + .02 * K, y) : null); if (late()) yield; yield* soften(s, 0, 1);
    /* off the skin by the ease, gathered at the sash, falling a little over it, in folds */
    const yT = M.yW + .043 * K, sd = q.seed || 0; for (let i = 0; i < s.n; i++) { const o = i * ST, y = V[o + 1]; const lo = sst(.0010 * K, .0070 * K, s.gap[i]), rm = s.rim[i]; let k = q.ease; if (q.fold) k = Math.max(0, k + q.fold(V[o], y, V[o + 2], V[o + 6], V[o + 7]) * (.16 + 1.05 * lo)) * rm;
      if (q.kid) { const t = (y - M.yW) / K, c = Math.exp(-t * t * 2600), g = Math.exp(-Math.abs(t) * 11); k = (k + (q.blouse * K * g + Math.max(0, -t) * .07 * K)) * (1 - c) + .0004 * c + g * (noise(V[o + 6] * 40 + sd, y * 4, sd) - .4) * .008 * K; for (const j of [7, 9]) { V[o + WT + j] += V[o + WT + j + 1]; V[o + WT + j + 1] = 0; } }
      else if (q.sash) { const t = (y - yT) / K, g = 1 - sst(.0, .13, t), up = sst(-.012, .016, t); k = k * up + .0002 * (1 - up) + up * g * (noise(V[o + 6] * 34 + sd, y * 5, sd) - .42) * .011 * K + (q.blouse || 0) * K * rm * up * (1 - sst(.022, .085, t)) * (.7 + .6 * noise(V[o + 6] * 13 + sd, 3, sd)); }
      V[o] += V[o + 3] * k; V[o + 1] += V[o + 4] * k; V[o + 2] += V[o + 5] * k; V[o + 9] = 9; V[o + 11] = 1; if ((i & 127) === 127 && late()) yield; }
    normals(s); if (late()) yield; return s;
  }
  /* one cut piece of a sheet. line(x, y, z, along, down) the cutter's line, lift: how far above the sheet it lies, mat, thick, seam(x, y, z, along, down), uneven */
  function* piece(M, s0, q) {
    const s = { v: s0.v.slice(0, (s0.n + 800) * ST), n: s0.n, t: s0.t.slice(), cut: [], weld: [], fine: 1, base: s0, thick: q.thick, lift: q.lift || 0 }, v = s.v, K = M.K, sd = q.seed || 0, th = q.thick; if (late()) yield;
    yield* trim(s, q, q.uneven == null ? 1 : q.uneven, q.cut || sd, K); if (late()) yield; const yT = q.free ? -9 : M.yW + .038 * K;
    for (let i = 0; i < s0.n; i++) { const o = i * ST, f = v[o + 10]; if (f < -.03) continue; const e = 1 - sst(0, .022, f), k0 = (q.lift || 0) + th + e * (q.free ? .0004 : .0001) + e * (q.free ? .0032 : .0009) * Math.pow(noise(v[o] * 21 + sd, v[o + 1] * 21, v[o + 2] * 21), 2) * (q.curl == null ? 1 : q.curl), k = k0 * mix(.30, 1, sst(yT - .016 * K, yT + .010 * K, v[o + 1])); v[o] += v[o + 3] * k; v[o + 1] += v[o + 4] * k; v[o + 2] += v[o + 5] * k; if (q.seam) { const d = q.seam(v[o], v[o + 1], v[o + 2], v[o + 6], v[o + 7]); if (q.only || Math.abs(d) < Math.abs(v[o + 8])) v[o + 8] = d; } if (q.along) { const a = q.along; const x = v[o + 6], y = v[o + 7]; v[o + 6] = x * a[0] + y * a[1]; v[o + 7] = y * a[0] - x * a[1]; } v[o + 12] = q.mat; if (!q.free) v[o + 11] *= .52 + .48 * sst(M.yW + .040 * K, M.yW + .058 * K, v[o + 1]); if ((i & 255) === 255 && late()) yield; }
    cutOut(s); if (late()) yield; yield* edges(s); rim(s, th, q.under || .006 * K); if (late()) yield; return s;
  }

  /* the cut edges of a piece as lines: every run of edge for which pick(x, y, z, seam) > 0, evenly spaced and a little smoothed. Each gives places, ways out of the cloth, ways off its edge, weights */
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
      let nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2]; const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const sx = ny * tz - nz * ty, sy = nz * tx - nx * tz, sz = nx * ty - ny * tx, e = Math.min(i, n - 1 - i), k = (q.taper && e < q.taper ? .35 + .65 * e / q.taper : 1) * (q.thin ? 1 - q.thin * i / (n - 1) : 1), wv = q.wave ? 1 + q.wave * (noise(run * 60, base, 1) - .5) : 1, hw = q.hw * k * wv, th = (q.round ? q.hw * k * wv : q.th * (.6 + .4 * k));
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
  /* a line over the shoulder on a sheet of cloth: x(a) for a turning from level in front (0) over the top to level behind (pi) */
  function overShoulder(M, s, x, a0, a1, n, off) {
    const L = path(n), v = s.v, t = s.t, yA = M.yA, zc = M.zc; let k = 0; const list = []; for (let q = 0; q < t.length; q += 3) { const a = v[t[q] * ST + 1], b = v[t[q + 1] * ST + 1], c = v[t[q + 2] * ST + 1]; if (Math.max(a, b, c) > yA - .03 * M.K) list.push(q); }
    for (let i = 0; i < n; i++) { const an = mix(a0, a1, i / (n - 1)), X = x(cl(an, 0, Math.PI)), dy = Math.sin(an), dz = -Math.cos(an); let best = 0, bt = -1, b1 = 0, b2 = 0;
      for (const q of list) { const A = t[q] * ST, B = t[q + 1] * ST, C = t[q + 2] * ST, ax = v[A] - X; if ((ax > 0 && v[B] > X && v[C] > X) || (ax < 0 && v[B] < X && v[C] < X)) continue; const ex = v[B] - v[A], ey = v[B + 1] - v[A + 1], ez = v[B + 2] - v[A + 2], fx = v[C] - v[A], fy = v[C + 1] - v[A + 1], fz = v[C + 2] - v[A + 2], px = dy * fz - dz * fy, py = dz * fx, pz = -dy * fx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-12) continue; const sx = -ax, sy = yA - v[A + 1], sz = zc - v[A + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < -1e-4 || u > 1.0001) continue; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, w = (dy * qy + dz * qz) / det; if (w < -1e-4 || u + w > 1.0001) continue; const r = (fx * qx + fy * qy + fz * qz) / det; if (r > best) { best = r; bt = q; b1 = u; b2 = w; } }
      if (bt < 0) continue; const A = t[bt] * ST, B = t[bt + 1] * ST, C = t[bt + 2] * ST, b0 = 1 - b1 - b2; for (let c = 0; c < 3; c++) { const m = v[A + 3 + c] * b0 + v[B + 3 + c] * b1 + v[C + 3 + c] * b2; L.m[k * 3 + c] = m; L.p[k * 3 + c] = v[A + c] * b0 + v[B + c] * b1 + v[C + c] * b2 + m * off; } for (let c = 0; c < NB; c++) L.w[k * NB + c] = v[A + WT + c] * b0 + v[B + WT + c] * b1 + v[C + WT + c] * b2; k++; }
    L.n = k; return k > 5 ? L : null;
  }

  /* ================= 5. the cutter's lines on this body, seen from the front (metres, inside > 0) ================= */
  function cutter(M, fem) {
    const K = M.K, Xa = .87 * M.hw, xm = .90 * Xa, xo = 1.25 * M.hw, yb = M.yA - (fem ? .026 : .038) * K, H = M.yE - yb, yS = M.yS + .004 * K, xn = M.xn, full = M.full;
    /* an armhole: w wide at the shoulder, scooped in at chest height, round under the arm */
    const hole = (w, up = 0) => (x, y, z) => { const b0 = yb + up * K, xi = xm * (1 + up * 1.8); if (y < b0 - .03 * K) return 1; const t = cl((y - b0) / (H - up * K), 0, 1.2); return (t > .35 ? xi + (w - xi) * sst(.35, 1, t) : xi + (xo - xi) * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((.35 - t) / .35, 2))))) - Math.abs(x) + (z === undefined ? 0 : (1.6 + 5 * full) * Math.max(0, M.zc - z - (.058 - .012 * full) * K)); };      /* the last: what stands well in front of the arm is the breast and not the armhole, however full */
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
  /* The garments and their colours are 032's own (ISW117.looks): Jessie, 24 Dec 2026, "I do like how the clothing looks now", and everyone
     keeps the outfit and the small things they had. Here only how each one is cut: sg, so: over which shoulder; short: ends under the ribs */
  const BRIEF = {
    'Willa Reed': { short: 1, so: 1 }, 'Toma Fen': { sg: 1 }, 'Nessa Clay': { straps: 1, slash: 1 }, 'Amara Vale': { short: 1, so: 1 }, 'Soren Moss': { so: -1 }, 'Lina Fen': { deep: 1 },
    'Dara Wren': { straps: 1 }, 'Mira Vale': { so: 1 }, 'Tobin Moss': { sg: 1 }, 'Kellan Fen': { so: 1 }, 'Bram Vale': { so: -1 }, 'Aulinai': { wrist: 1 }, 'Ivo Reed': { door: 1 }
  };
  const CUT = { band: 'band', wrap: 'wrap', shift: 'shift', strap: 'strip', bare: 'bare' };
  /* look: what isw117LookOf gives. -> what the cutter needs */
  function wearOf(dn, look) {
    const L = look.L, u = Number(dn.uid) || 7, h = k => { const x = Math.sin(u * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, kid = look.age < 18;
    const w = { cut: kid ? 'kid' : CUT[L.top || 'bare'] || 'bare', c0: L.topC || 'tan', c1: L.topEdge || 'dark', belt: L.belt || 'dark', seed: 1 + (u % 97) * .37, age: look.age, fem: look.fem, beads: L.beads || 'clay', so: h(1) < .5 ? 1 : -1, sg: h(2) < .5 ? 1 : -1, short: look.fem && h(3) < .6 ? 1 : 0, straps: h(4) < .6 ? 1 : 0, sleeves: kid ? 0 : L.sleeves, cord: L.cord, pin: L.pin, knot: L.knot, collar: L.collar, herbs: L.herbs, scraper: L.scraper, tally: L.tally, smoke: L.smoke, clay: L.cuff };
    if (look.name && BRIEF[look.name]) { w.short = 0; Object.assign(w, BRIEF[look.name]); } if (w.short && w.cut !== 'wrap') w.short = 0;
    /* no shirt under a shawl (lighter, below): what lies against her there is the shawl's own weave, cut along the shawl's own edge from the left shoulder to under the right arm, and it ends above the shawl's fringe */
    if (L.light16 && !kid) { w.sleeves = 0; if (L.light16 === 'shawl') { w.cut = 'one'; w.sg = -1; w.short = 1; w.straps = 0; w.pin = 0; w.weave = L.shawl; } else { w.cut = 'band'; w.alone = 1; w.short = 0; if (!(BRIEF[look.name] && BRIEF[look.name].straps)) w.straps = 0; } }
    return w;
  }
  /* what all of it is made of: one short list a person, in CLOTH16's own terms */
  function stuffOf(w) {
    const all = [], put = (mat, c0, show, wear, c1) => { const k = CM.kindOf({ mat, c0, c1: c1 || c0, wear: wear ?? .5 }, w.seed + all.length * 2.3); k.look = [k.look[0], show || 0, 0, wear ?? .5]; k.colA = k.colA.slice(); k.colB = c1 ? k.colB.slice() : k.colA.map(v => v * .55); all.push(k); return all.length - 1; };
    const mat = (c0, c1, part) => put('hide', c0, part === 'strip' ? .30 : .24, .5); mat.all = all; mat.edge = c => put('suede', c, .2, .4); mat.weave = s => put(s.mat || 'plait', s.c0 || 'sand', .30, .5, s.c1);
    const sash = w.belt; mat.sash = put('suede', sash, .25, .5); mat.belt = put('leather', sash === 'tan' ? 'dark' : 'tan', .2, .5); mat.cord = put('cord', 'sand', .15, .5); mat.lace = put('leather', 'ink', 0, .3); mat.thread = put('leather', 'sand', .3, .3); mat.cuff = put('cord', 'dark', .2, .3); mat.door = put('cord', [.23, .14, .08], 0, .3); mat.sole = put('leather', 'brown', .3, .8); mat.strap = put('leather', 'dark', .2, .6); mat.gaiter = put('suede', 'dark', .3, .7);
    const b = c => put('bead', c, .15, .3); mat.bead = [b([.80, .76, .66]), b('bone'), b([.92, .89, .82]), b([.55, .24, .13]), b('clay')]; mat.drop = b([.36, .22, .13]); mat.clay = b('clay'); mat.blue = put('cord', [.16, .29, .40], .3, .4); mat.stone = b([.16, .14, .13]); mat.green = put('rush', [.27, .31, .18], .3, .6, [.40, .36, .22]); mat.pale = put('rush', [.40, .40, .26], .3, .6, [.45, .37, .24]); mat.wood = put('leather', [.46, .35, .22], .3, .5); mat.ochre = put('cord', [.40, .19, .11], .25, .6); if (w.wrist) mat.hair = put('rush', [.060, .035, .021], .45, .1, [.135, .080, .046]); mat.string = put('leather', 'sand', 0, .3); mat.shade = all.length; all.push(Object.assign({}, all[0], { kind: 9, colA: [.01, .004, .002], colB: [.01, .004, .002] })); return mat;
  }
  function* tops(M, w, mat, add) {
    const L16band = w.alone, K = M.K, c = cutter(M, w.fem), sd = w.seed, th = .0026 * K, short = w.short || w.cut === 'band', yw = M.yW - .035 * K, low = Math.max(M.yW + .080 * K, Math.min(M.yB - .115 * K, M.yW + .150 * K)) - (L16band ? .015 * K : 0) /* nothing lies over a band worn alone: it reaches a little lower, so its edge stays under the breast when they kneel and lean */, hole = c.hole(c.xe, w.weave ? .052 : 0) /* the close piece under a shawl worn alone comes up to the arm */, tuck = (x, y) => y - (short ? low : yw - 1), front = (x, y, z, s) => s + .004, A = w.weave ? mat.weave(w.weave) : mat(w.c0, w.c1, 'top'), E = w.weave ? A : mat.edge(w.c1), B0 = { y0: short ? low - .025 * K : yw, sash: !short, blouse: .0040, ease: .0003 * K, seed: sd, gusset: !!w.weave };
    const main = [], put = q => { const o = Object.assign({ thick: th, seed: sd, mat: A, tape: [] }, q); main.push(o); return o; };
    /* tape(piece, line, the piece's other lines): the edge that follows this line is bound with a strip and sewn down */
    const far = (f, x, y, z, w) => { const v = f(x, y, z, w), e = .002; return Math.abs(v) / Math.max(.35, Math.hypot(f(x + e, y, z, w) - v, f(x, y + e, z, w) - v) / e); };
    const tape = (o, line, ...rest) => o.tape.push((x, y, z, w) => { const d = far(line, x, y, z, w); let r = short ? .035 * K : Math.min(.035 * K, .035 * K + (y - M.yW - .040 * K) * 4); for (const f of rest) r = Math.min(r, far(f, x, y, z, w)); return r - d; });
    let zone, zone0 = null, rows = null, strapped = 0; const shades = [];
    if (w.cut === 'one' || w.cut === 'cross') {
      const sg = w.sg, sl = w.weave ? c.slant(sg, M.yA + .030 * K, -.008 * K) /* the close piece under a shawl worn alone: up into the armpit, so the side of the breast stays covered with the arm up */ : c.slant(sg, M.yA - .002 * K, .010 * K), l = c.min(sl, hole, tuck); zone = l; B0.fold = pull(sg * .62, .78, .0052 * K, sd, M); tape(put({ line: l }), sl, hole, tuck);
      if (w.cut === 'cross') { const d = c.edge(sg * c.xe, c.yE + .012 * K, -sg * c.Xa * 1.05, low + .012 * K, -sg * c.Xa, M.yA); const o = put({ line: c.min(l, d, front), mat: mat(w.half, w.c1, 'half'), lift: th }); tape(o, d, sl, hole, tuck, front); tape(o, sl, d, hole, tuck, front); }
    } else if (w.cut === 'band') {
      const top = (x, y, z) => (z < M.zc ? M.yA + .044 * K + .006 * K * Math.cos(x / c.Xa * 3) : M.yA + .006 * K) - y, l = c.min(top, hole, tuck), xs = (c.xn + c.xe) / 2, st = (x, y) => .0088 * K - Math.abs(Math.abs(x) - mix(.70 * c.Xa, xs, sst(M.yA, c.yE, y))), up = (x, y) => y - M.yA + .010 * K;
      zone = zone0 = l; B0.fold = pull(1, .1, .0034 * K, sd, M); const seam = w.slash ? c.edge(c.Xa * .75, M.yA + .03 * K, -c.Xa * .9, low + .02 * K, 1, 0) : null; tape(put({ line: l, seam: seam && ((x, y, z) => z < M.zc ? seam(x, y) : 9) }), top, hole, tuck);
      if (w.straps) { zone = c.max(l, c.min(st, up)); strapped = xs; }
      if (w.strip) { const sg = w.sg, a = c.edge(sg * c.xn, c.yS, -sg * c.Xa * .50, M.yW, sg * c.xe, M.yA), b = c.edge(sg * c.xe, c.yE, sg * c.Xa * .12, M.yW, 0, M.yA), r = c.min(a, b, hole); rows = { zone: r, q: Object.assign({}, B0, { y0: yw, sash: true, ease: .0034 * K, seed: sd + 5, fold: pull(-sg * .5, .86, .0036 * K, sd, M) }), put: [{ line: r, mat: mat(w.strip, w.c1, 'strip') }] }; }
    } else if (w.cut === 'wrap') {
      const so = w.so || 1, yv = M.yA + .026 * K, neck = c.scoop(yv, 1.12, c.yS - .034 * K, 2.4), l = c.min(neck, hole, tuck), ys = short ? low : M.yW + .03 * K; zone = l; const over = (x, y) => { const e = y > yv ? so * c.xn * Math.pow((y - yv) / (c.yS - yv), .9) : -so * c.Xa * .98 * Math.pow(cl((yv - y) / (yv - ys), 0, 1.4), .82); return (x - e) * so; };
      B0.fold = pull(so * .55, .83, .0050 * K, sd, M); tape(put({ line: l, mat: w.half ? mat(w.half, w.c1, 'half') : A }), neck, hole, tuck); tape(put({ line: c.min(over, hole, tuck, front), lift: th }), over, hole, tuck, front);
    } else if (w.cut === 'shift') {
      const neck = c.scoop(M.yA + (w.deep ? .034 : .070) * K, w.deep ? 1.25 : 2.1, c.yS - .030 * K, 2.6), l = c.min(neck, hole, tuck); zone = l; B0.fold = hang(.0062 * K, sd); tape(put({ line: l }), neck, hole, tuck);
    } else if (w.cut === 'strip') {
      const sg = w.sg, a = c.edge(sg * c.xn, c.yS, -sg * c.Xa * .98, M.yW + .035 * K, sg * c.xe, M.yA), b = c.edge(sg * c.xe, c.yE, sg * c.Xa * .30, M.yW + .035 * K, 0, M.yA), k = c.edge(sg * c.xe, c.yE, sg * c.Xa * 1.02, M.yW + .10 * K, 0, M.yA), l = (x, y, z) => Math.min(a(x, y), z < M.zc ? b(x, y) : k(x, y), hole(x, y, z)); zone = l; B0.fold = pull(-sg * .60, .80, .0062 * K, sd, M); tape(put({ line: l, uneven: 1.3 }), a, hole, (x, y, z) => z < M.zc ? b(x, y) : k(x, y));
    } else if (w.cut === 'kid') {
      const neck = c.scoop(c.yS - .078 * K, 2.2, c.yS - .026 * K, 2.6), hole2 = c.hole(c.xk, .048) /* a child's armhole is small: the side of the chest stays under the hide */, hem = (x, y) => y - (M.O[25] - .020 * K), l = c.min(neck, hole2, hem); zone = l; Object.assign(B0, { skin: c.min(neck, hole2), y0: M.O[25] - .045 * K, sash: true, kid: true, blouse: .004, wide: 1.12, fold: hang(.0075 * K, sd) }); tape(put({ line: l }), neck, hole2, hem);
    } else return;
    const base = yield* coat(M, Object.assign(B0, { zone })), trims = sheet(1500), whole = []; trims.fine = .5;
    for (const q of main) { const p = yield* piece(M, base, q); add(p); whole.push(p); for (const f of q.tape) for (const L of runs(p, f, .009 * K)) { hem(trims, L, { wide: .0088 * K, th: .0016 * K, mat: E, seed: sd + main.indexOf(q) * 3 }); sew(trims, L, { from: -.0125 * K, to: .0022 * K, rad: .00105 * K, gap: .0118 * K, slant: .5, high: .0016 * K, mat: mat.thread, seed: sd | 0 }); if (late()) yield; } }
    if (strapped) for (const e of [-1, 1]) { if (w.strip && e === w.sg) continue; const L = overShoulder(M, base, a => e * mix(.70 * c.Xa, strapped, Math.pow(Math.sin(a), .7)), .10, Math.PI + .02, 34, .0007 * K); if (L) { { const h = new Float32Array(L.n); for (let i = 0; i < L.n; i++) h[i] = sst(-.006 * K, .004 * K, zone0(L.p[i * 3], L.p[i * 3 + 1], L.p[i * 3 + 2])); for (let i = 0; i < L.n; i++) for (let q = 0; q < 3; q++) L.p[i * 3 + q] += L.m[i * 3 + q] * th * 1.05 * h[i]; } shades.push([L, beside(.0086, .010, .62)]); ribbon(trims, L, { hw: .0086 * K, th: .0021 * K, mat: E, wave: .35 }); for (const k of [2, L.n - 3]) for (const q of [-1, 1]) bead(trims, L.p[k * 3] + q * .0038 * K, L.p[k * 3 + 1], L.p[k * 3 + 2] + L.m[k * 3 + 2] * .0022 * K, [q * .7, .7, 0], [L.m[k * 3], L.m[k * 3 + 1], L.m[k * 3 + 2]], .0042 * K, .0013 * K, 1, mat.thread, L.w, k * NB); } if (late()) yield; }
    /* a ragged piece of hide on the shoulder, tied down; or short wide sleeves */
    if (w.patch) for (const e of w.patch) { const s = yield* cap(M, e, { from: -.55, to: 1.95, half: 1.18, off: .0030 * K + (e === w.sg ? th * 1.5 : 0), torn: 1, seed: sd + e * 7 }); if (s) { const p = yield* piece(M, s, { line: (x, y, z, d) => d, mat: mat(w.patchC || w.c0, w.c1, 'patch'), thick: th * 1.2, seed: sd + e * 3 + 9, uneven: 2.2, seam: () => 9, only: true, free: true, curl: 1.8 }); p.fine = .8; add(p); } if (late()) yield; }
    if (w.sleeves) for (const e of [-1, 1]) { const s = yield* cap(M, e, { from: -.30, to: 2.45, half: 2.2, off: .0052 * K, torn: 0, seed: sd + e, rows: 19 }); if (s) { const p = yield* piece(M, s, { line: (x, y, z, d) => d + .012 * K, mat: A, thick: th, seed: sd + e * 3, uneven: 1, seam: () => 9, only: true, free: true }); for (const L of runs(p, () => 1, .009 * K)) hem(trims, L, { wide: .0075 * K, th: .0015 * K, mat: E, seed: sd + e }); add(p); } if (late()) yield; }
    if (trims.n) add(trims);
    { const sh = add.shade, G = yield* skinG(M); for (const p of whole.slice(0, 1)) for (const L of joined(runs(p, (x, y) => y > M.yW + .050 * K || w.cut === 'kid' && y > M.O[25] + .05 * K ? 1 : -1, .010 * K))) yield* strip(M, sh, L, G, mat.shade, SHADE); for (const [L, f] of shades) yield* strip(M, sh, sides(L), G, mat.shade, f); if (late()) yield; }
    if (rows) { const b = yield* coat(M, Object.assign(rows.q, { zone: rows.zone })); for (const q of rows.put) add(yield* piece(M, b, Object.assign({ thick: th, seed: sd + 5 }, q))); }
  }
  /* a piece of hide over the end of a shoulder: half planes turning about a line from front to back through the joint. side -1 left, 1 right.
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
  /* the wide sash, wound three or four times, its belt and their knots */
  /* shade round a trunk or limb above and below something wound on it */
  function* rings(M, C, s, mat, list, cols) { for (const [y, up, k, high] of list) { const L = onChart(C, cols, (t, q) => { q[0] = y; q[1] = t * C.n; }, 0); L.d = new Float32Array(cols * 3); for (let i = 0; i < cols; i++) L.d[i * 3 + 1] = up; yield* strip(M, s, L, null, mat, [[-.004, .8 * k], [.0015, .8 * k], [.005, .42 * k], [.010, .15 * k], [.017, 0]], (high || .0009) * M.K); } }
  function* waist(M, w, mat, add) {
    const K = M.K, sd = w.seed, h = i => hash(i, sd | 0, 7), y = M.yW, S0 = mat.sash, T = mat.belt, r = q => q * K;
    add(yield* wind(M, M.C, { cols: 72, th: r(.0032), crease: r(.0034), wave: r(.010), seed: sd, mat: S0, turns: [[y - r(.024), r(.021), r(.003), h(1) * 6, r(.0018)], [y + r(.022), r(.021), r(.005), h(2) * 6, r(.0026)], [y + r(.004), r(.021), r(.009), h(3) * 6, r(.0050)], [y - r(.008), r(.018), r(.013), h(4) * 6, r(.0074)]] }));
    const s = sheet(1600), yk = M.O[1] + r(.050), g0 = -2.53; if (late()) yield;
    const line = (dy, off) => onChart(M.C, 73, (t, q) => { const a = g0 + t * TAU; q[0] = yk + dy + r(.007) * (1 - Math.cos(a - g0)); q[1] = a / TAU * NA; }, off);
    if (w.cord) ribbon(s, line(0, r(.0118)), { round: true, hw: r(.0052), mat: mat.cord, closed: true, sit: .8 }); else ribbon(s, line(0, r(.0116)), { hw: r(.0086), th: r(.0034), mat: T, closed: true, wave: .35 });
    if (w.cross) for (const [d, e] of [[.026, 1], [.020, -1]]) ribbon(s, onChart(M.C, 73, (t, q) => { const a = g0 + t * TAU; q[0] = y + e * r(d) * Math.sin(a - g0 + .4 * e); q[1] = a / TAU * NA; }, r(.0152)), { round: true, hw: r(.0024), mat: mat.lace, closed: true });
    if (late()) yield; knot(M, s, g0, yk, r(.0095), [[.50, r(.030), r(.0125), r(.0085), 0, 0], [-.62, r(.027), r(.0120), r(.0125), r(.002), r(.001)], [1.45, r(.0125), r(.0105), r(.0165), r(.001), r(.002)]], S0); if (late()) yield;
    if (w.cord) knot(M, s, g0 - .10, yk - r(.001), r(.0120), [[.7, r(.012), r(.0060), r(.0060), 0, 0], [-.7, r(.012), r(.0060), r(.0085), 0, 0]], mat.cord); else knot(M, s, g0 - .10, yk - r(.001), r(.0115), [[.85, r(.0150), r(.0075), r(.0055), 0, 0], [-.75, r(.0140), r(.0072), r(.0085), r(.001), 0]], T); s.fine = .55; add(s);
    const bare = w.short || w.cut === 'band' || w.cut === 'bare' || w.cut === 'strip'; yield* rings(M, M.C, add.shade, mat.shade, bare ? [[y + r(.044), 1, .9], [y - r(.046), -1, .6]] : [[y - r(.046), -1, .6]], 73);
  }
  function* girdle(M, w, mat, add) {   /* a child's cord, twice round, tied in front */
    const K = M.K, r = q => q * K, s = sheet(1400), g0 = -2.75; s.fine = .55; const line = (dy, off, ph) => onChart(M.C, 73, (t, q) => { const a = g0 + t * TAU; q[0] = M.yW + dy + r(.004) * Math.sin(a * 2 + ph); q[1] = a / TAU * NA; }, off);
    for (const [d, e] of [[r(.0045), 0], [-r(.0045), 2]]) ribbon(s, line(d, r(.0040), e), { round: true, hw: r(.0042), mat: mat.cord, closed: true, sit: .8 }); if (late()) yield; knot(M, s, g0, M.yW, r(.0048), [[.7, r(.0125), r(.0065), r(.0065), 0, 0], [-.7, r(.0125), r(.0065), r(.0090), 0, 0]], mat.cord);
    for (const e of [-1, 1]) ribbon(s, onChart(M.C, 12, (t, q) => { q[0] = M.yW - r(.004) - t * r(.105 + .02 * e); q[1] = (g0 + e * (.05 + .07 * t)) / TAU * NA; }, t => r(.0085 + .012 * t)), { round: true, hw: r(.0036), mat: mat.cord, taper: 1, sit: 0 }); add(s); if (late()) yield;
  }
  /* a shift hangs over both thighs: below the hip joint each half of it goes with its own thigh, so when a knee is raised the hide is
     carried up over it (kneeling, sitting, climbing) and never left behind with bare leg above it. Between the legs it is one short stretch */
  function laps(M, s) {
    const K = M.K, y1 = M.O[7 * 3 + 1] + .02 * K, y0 = y1 - .09 * K, v = s.v; for (let i = 0; i < s.n; i++) { const o = i * ST, y = v[o + 1]; if (y > y1) continue; const e = o + WT, l = v[e + 7] + v[e + 8], r = v[e + 9] + v[e + 10], t = l + r, x = v[o] * (M.O[7 * 3] > 0 ? 1 : -1), side = sst(-.022 * K, .022 * K, x), want = Math.max(t, 1 - sst(y0, y1, y));
      if (want < 1e-4) continue; let rest = 0; for (let b = 0; b < NB; b++) if (b < 7 || b > 10) rest += v[e + b]; const kl = l > 1e-4 ? v[e + 8] / l : 0, kr = r > 1e-4 ? v[e + 10] / r : 0, k = rest > 1e-4 ? (1 - want) / rest : 0; for (let b = 0; b < NB; b++) if (b < 7 || b > 10) v[e + b] *= k;
      const a = (rest > 1e-4 ? want : 1) * side, c = (rest > 1e-4 ? want : 1) * (1 - side); v[e + 7] = a * (1 - kl); v[e + 8] = a * kl; v[e + 9] = c * (1 - kr); v[e + 10] = c * kr; }
  }
  function* dress(M, w, mat, add) {
    if (/-before$/.test(w.model || '')) w.wrist = 2;   /* Aulinai before she went missing: Lisuna's cord, but Lisuna had not cut her hair yet, so there is no braid to wear */
    if (w.model && PEOPLE16.sewn(w.model)) { add.shade = sheet(1800); add.shade.fine = .5; yield* cuffs(M, w, mat, add); add(add.shade); return; }   /* a dress sewn for her (055zzz7b): only what is at her wrists is made here */
    const top = [], put = s => { if (w.cut === 'kid' || w.cut === 'shift') laps(M, s); top.push(s); return add(s); }; add.shade = put.shade = sheet(1800); add.shade.fine = .5; yield* tops(M, w, mat, put); if (late()) yield; if (w.cut === 'kid') yield* girdle(M, w, mat, add); else yield* waist(M, w, mat, add); if (late()) yield;
    if (w.cut !== 'kid') { if (w.beads !== 'none') yield* beads(M, w, mat, add, top); if (late()) yield; yield* tucked(M, w, mat, add); } if (!w.bareArms) yield* cuffs(M, w, mat, add); if (late()) yield; yield* feet(M, w, mat, add); add(add.shade);
  }
  /* a knot: short fat folds of hide pulled tight over one another, each diving under the last. list: [slant, half length, half width, how high, sideways, up] */
  const FOLD = [[-1, -2.6, -.9, -.4, 0, .30], [-1.02, -.9, -1, .1, 9, .55], [-.86, .3, -.75, .66, 9, .85], [-.46, .85, -.30, .95, 9, 1], [-.10, .70, .15, .98, 9, .86], [.12, .74, -.15, .98, 9, .86], [.46, .90, .30, .95, 9, 1], [.86, .3, .75, .66, 9, .85], [1.02, -.9, 1, .1, 9, .55], [1, -2.6, .9, -.4, 0, .30]];
  function knot(M, s, a, y, off, list, mt) {
    const g = a / TAU * NA, r = chR(M.C, y, g) + off, sn = Math.sin(a), cs = Math.cos(a), W = new Float32Array(NB), n = 11, nr = FOLD.length, Z = [cs, 0, -sn]; chW(M.C, y, g, W, 0);
    for (const [sl, L, hw, hg, dx, dy] of list) { const base = s.n, dr = [Z[0] * Math.sin(sl), Math.cos(sl), Z[2] * Math.sin(sl)], sd = [Z[0] * Math.cos(sl), -Math.sin(sl), Z[2] * Math.cos(sl)];
      for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, e = Math.pow(Math.max(0, 1 - t * t), .5), w = hw * (.62 + .38 * Math.pow(1 - Math.abs(t), .5)), up = hg * (e * 1.35 - .35), tn = [0, 0, 0], lean = t * .8; for (let j = 0; j < nr; j++) { const f = FOLD[j], p = point(s), o = p * ST, v = s.v, h = up + f[1] * hg * .42 * (.5 + .5 * e), x = f[0] * w; const R = r + h; const px = dr[0] * t * L + sd[0] * x + Z[0] * dx, py = dr[1] * t * L + sd[1] * x + dy, pz = dr[2] * t * L + sd[2] * x + Z[2] * dx;
        v[o] = sn * R + px; v[o + 1] = y + py; v[o + 2] = M.zc + cs * R + pz; const k = f[3] * Math.sqrt(Math.max(.1, 1 - lean * lean * .6)); v[o + 3] = sd[0] * f[2] + sn * k + dr[0] * lean * .7; v[o + 4] = sd[1] * f[2] + dr[1] * lean * .7; v[o + 5] = sd[2] * f[2] + cs * k + dr[2] * lean * .7; const l = Math.hypot(v[o + 3], v[o + 4], v[o + 5]) || 1; v[o + 3] /= l; v[o + 4] /= l; v[o + 5] /= l; v[o + 6] = x + sl; v[o + 7] = t * L + sl * .3; v[o + 8] = v[o + 9] = 9; v[o + 11] = f[5] * (.55 + .45 * e); v[o + 12] = mt; for (let b = 0; b < NB; b++) v[o + WT + b] = W[b]; } }
      for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < nr; j++) { const A = base + i * nr + j, B = A + nr; s.t.push(A, B, A + 1, A + 1, B, B + 1); } }
  }
  /* plaited cuffs, three or four rows of them */
  function* cuffs(M, w, mat, add) {
    const K = M.K, r = q => q * K; for (let q = 0; q < 2; q++) { const O = M.O, y = O[(q ? 21 : 19) * 3 + 1], C = yield* limb(M, q, y + r(.002), y + r(w.wrist === 1 && q ? .152 : .078), r(.0095)); if (late()) yield; const n = w.rows || 3, tn = [];
      for (let i = 0; i < n; i++) tn.push([y + r(.017 + i * .0098), r(.0053), r(.0012), i * 2 + q, r(-.0004)]); add(yield* wind(M, C, { cols: 28, th: r(.0034), mat: mat.cuff, seed: w.seed + q * 9 + 3, turns: tn, fine: .6 })); yield* rings(M, C, add.shade, mat.shade, [[y + r(.0115), -1, .8], [y + r(.022 + (n - 1) * .0098), 1, .8]], 29);
      if (w.clay && q === 0) add(yield* wind(M, C, { cols: 28, th: r(.0040), crease: r(.0012), mat: mat.clay, seed: w.seed + 31, turns: [[y + r(.060), r(.014), 0, 0, r(0)]], fine: .6 }));
      /* Aulinai's ochre cord, tied with two knots that are bigger than her wrist is thin (055zzz6: "Her wrists are thinner than the knots") */
      if (w.wrist && q === 0) { const s = sheet(500), a0 = NL * .16, line = t => y + r(.056) - r(.006) * Math.cos((t - .16) * TAU); ribbon(s, onChart(C, 33, (t, k) => { k[0] = line(t); k[1] = t * NL; }, t => r(.0010 + .0030 * (.5 + .5 * Math.cos((t - .16) * TAU)))), { round: true, hw: r(.0028), mat: mat.ochre, closed: true, wave: .25 });
        for (const e of [0, .10]) { const g = a0 + e * NL, L = onChart(C, 2, (t, k) => { k[0] = line(g / NL) - .002 * t; k[1] = g; }, r(.0062)), N = [L.m[0], L.m[1], L.m[2]], X = [N[2], 0, -N[0]]; bead(s, L.p[0], L.p[1], L.p[2], [X[0] * .9, .42, X[2] * .9], N, r(.0088), r(.0074), .85, mat.ochre, L.w, 0); bead(s, L.p[0] + N[0] * r(.002), L.p[1], L.p[2] + N[2] * r(.002), [-X[0] * .6, .8, -X[2] * .6], N, r(.0080), r(.0058), .8, mat.ochre, L.w, 0); ribbon(s, onChart(C, 7, (t, k) => { k[0] = line(g / NL) - r(.004) - r(.030 + .012 * e * 10) * t; k[1] = g + NL * .03 * t * (e ? 1 : -1); }, t => r(.0050 - .0030 * t)), { round: true, hw: r(.0022), mat: mat.ochre, taper: 1 }); } s.fine = .5; add(s); }
      /* and on the other arm Lisuna's own braid, wound from the wrist up (Jessie, 25 Dec 2026: Lisuna's hair was at her feet and she cut it when Aulinai went missing; "yes to her wearing the
         braid"). Three strands that pass over and under one another; the end tied off with the same ochre cord, and what is past the knot hangs loose (055zzzc, the first strand) */
      if (w.wrist === 1 && q === 1) { const s = sheet(9000), turns = 5.2, up = t => y + r(.046) + r(.092) * t + r(.0026) * Math.sin(t * 11 + 1) + r(.0016) * Math.sin(t * 29), go = NL * .30, per = 9.5, th = t => 1 - .38 * t;
        for (let e = 0; e < 3; e++) { const ph = e * TAU / 3, A = t => t * turns * per * TAU / 2 + ph; for (const u of [-.5, .5]) ribbon(s, onChart(C, 230, (t, k) => { k[0] = up(t) + r(.0047) * th(t) * Math.sin(A(t)) + r(.0017) * u * th(t); k[1] = go + t * turns * NL; }, t => r(.0036 + .0024 * Math.sin(A(t) * 2)) * th(t)), { round: true, hw: r(.0031), thin: .38, mat: mat.hair, wave: .22 }); }
        for (let e = 0; e < 26; e++) { const a = hash(e, 5, 1), t0 = hash(e, 9, 2) * .96, sg = hash(e, 3, 7) > .5 ? 1 : -1, l = .02 + .05 * a; ribbon(s, onChart(C, 7, (t, k) => { k[0] = up(t0 + l * t) + sg * r(.0075 + .0045 * Math.sin(t * 3.1) * a) * th(t0); k[1] = go + (t0 + l * t) * turns * NL; }, t => r(.006 + .005 * Math.sin(t * 3.1) * a)), { round: true, hw: r(.00042), mat: mat.hair, taper: 2 }); }   /* hairs that have worked loose */
        const g = go + turns * NL, L = onChart(C, 2, (t, k) => { k[0] = up(1); k[1] = g; }, r(.0036)), N = [L.m[0], L.m[1], L.m[2]], X = [N[2], 0, -N[0]]; for (const d of [-.0026, 0, .0026]) bead(s, L.p[0] + X[0] * r(d), L.p[1], L.p[2] + X[2] * r(d), X, N, r(.0056), r(.0025), .85, mat.ochre, L.w, 0);
        for (let e = 0; e < 14; e++) { const f = e / 13 - .5; ribbon(s, onChart(C, 9, (t, k) => { k[0] = up(1) + r(f * .009) * (1 + t * 1.6) - r(.022) * t * t; k[1] = g + NL * t * (.13 + .04 * Math.cos(e * 2.4)); }, t => r(.0040 - .0020 * t + .0022 * Math.sin(e * 1.9 + t * 4))), { round: true, hw: r(.0010), mat: mat.hair, taper: 3, wave: .3 }); }
        s.fine = .5; add(s); }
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
      const sd = q ? 1 : -1, ya = O[F * 3 + 1] + r(.012), za = O[F * 3 + 2], ball = z0 + len * .27, strap = (a, b, top, hw, th, off, m) => { const U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...U); for (let k = 0; k < 3; k++) U[k] /= l; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], V = [top[0] - c[0], top[1] - c[1], top[2] - c[2]], d = V[0] * U[0] + V[1] * U[1] + V[2] * U[2]; for (let k = 0; k < 3; k++) V[k] -= d * U[k]; const e = Math.hypot(...V) || 1; for (let k = 0; k < 3; k++) V[k] /= e; const L = arc(M, list, c, U, V, -HALF * 1.04, HALF * 1.04, 17, off); if (L) { ribbon(s, L, { hw, th, mat: m, wave: .25 }); shy.push([L, hw / K]); } };
      const out = sd > 0 ? x1 : x0, inn = sd > 0 ? x0 : x1, h = sole + r(.010), shy = []; s.t0 = s.t.length;
      strap([inn, h, ball - r(.004)], [out, h, ball + r(.016)], [cx, sole + r(.06), ball + r(.006)], r(.0085), r(.0026), r(.0006), mat.strap); if (late()) yield;
      strap([inn, h, ball + r(.030)], [mix(cx, out, .8), ya + r(.012), za + r(.010)], [cx, sole + r(.10), mix(ball, za, .60)], r(.0062), r(.0024), r(.0010), mat.strap); strap([mix(cx, inn, .8), ya + r(.013), za + r(.010)], [out, h, ball + r(.046)], [cx, sole + r(.10), mix(ball, za, .60)], r(.0062), r(.0024), r(.0030), mat.strap); if (late()) yield;
      /* round the heel, from the edge of the sole */
      strap([inn, h, za - r(.022)], [out, h, za - r(.022)], [cx, ya + r(.004), z1 + r(.01)], r(.0070), r(.0024), r(.0008), mat.strap); add(s); if (late()) yield; for (const [L, hw] of shy) yield* strip(M, add.shade, sides(L), null, mat.shade, beside(hw, .006, .5), .0004 * K);
      /* the ankle */
      const C = yield* limb(M, 2 + q, ya - r(.012), ya + r(.125), r(.0095)), hh = i => hash(i, q, w.seed | 0), y = ya + r(.004), tn = []; for (let i = 0; i < 5; i++) tn.push([y + r(.010 + i * .0185), r(.0125), r(.0055) * (hh(i) - .5), hh(i + 9) * 6, r(-.0002 + .0007 * (i % 2))]);
      add(yield* wind(M, C, { cols: 28, th: r(.0024), crease: r(.0016), wave: r(.006), mat: mat.gaiter, seed: w.seed + q * 5, turns: tn })); yield* rings(M, C, add.shade, mat.shade, [[y + r(.099), 1, .8]], 29); const l = sheet(900); l.fine = .5;
      for (const e of [1, -1]) ribbon(l, onChart(C, 57, (t, k) => { k[0] = y + r(.006) + r(.080) * t; k[1] = NL * (.5 + e * 1.75 * t); }, r(.0032 + (e > 0 ? .0012 : 0))), { hw: r(.0026), th: r(.0018), mat: mat.lace });
      const g = NL * (.5 + 1.75 * sd), L = onChart(C, 2, (t, k) => { k[0] = y + r(.086); k[1] = g; }, r(.0068)); bead(l, L.p[0], L.p[1], L.p[2], [L.m[2], 0, -L.m[0]], [L.m[0], L.m[1], L.m[2]], r(.0062), r(.0045), .8, mat.lace, L.w, 0); for (const e of [-1, 1]) ribbon(l, onChart(C, 6, (t, k) => { k[0] = y + r(.086 - .034 * t); k[1] = g + e * NL * .04 * t; }, t => r(.0062 + .004 * Math.sin(t * 3))), { hw: r(.0026), th: r(.0016), mat: mat.lace, taper: 2 }); add(l); if (late()) yield;
    }
  }
  /* ================= 7. beads and each person's own small things ================= */
  /* what lies outermost in front of the chest: a map of depth over x and y, from the body and from what was put on it */
  function* frontMap(M, sheets) {
    const K = M.K, h = .006 * K, nx = 56, y0 = M.yA - .20 * K, ny = Math.ceil((M.yK - y0) / h) + 2, F = { h, nx, ny, x0: -(nx - 1) / 2 * h, y0, z: new Float32Array(nx * ny).fill(9), s: new Int8Array(nx * ny).fill(-2), t: new Int32Array(nx * ny * 3), b: new Float32Array(nx * ny * 3), sheets }, B = M.B;
    const lay = (P, st, T, list, src) => { const n = list ? list.length : T.length / 3; for (let q = 0; q < n; q++) { const t = (list ? list[q] : q) * 3, a = T[t] * st, b = T[t + 1] * st, c = T[t + 2] * st; if (P[a + 2] > M.zc + .03 && P[b + 2] > M.zc + .03) continue; const ax = (P[a] - F.x0) / h, ay = (P[a + 1] - y0) / h, bx = (P[b] - F.x0) / h, by = (P[b + 1] - y0) / h, cx = (P[c] - F.x0) / h, cy = (P[c + 1] - y0) / h, d = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(d) < 1e-9) continue;
      const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, cx))), j0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))), j1 = Math.min(ny - 1, Math.floor(Math.max(ay, by, cy))); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const w1 = ((i - ax) * (cy - ay) - (j - ay) * (cx - ax)) / d, w2 = ((bx - ax) * (j - ay) - (by - ay) * (i - ax)) / d, w0 = 1 - w1 - w2; if (w0 < -.001 || w1 < -.001 || w2 < -.001) continue; const z = P[a + 2] * w0 + P[b + 2] * w1 + P[c + 2] * w2, o = j * nx + i; if (z < F.z[o]) { F.z[o] = z; F.s[o] = src; F.t[o * 3] = T[t]; F.t[o * 3 + 1] = T[t + 1]; F.t[o * 3 + 2] = T[t + 2]; F.b[o * 3] = w0; F.b[o * 3 + 1] = w1; F.b[o * 3 + 2] = w2; } } } };
    lay(B.P, 3, B.T, B.L[0], -1); if (late()) yield; for (let k = 0; k < sheets.length; k++) { lay(sheets[k].v, ST, sheets[k].t, null, k); if (late()) yield; } return F;
  }
  /* a line on that map */
  function onFront(M, F, n, at, off) {
    const L = path(n), q = [0, 0], B = M.B; L.skin = new Uint8Array(n); const z = (i, j) => F.z[cl(j, 0, F.ny - 1) * F.nx + cl(i, 0, F.nx - 1)]; let k = 0;
    for (let i = 0; i < n; i++) { at(i / (n - 1), q); const gx = cl((q[0] - F.x0) / F.h, 1, F.nx - 2.01), gy = cl((q[1] - F.y0) / F.h, 1, F.ny - 2.01), a = Math.floor(gx), b = Math.floor(gy), f = gx - a, g = gy - b, z0 = z(a, b), z1 = z(a + 1, b), z2 = z(a, b + 1), z3 = z(a + 1, b + 1); if (Math.max(z0, z1, z2, z3) > 8) continue; let nx = (z1 + z3 - z0 - z2) / 2 / F.h, ny = (z2 + z3 - z0 - z1) / 2 / F.h; const zl = z(a - 1, b), zr = z(a + 2, b), zd = z(a, b - 1), zu = z(a, b + 2); if (Math.max(zl, zr, zd, zu) < 8) { nx = nx * .4 + (zr - zl) / 3 / F.h * .6; ny = ny * .4 + (zu - zd) / 3 / F.h * .6; }
      const l = Math.hypot(nx, ny, 1), o = k * 3; L.m[o] = nx / l; L.m[o + 1] = ny / l; L.m[o + 2] = -1 / l; const e = typeof off === 'function' ? off(i / (n - 1)) : off; L.p[o] = q[0] + L.m[o] * e; L.p[o + 1] = q[1] + L.m[o + 1] * e; L.p[o + 2] = mix(mix(z0, z1, f), mix(z2, z3, f), g) + L.m[o + 2] * e;
      const c = (g > .5 ? b + 1 : b) * F.nx + (f > .5 ? a + 1 : a), src = F.s[c]; L.skin[k] = src < 0 ? 1 : 0; for (let m = 0; m < 3; m++) { const w = F.b[c * 3 + m]; if (src < 0) { const v = F.t[c * 3 + m] * 4; for (let e2 = 0; e2 < 4; e2++) { const x = B.W[v + e2]; if (x) L.w[k * NB + B.J[v + e2]] += x / 255 * w; } } else { const v = F.t[c * 3 + m] * ST + WT, V = F.sheets[src].v; for (let e2 = 0; e2 < NB; e2++) L.w[k * NB + e2] += V[v + e2] * w; } } k++; }
    L.n = k; return L;
  }
  const sub = (L, i) => [[L.p[i * 3], L.p[i * 3 + 1], L.p[i * 3 + 2]], [L.m[i * 3], L.m[i * 3 + 1], L.m[i * 3 + 2]]], along = (L, i) => { const a = Math.max(0, i - 1) * 3, b = Math.min(L.n - 1, i + 1) * 3, x = L.p[b] - L.p[a], y = L.p[b + 1] - L.p[a + 1], z = L.p[b + 2] - L.p[a + 2], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  function* beads(M, w, mat, add, worn) {
    const K = M.K, r = q => q * K, F = yield* frontMap(M, worn), s = sheet(2600), sd = w.seed, kind = w.beads, rx = M.xn - r(.004), yT = M.yS - r(.006), low = M.yS - r(w.drop || .100), H = yT - low; s.fine = .46; if (late()) yield;
    /* in front it hangs from the sides of the neck; behind it lies over the shoulders round the neck */
    const n = 97, L = onFront(M, F, n, (t, q) => { const a = (t * 2 - 1) * HALF; q[0] = Math.sin(a) * rx * (1 - .10 * Math.cos(a)); q[1] = yT - H * Math.pow(Math.max(0, Math.cos(a)), .86) - r(.004) * Math.exp(-a * a * 20); }, r(.0016)); if (late()) yield;
    /* where the line jumps (behind the edge of the shoulder) the string ends */
    { const m = L.n >> 1, far = i => Math.hypot(L.p[i * 3] - L.p[i * 3 + 3], L.p[i * 3 + 1] - L.p[i * 3 + 4], L.p[i * 3 + 2] - L.p[i * 3 + 5]) > r(.0125); let a = m, b = m; while (a > 0 && !far(a - 1)) a--; while (b + 1 < L.n && !far(b)) b++; L.n = b - a + 1; for (const k of ['p', 'm']) L[k] = L[k].subarray(a * 3); L.w = L.w.subarray(a * NB); L.skin = L.skin.subarray(a); }
    { const G = yield* skinG(M), P = L.p, h = r(.0016); for (let i = 0; i < L.n; i++) { const o = i * 3; if (!near(G, P[o], P[o + 1], P[o + 2], L.m[o], L.m[o + 1], L.m[o + 2], .022)) continue; const D = HIT[0]; if (D > h && L.skin[i] && Math.abs(HIT[2] - P[o + 1]) < .012) { for (let c = 0; c < 3; c++) { P[o + c] = HIT[1 + c] + HIT[4 + c] * h; L.m[o + c] = HIT[4 + c]; } } } for (let e = 0; e < 8; e++) for (const A of e < 4 ? [L.m, P] : [P]) for (let c = 0; c < 3; c++) { let was = A[c]; for (let i = 1; i + 1 < L.n; i++) { const o = i * 3 + c, x = A[o]; A[o] = x * .5 + (was + A[o + 3]) * .25; was = x; } } if (late()) yield; yield* strip(M, add.shade, sides(L), null, mat.shade, beside(.0012, .0075, .60), -.0009 * K); }
    ribbon(s, L, { round: true, hw: r(.0011), mat: mat.string }); let run = 0; const at = new Float32Array(L.n); for (let i = 1; i < L.n; i++) { run += Math.hypot(L.p[i * 3] - L.p[i * 3 - 3], L.p[i * 3 + 1] - L.p[i * 3 - 2], L.p[i * 3 + 2] - L.p[i * 3 - 1]); at[i] = run; }
    { const back = path(25), W = new Float32Array(NB), px = L.p[0], qx = L.p[(L.n - 1) * 3]; for (let i = 0; i < 25; i++) { const t = i / 24, a = t * Math.PI, x = mix(px, qx, .5 - .5 * Math.cos(a)), k = NK / 2 + (NK * .19) * Math.sin(a), k0 = Math.floor(k), f = k - k0, R = mix(fanR(M, x, k0), fanR(M, x, Math.min(NK, k0 + 1)), f) + r(.002), an = Math.PI * k / NK; back.p[i * 3] = x; back.p[i * 3 + 1] = M.yA + Math.sin(an) * R; back.p[i * 3 + 2] = M.zc - Math.cos(an) * R; back.m[i * 3] = 0; back.m[i * 3 + 1] = Math.sin(an); back.m[i * 3 + 2] = -Math.cos(an); fanW(M, x, k0, W, 0); back.w.set(W, i * NB); }
      { const G = yield* skinG(M), P = back.p; for (let e = 0; e < 2; e++) { for (let i = 0; i < 25; i++) { const o = i * 3; if (near(G, P[o], P[o + 1], P[o + 2], back.m[o], back.m[o + 1], back.m[o + 2], .022) && Math.abs(HIT[2] - P[o + 1]) < .015) for (let c = 0; c < 3; c++) { P[o + c] = HIT[1 + c] + HIT[4 + c] * r(.0016); back.m[o + c] = HIT[4 + c]; } } for (let k = 0; k < (e ? 1 : 4); k++) for (const A of [P, back.m]) for (let c = 0; c < 3; c++) { let was = A[c]; for (let i = 1; i < 24; i++) { const o = i * 3 + c, x = A[o]; A[o] = x * .5 + (was + A[o + 3]) * .25; was = x; } } } } for (const [e, q] of [[0, 0], [24, L.n - 1]]) for (let c = 0; c < 3; c++) back.p[e * 3 + c] = L.p[q * 3 + c]; ribbon(s, back, { round: true, hw: r(.0011), mat: mat.string }); }
    const where = d => { let i = 1; while (i < L.n - 1 && at[i] < d) i++; return i; }, old = w.age >= 60, gap = r(kind === 'clay' ? .0115 : .0098), half = run * (old ? .40 : .33), m = Math.floor(half / gap); if (late()) yield;
    for (let j = -m; j <= m; j++) { if (!j) continue; const i = where(run / 2 + j * gap), [p, N] = sub(L, i), t = along(L, i), h = hash(j + 50, sd | 0, 3), J = Math.abs(j); let a = r(.0044), b = r(.0036), fl = 1, c = mat.bead[0];
      if (kind === 'bone' && J % 2) { a = r(.0036); b = r(.0092); fl = .32; c = mat.bead[1]; } else if (kind === 'shell' && J % 3 === 1) { a = r(.0072); b = r(.0062); fl = .5; c = mat.bead[2]; } else if (J % 4 === 0) { c = mat.bead[3]; a = r(.0052); b = r(.0046); } else if (kind === 'clay') { c = J % 2 ? mat.bead[0] : mat.bead[4]; a = r(.0050 + .0012 * h); b = r(.0038); }
      const e = b * fl - r(.0010); bead(s, p[0] + N[0] * e, p[1] + N[1] * e, p[2] + N[2] * e, t, N, a * (.92 + .16 * h), b * (.94 + .12 * h), fl, c, L.w, i * NB); if (late()) yield; }
    /* the drop in the middle hangs straight down on whatever is there */
    { const i = where(run / 2), [p, N] = sub(L, i), D = onFront(M, F, 5, (t, q) => { q[0] = p[0]; q[1] = p[1] - r(.004) - t * r(.036); }, r(.0050)); if (D.n > 3) { const [c, N2] = sub(D, 2), t = along(D, 2); for (let k = 0; k < 3; k++) t[k] = -t[k]; bead(s, c[0], c[1], c[2], t, N2, r(.0195), r(.0088), .55, mat.drop, D.w, 2 * NB, true); bead(s, p[0] + N[0] * r(.0034), p[1] + N[1] * r(.0034) - r(.001), p[2] + N[2] * r(.0034), [1, 0, 0], N, r(.0050), r(.0042), 1, mat.string, L.w, i * NB); } }
    /* Dara's ferry knot: blue cord tied into the string, its two ends loose */
    if (w.knot) { const i = where(run / 2 + (m + 1.6) * gap), [p, N] = sub(L, i), T = [1, 0, 0]; for (const [dx, dy, a] of [[-.006, .002, .0085], [.006, .001, .0085], [0, .0015, .0070]]) bead(s, p[0] + r(dx) + N[0] * r(.004), p[1] + r(dy) + N[1] * r(.004), p[2] + N[2] * r(.004), dx ? [Math.sign(dx) * .8, .6, 0] : T, N, r(a), r(.0056), .8, mat.blue, L.w, i * NB); for (const e of [-1, 1]) { const D = onFront(M, F, 7, (t, q) => { q[0] = p[0] + e * r(.004 + .010 * t); q[1] = p[1] - t * r(.040); }, t => r(.0022 + .003 * (1 - t))); if (D.n > 3) ribbon(s, D, { round: true, hw: r(.0021), mat: mat.blue, taper: 1 }); } }
    /* Asha's collar: small beads sewn along the neckline */
    if (w.collar) for (const c of worn) for (const R of runs(c, (x, y, z) => z < M.zc && y > M.yA + r(.05) && Math.abs(x) < M.xn * .92 ? 1 : -1, r(.0088))) for (let i = 0; i < R.n; i++) { const e = r(.0036), d = -r(.0125); bead(s, R.p[i * 3] + R.m[i * 3] * e + R.d[i * 3] * d, R.p[i * 3 + 1] + R.m[i * 3 + 1] * e + R.d[i * 3 + 1] * d, R.p[i * 3 + 2] + R.m[i * 3 + 2] * e + R.d[i * 3 + 2] * d, along(R, i), [R.m[i * 3], R.m[i * 3 + 1], R.m[i * 3 + 2]], r(.0036), r(.0032), 1, i % 2 ? mat.bead[3] : mat.bead[1], R.w, i * NB); }
    /* Willa's bone pin, through the hide at the chest */
    if (w.pin) { const up = w.cut === 'band' ? .022 : .105 /* through her chest band */, D = onFront(M, F, 9, (t, q) => { q[0] = M.xn * (.95 - .55 * t); q[1] = M.yA + r(up - .035 * t); }, r(.0030)); if (D.n > 6) { { const a = [0, 1, 2].map(c => D.p[c]), b = [0, 1, 2].map(c => D.p[(D.n - 1) * 3 + c]); let up = 0; for (let i = 0; i < D.n; i++) up = Math.min(up, D.p[i * 3 + 2] - mix(a[2], b[2], i / (D.n - 1))); for (let i = 0; i < D.n; i++) for (let c = 0; c < 3; c++) D.p[i * 3 + c] = mix(a[c], b[c], i / (D.n - 1)) + (c === 2 ? up : 0); } ribbon(s, D, { round: true, hw: r(.0026), mat: mat.bead[1], taper: 3 }); const [c, N] = sub(D, 0); bead(s, c[0], c[1], c[2], along(D, 0), N, r(.0050), r(.0052), .7, mat.bead[1], D.w, 0); } }
    normalsKeep(s); add(s);
  }
  const normalsKeep = () => { };
  /* what is tucked under the sash or tied to it: Lina's herbs, Nessa's scraper, Kellan's tally, Soren's bundle to smoke with */
  function* tucked(M, w, mat, add) {
    const K = M.K, r = q => q * K, s = sheet(900), W = new Float32Array(NB), yb = M.O[1] + r(.05); s.fine = .5;
    const at = (a, y, off) => { const g = a / TAU * NA, R = chR(M.C, y, g) + off - r(.0030); chW(M.C, y, g, W, 0); return [Math.sin(a) * R, y, M.zc + Math.cos(a) * R, [Math.sin(a), 0, Math.cos(a)], [Math.cos(a), 0, -Math.sin(a)]]; };
    const stick = (a, lean, y0, y1, off, hw, m, n, tp) => { const L = path(n || 9); for (let i = 0; i < L.n; i++) { const t = i / (L.n - 1), q = at(a + lean * (t - .3), mix(y0, y1, t), off * (.6 + .4 * Math.sin(t * Math.PI))); L.p.set([q[0], q[1], q[2]], i * 3); L.m.set(q[3], i * 3); L.w.set(W, i * NB); } ribbon(s, L, { round: true, hw, mat: m, taper: tp || 2, wave: .3 }); };
    if (w.herbs) { for (let k = 0; k < 9; k++) stick(-2.05 + .022 * k, .07 * (k - 4) / 4, yb - r(.055 + .012 * hash(k, 1, 1)), yb + r(.082 + .035 * hash(k, 2, 1)), r(.0195 + .004 * (k % 3)), r(.0019), k % 3 ? mat.green : mat.bead[3], 9, 3); for (let k = 0; k < 16; k++) { const q = at(-2.05 + .2 * hash(k, 3, 1), yb + r(.052 + .062 * hash(k, 4, 1)), r(.023 + .008 * hash(k, 5, 1))); bead(s, q[0], q[1], q[2], [q[4][0] * (hash(k, 6, 1) - .5), .9, q[4][2] * (hash(k, 6, 1) - .5)], q[3], r(.0105), r(.0042), .3, k % 4 ? mat.green : mat.pale, W, 0); } }
    if (w.scraper) { stick(.62, .05, yb - r(.050), yb + r(.052), r(.022), r(.0080), mat.wood, 9, 1); const q = at(.635, yb + r(.074), r(.022)); bead(s, q[0], q[1], q[2], [q[4][0] * .25, .95, q[4][2] * .25], q[3], r(.027), r(.0185), .28, mat.stone, W, 0); for (const d of [.046, .053]) { const c = at(.628, yb + r(d), r(.022)); bead(s, c[0], c[1], c[2], [c[4][0], 0, c[4][2]], c[3], r(.0098), r(.0088), 1, mat.lace, W, 0); } }
    if (w.tally) { stick(-1.95, .03, yb + r(.050), yb - r(.100), r(.0215), r(.0062), mat.wood, 13, 1); for (let k = 0; k < 11; k++) { const q = at(-1.945, yb - r(.024 + .0062 * k), r(.0268)); bead(s, q[0], q[1], q[2], [q[4][0], 0, q[4][2]], q[3], r(.0052), r(.0011), .8, mat.lace, W, 0); } }
    if (w.smoke) { for (let k = 0; k < 7; k++) stick(-1.98 + .024 * k, .05 * (k - 3) / 3, yb - r(.050), yb + r(.075 + .010 * hash(k, 7, 1)), r(.0190 + .0045 * (k % 2)), r(.0050), k % 2 ? mat.green : mat.pale, 9, 2); for (const d of [.040, .050, .060]) { const q = at(-1.91, yb + r(d), r(.021)); bead(s, q[0], q[1], q[2], [q[4][0], .15, q[4][2]], q[3], r(.0185), r(.0088), 1, mat.string, W, 0); } }
    if (s.n) add(s); if (late()) yield;
  }

  /* ================= 8. packed for the graphics chip ================= */
  /* 40 bytes a point: place (3 shorts) and edge, way out and how open (4 bytes), joints, weights, metres along and down and seam (4 shorts), colour A and seed, colour B and its share, material */
  const STRIDE = 40, SP = 1.2;
  function packer() { const o = { n: 0, b: new ArrayBuffer(16000 * STRIDE), I: [], S: [] }; o.i16 = new Int16Array(o.b); o.u8 = new Uint8Array(o.b); o.i8 = new Int8Array(o.b); return o; }
  function* pack(o, s, mats) {
    const map = new Int32Array(s.n).fill(-1), t = s.t, i0 = o.I.length, n0 = o.n, v = s.v, cv = (x, m) => Math.max(-m, Math.min(m, Math.round(x * m)));
    for (let q = 0; q < t.length; q++) { let k = map[t[q]]; if (k < 0) { k = map[t[q]] = o.n++; if (o.n * STRIDE > o.b.byteLength) { const b = new ArrayBuffer(o.b.byteLength * 1.6 & ~7); new Uint8Array(b).set(o.u8); o.b = b; o.i16 = new Int16Array(b); o.u8 = new Uint8Array(b); o.i8 = new Int8Array(b); }
      const a = t[q] * ST, h = k * STRIDE, S16 = o.i16, U = o.u8, I8 = o.i8, w = h >> 1; S16[w] = cv(v[a] / SP, 32767); S16[w + 1] = cv((v[a + 1] - 1) / SP, 32767); S16[w + 2] = cv(v[a + 2] / SP, 32767); S16[w + 3] = cv(cl(v[a + 9], -.06, .06) / .06, 32767); I8[h + 8] = cv(v[a + 3], 127); I8[h + 9] = cv(v[a + 4], 127); I8[h + 10] = cv(v[a + 5], 127); I8[h + 11] = cv(cl(v[a + 11], 0, 1), 127);
      let sum = 0; const J = [0, 0, 0, 0], W = [0, 0, 0, 0]; for (let b = 0; b < NB; b++) { const x = v[a + WT + b]; if (x <= W[3]) continue; let e = 3; while (e > 0 && x > W[e - 1]) { W[e] = W[e - 1]; J[e] = J[e - 1]; e--; } W[e] = x; J[e] = b; } sum = W[0] + W[1] + W[2] + W[3] || 1; let rest = 255; for (let e = 3; e > 0; e--) { const x = Math.round(W[e] / sum * 255); U[h + 16 + e] = x; rest -= x; U[h + 12 + e] = J[e]; } U[h + 16] = rest; U[h + 12] = J[0];
      S16[w + 10] = cv(cl(v[a + 6], -4, 4) / 4, 32767); S16[w + 11] = cv(cl(v[a + 7], -4, 4) / 4, 32767); S16[w + 12] = cv(cl(v[a + 8], -.06, .06) / .06, 32767); const m = mats[v[a + 12] | 0] || mats[0]; for (let e = 0; e < 3; e++) { U[h + 28 + e] = Math.round(Math.sqrt(cl(m.colA[e], 0, 1)) * 255); U[h + 32 + e] = Math.round(Math.sqrt(cl(m.colB[e], 0, 1)) * 255); } U[h + 31] = Math.round((m.look[0] % 16) * 15.9); U[h + 35] = Math.round(cl(m.look[1], 0, 1) * 255); U[h + 36] = m.kind; U[h + 37] = m.look[2]; U[h + 38] = Math.round(cl(m.look[3], 0, 1) * 255); U[h + 39] = 0; }
      o.I.push(k); if ((q & 1023) === 1023 && late()) yield; }
    o.S.push([i0, o.I.length, n0, o.n, s.fine || 1]);
  }
  /* the same points with fewer triangles: points that share a small cell become one */
  function* fewer(o, cell, keep) {
    const out = [], P = o.i16, u = SP / 32767, rep = new Int32Array(o.n); for (const [a, b, n0, n1, fine] of o.S) { if (fine < keep) continue; const h = cell * fine, M = new Map(); for (let i = n0; i < n1; i++) { const w = i * STRIDE >> 1, N = i * STRIDE, k = ((Math.floor(P[w] * u / h) + 512) * 1024 + Math.floor(P[w + 1] * u / h) + 512) * 1024 + Math.floor(P[w + 2] * u / h) + 512 + (o.i8[N + 10] > 0 ? 1e10 : 0) + o.u8[N + 28] * 2e10 + LIMB[o.u8[N + 12]] * 6e12; let r = M.get(k); if (r === undefined) M.set(k, r = i); else if (P[w + 3] < P[(r * STRIDE >> 1) + 3] && P[w + 3] < 3000 && o.i8[N + 11] > 118) { M.set(k, i); } rep[i] = i; if ((i & 1023) === 1023 && late()) yield; }
      for (let i = n0; i < n1; i++) { const w = i * STRIDE >> 1, N = i * STRIDE; rep[i] = M.get(((Math.floor(P[w] * u / h) + 512) * 1024 + Math.floor(P[w + 1] * u / h) + 512) * 1024 + Math.floor(P[w + 2] * u / h) + 512 + (o.i8[N + 10] > 0 ? 1e10 : 0) + o.u8[N + 28] * 2e10 + LIMB[o.u8[N + 12]] * 6e12); } if (late()) yield;
      for (let q = a; q < b; q += 3) { const x = rep[o.I[q]], y = rep[o.I[q + 1]], z = rep[o.I[q + 2]]; if (x !== y && y !== z && x !== z) out.push(x, y, z); } if (late()) yield; } return out;
  }
  /* ================= 9. drawn ================= */
  let prog = null;
  function program() {
    if (prog) return prog.p ? prog : null;
    try { prog = mkProg(`precision highp float;
 attribute vec4 aQ,aN;attribute vec4 aJ,aW,aM;attribute vec4 aA,aB,aK;uniform mat4 uVP;uniform vec3 uCam,uO[26];uniform float uNear;
 varying vec4 vN;varying vec3 vP;varying float vD;varying vec4 vE,vA,vB,vK;
#define aP (aQ.xyz*1.2+vec3(0.,1.,0.))
 ${rig97BoneSrc()}
 mat3 m3(mat4 m){return mat3(m[0].xyz,m[1].xyz,m[2].xyz);}
 void main(){vec3 p0=aP;mat4 A=boneAt(aJ.x),B=boneAt(aJ.y),C=boneAt(aJ.z),D=boneAt(aJ.w);
 vec4 p=(A*vec4(p0-uO[int(aJ.x+.5)],1.))*aW.x+(B*vec4(p0-uO[int(aJ.y+.5)],1.))*aW.y+(C*vec4(p0-uO[int(aJ.z+.5)],1.))*aW.z+(D*vec4(p0-uO[int(aJ.w+.5)],1.))*aW.w;
 mat3 R=m3(A)*aW.x+m3(B)*aW.y+m3(C)*aW.z+m3(D)*aW.w;vec3 nw=normalize(R*aN.xyz),tl=A[1].xyz-B[1].xyz;float up=uO[int(aJ.x+.5)].y>uO[int(aJ.y+.5)].y?1.:-1.,arm=max(step(2.5,aJ.x)*step(aJ.x,6.5)+step(17.5,aJ.x),step(2.5,aJ.y)*step(aJ.y,6.5)+step(17.5,aJ.y));/* bent together (not apart) between two joints: short folds */vN=vec4(nw,smoothstep(.06,.62,mix(dot(tl,nw)*up,length(tl)*.7,min(arm,1.)))*min(1.,aW.x*aW.y*4.4));vP=p.xyz;vD=length(vP-uCam);
 vE=vec4(aM.xy*4.,aQ.w*.06,aM.z*.06);vA=vec4(aA.rgb*aA.rgb,aA.a*16.);vB=vec4(aB.rgb*aB.rgb,aB.a);vK=vec4(floor(aK.x*255.+.5),floor(aK.y*255.+.5),aK.z,aN.w);
 vec3 q=vP+(uCam-vP)*(min(uNear,vD*.02)/max(vD,.05));gl_Position=uVP*vec4(vP,1.);vec4 z=uVP*vec4(q,1.);gl_Position.z=z.z/z.w*gl_Position.w;}`,
 `${CM.ext}precision highp float;
 uniform vec3 uCam;uniform float uDirt,uBlood,uWet,uAlpha,uFeet;uniform vec4 uRag16;
 varying vec4 vN;varying vec3 vP;varying float vD;varying vec4 vE,vA,vB,vK;${FOGF}${LS.glsl}${CM.glsl}
 float rgH(vec2 p){p=fract(p*vec2(.1031,.1130)+uRag16.w);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float rgN(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(rgH(i),rgH(i+vec2(1.,0.)),f.x),mix(rgH(i+vec2(0.,1.)),rgH(i+vec2(1.,1.)),f.x),f.y);}
 void main(){vec3 v=normalize(uCam-vP),g=normalize(vN.xyz);float oc=clamp(vK.w,0.,1.),kind=vK.x;if(kind>8.5){gl_FragColor=vec4(post(vec3(.050,.020,.011),vD),oc*.62*uAlpha);return;}float e=vE.z,se=vE.w;
 ${LS.der ? 'vec3 fa=cross(dFdx(vP),dFdy(vP));if(dot(fa,v)<0.)fa=-fa;bool bk=dot(fa,g)<-.15;' : 'bool bk=dot(g,v)<-.2;'}if(bk){g=-g;oc*=.45;if(kind<.5)kind=1.;}
 e=e>.0295?.33+(e-.0295):e>.02?e+(e-.02)*31.6:e;if(abs(se)>.055)se=9.;
 vec3 al;vec2 b;float ro,cav,a;clothMat(kind,vE.xy,e,se,vec4(vA.a,vB.a,vK.y,vK.z),vA.rgb,vB.rgb,al,b,ro,cav,a);
 /* the Pale (055zzzzzzze; x how torn, y how dirty, z how much blood, w whose): strips hang and are missing from the hem up, never above the thigh */
 float rb=0.;if(uRag16.x>.001){float u=vE.x,w=vE.y,hh=vP.y-uFeet,lo=1.-smoothstep(.46,.74,hh),s0=rgN(vec2(u*34.,w*2.1)),s1=rgN(vec2(u*11.+7.,w*1.3+3.)),s2=rgN(vec2(u*150.,w*19.));rb=s0*.5+s1*.34+s2*.16;
  a*=1.-smoothstep(.0,.05,uRag16.x*lo*(.34+.66*(1.-smoothstep(.0,.62,hh)))-rb*1.02+.02);a*=1.-step(.5,uRag16.x)*(1.-smoothstep(.0,.030,e))*step(.52,s2*.6+s0*.4);}
 a*=uAlpha;if(a<.42)discard;float cr=vN.w*(1.-step(3.5,kind))*smoothstep(.004,.018,vE.z);if(cr>.02){float q=vE.y*230.+sin(vE.x*31.)*1.5+sin(vE.x*83.+vE.y*40.)*.7,w=sin(q);b.y+=cos(q)*cr*.55;b.x+=cos(q)*cr*.14*sin(vE.x*31.);oc*=1.-cr*.42*(.5-.5*w);}
 vec3 n=g;${LS.der ? 'lsFrame(vP,vE.xy);n=lsBend(g,b);' : ''}
 float h=vP.y-uFeet,gr=.5+.5*sin(vP.x*127.+vP.z*47.)*sin(vP.y*139.),dirt=clamp(uDirt*(.3+.4*gr)*(.2+.8*(1.-smoothstep(.1,.9,h))),0.,.65);al=mix(al,al*vec3(.30,.20,.13)+vec3(.0035,.0024,.0016),dirt);
 if(uRag16.y>.001){float d0=rgN(vE.xy*9.+2.)*.5+rgN(vE.xy*27.+5.)*.3+rgN(vE.xy*90.)*.2,k=clamp(uRag16.y*(.42+.5*(1.-smoothstep(.1,1.3,h)))+(d0-.5)*1.1,0.,1.);float gy=dot(al,vec3(.3,.55,.15));al=mix(al,vec3(gy)*vec3(1.12,.98,.80),.45);al=mix(al,al*vec3(.26,.225,.20)+vec3(.0075,.0055,.0040),k*.92);
  float bd=uRag16.z*smoothstep(.80,1.05,h)*(1.-smoothstep(1.36,1.52,h))*1.5+uRag16.z*.55*smoothstep(.55,.75,rgN(vE.xy*5.+11.))-d0*.95;al=mix(al,mix(al*vec3(.42,.20,.14),vec3(.014,.0048,.0034),smoothstep(.12,.40,bd)),smoothstep(.02,.16,bd)*.9);}
 vec3 c=pow(max(al,vec3(0.)),vec3(.4545));float stain=uBlood*(.35+.45*gr)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h));c=mix(c,vec3(.12,.004,.003),clamp(stain,0.,.85));al=c*c*(c*.2+.8);
 float wet=clamp(uWet*.16*6.25,0.,1.);al*=mix(1.,.46,wet);ro=mix(ro,.42,wet*.85);oc*=1.-cav;lsLight(0.);vec3 l=lsCloth(al,n,v,ro,oc,wet);gl_FragColor=vec4(post(lsOut(l),vD),uAlpha);}`); }
    catch (e) { api.err = 'program ' + String(e && e.message || e).slice(0, 900); prog = { p: null }; } return prog.p ? prog : null;
  }
  let crowd = 1;   /* a full supper table: everyone's fine version only as near as the frame can carry */
  function draw(e, y, L, near, R, dist) {
    const pr = program(); if (!pr || !pr.u.uVP) return false; const u = pr.u, a = pr.a, eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), bl = gl.isEnabled(gl.BLEND), cull = gl.isEnabled(gl.CULL_FACE);
    LS._pr = pr; gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], e.O); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L);
    gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uDirt, R.dirt || 0); gl.uniform1f(u.uBlood, R.blood || 0); if (u.uRag16) { const q = api.rag && e.dn && e.dn.cann ? api.rag(e.dn) : null; if (q) gl.uniform4fv(u.uRag16, q); else gl.uniform4f(u.uRag16, 0, 0, 0, 0); } gl.uniform1f(u.uWet, Math.max(R.wet || 0, (R.rain || 0) * .9)); gl.uniform1f(u.uNear, near);
    if (!bl) gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (cull) gl.disable(gl.CULL_FACE); CM.bind(pr);
    enableAttrs(a.aQ, a.aN, a.aJ, a.aW, a.aM, a.aA, a.aB, a.aK); gl.bindBuffer(gl.ARRAY_BUFFER, e.vb);
    gl.vertexAttribPointer(a.aQ, 4, gl.SHORT, true, STRIDE, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, STRIDE, 8); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, STRIDE, 12); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, STRIDE, 16);
    gl.vertexAttribPointer(a.aM, 4, gl.SHORT, true, STRIDE, 20); gl.vertexAttribPointer(a.aA, 4, gl.UNSIGNED_BYTE, true, STRIDE, 28); gl.vertexAttribPointer(a.aB, 4, gl.UNSIGNED_BYTE, true, STRIDE, 32); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, STRIDE, 36);
    const lo = low(), k = dist > (lo ? 6 : 13) * crowd ? 2 : dist > (lo ? 1.8 : 4) * crowd ? 1 : 0, q = e.lod[k]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e.ib); gl.drawElements(gl.TRIANGLES, q[1], gl.UNSIGNED_SHORT, q[0] * 2);
    CM.unbind(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); if (!bl) gl.disable(gl.BLEND); api.draws++; api.tris += q[1] / 3; return true;
  }

  /* ================= 10. made, kept and freed ================= */
  const low = () => { try { return (S.quality ?? 1) === 0 || HU.res < .7; } catch (_) { return false; } }, room = () => (S.quality ?? 1) === 0 ? 9 : 24, reach = () => low() ? 10 : 24;   /* a cut set of clothes is 0.4 MB. low() also follows how finely the person now being drawn is made (HU.res): asked there, the room shrank to nine whenever somebody far off was drawn, and others lost their clothes */
  const caught = new Map(), skins = api.sets; let job = null, frame = 0, clock = 0, mine = null, kids = null, taken = null;
  api.usable = () => api.on && S.garb16 !== false && S.dress16 !== false && S.cloth16 !== false && S.cloth117 !== false && CM.on !== false && !!CM.glsl && !(prog && !prog.p);
  /* whose clothes these are: the Keilan, in the hide and rush of 032. The mixed and mainland dress is not cut here */
  const lookAt = new WeakMap(); function lookOf(dn, age) { const k = (dn._v || 0) * 1000 + (age ?? 30); let c = lookAt.get(dn); if (c && c.k === k && c.f > frame - 200) return c.l; let l = isw117LookOf(dn, age); if (l && (l.main || l.mix || !l.L || l.L.forest || l.L.meis || l.L.main || l.L.mix || dn.cann && !dn.face16)) l = null; lookAt.set(dn, { k, f: frame, l }); return l; } api.lookOf = lookOf;
  const keyOf = (dn, age) => dn.uid + ':' + (dn._v || 0) + ':' + ageBucket(age) + ':' + Math.round(dn.fat * 20) + ':' + Math.round(dn.fit * 20);
  /* a body without a model of its own: taken from the build of the old one, as it is drawn. Only pointers to its places and a few bytes a point are kept */
  function take(r, dn, age) {
    const SF = HMB.surf, X = HMB.vx; if (!HMB.built || !SF || !X || !r || r.stride !== 16 || !r.D) return; const n = MB.n, V = r.v, J = new Uint8Array(n * 2), W = new Uint8Array(n), O = rig97Origins(r.D), f = new Float32Array(78), a = HMB.r[0], done = new Uint8Array(n); for (let i = 0; i < 26; i++) f.set(O[i], i * 3);
    for (let i = 0; i < n; i++) J[i * 2] = J[i * 2 + 1] = SF.BN[i];
    for (let k = 0; k < X.length; k++) { const i = X[k], o = (a + k) * 16; if (i == null || i < 0 || i >= n || done[i] || o + 15 >= V.length) continue; const m = V[o + 12] % 32; if (m > .2 && done[i] === 0 && k > X.length * .75 && m !== 15) continue; done[i] = 1; const b = Math.min(55, Math.floor(V[o + 9] + .02)), b2 = Math.min(55, Math.floor(V[o + 10] + .02)); J[i * 2] = b > 25 ? b < 41 ? 19 : 21 : b; J[i * 2 + 1] = b2 > 25 ? b2 < 41 ? 19 : 21 : b2; W[i] = Math.round(Math.max(0, Math.min(1, V[o + 11])) * 255); }
    if (caught.size >= (low() ? 18 : 48)) { let k = null, t = 1e18; for (const [q, c] of caught) if (c.t < t) { t = c.t; k = q; } caught.delete(k); }
    caught.set(keyOf(dn, age), { P: SF.W, N: SF.WN, J, W, O: f, K: r.D.H / 1.75, t: performance.now() });
  }
  function bodyOf(c) {
    const n = c.P.length / 3, P = new Float32Array(n * 3), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), RG = MB.R.b0, T = Int32Array.from(MB.idx.subarray ? MB.idx.subarray(RG[0], RG[0] + RG[1]) : MB.idx.slice(RG[0], RG[0] + RG[1])), up = .0008 * c.K;
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = c.P[i * 3 + k] + c.N[i * 3 + k] * up; J[i * 4] = c.J[i * 2]; J[i * 4 + 1] = c.J[i * 2 + 1]; W[i * 4 + 1] = c.W[i]; W[i * 4] = 255 - c.W[i]; } return { P, J, W, T, n, O: c.O, K: c.K };
  }
  function modelBody(J, ab) {   /* the body of someone with a model of their own (PEOPLE16): everything below the neck */
    const [o, l] = J.blocks.skin, n = l / 48, F = new Float32Array(ab, o, l / 4), U = new Uint8Array(ab, o, l), [io, il] = J.blocks.skinI, I = new Uint16Array(ab, io, il / 2), at = new Int32Array(n).fill(-1), T = new Int32Array(J.n - J.head), P = new Float32Array(n * 3), JJ = new Uint8Array(n * 4), W = new Uint8Array(n * 4); let m = 0;
    for (let i = J.head; i < J.n; i++) { const v = I[i]; if (at[v] < 0) { at[v] = m; for (let k = 0; k < 3; k++) P[m * 3 + k] = F[v * 12 + k]; for (let k = 0; k < 4; k++) { JJ[m * 4 + k] = U[v * 48 + 20 + k]; W[m * 4 + k] = U[v * 48 + 24 + k]; } m++; } T[i - J.head] = at[v]; }
    const O = new Float32Array(78); J.origins.forEach((q, i) => { if (i < 26) O.set(q, i * 3); });
    let spot = null, best = 1e9; const U16 = new Uint16Array(ab, o, l / 2), ty = O[40] - .035, tx = .03; for (let i = J.head; i < J.n; i++) { const v = I[i], dx = Math.abs(F[v * 12]) - tx, dy = F[v * 12 + 1] - ty, dz = F[v * 12 + 2] < O[41] ? 0 : .2, d = dx * dx + dy * dy + dz; if (d < best) { best = d; spot = [U16[v * 24 + 8] / 65535, U16[v * 24 + 9] / 65535]; } }
    return { spot, P: P.subarray(0, m * 3), J: JJ.subarray(0, m * 4), W: W.subarray(0, m * 4), T, n: m, O, K: (O[7] + .22) / 1.75 };
  }
  function* make(e) {
    const t0 = performance.now(), B = e.body; e.body = null; yield; const M = yield* measure(B); yield; const w = wearOf(e.dn, e.look), mat = stuffOf(w), o = packer(), all = []; w.model = e.model;
    yield* dress(M, w, mat, s => { all.push(s); }); yield; for (const s of all) { yield* pack(o, s, mat.all); if (late()) yield; } if (o.n > 65535) throw Error('too many points ' + o.n);
    const K = M.K, mid = yield* fewer(o, .010 * K, .45); yield; const far = yield* fewer(o, .024 * K, .55); yield; const I = new Uint16Array(o.I.length + mid.length + far.length); I.set(o.I); I.set(mid, o.I.length); I.set(far, o.I.length + mid.length); yield;
    const buf = (t, d) => { const q = t === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING, was = gl.getParameter(q), b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); gl.bindBuffer(t, was); return b; };
    e.vb = buf(gl.ARRAY_BUFFER, new Uint8Array(o.b, 0, o.n * STRIDE)); yield; e.ib = buf(gl.ELEMENT_ARRAY_BUFFER, I); e.lod = [[0, o.I.length], [o.I.length, mid.length], [o.I.length + mid.length, far.length]]; e.O = B.O; e.points = o.n;
    e.shape = { O: B.O, K, y0: M.C.y0, dy: M.C.dy, NS: M.C.ns, NA, r: M.C.r, zc: M.C.cz }; e.state = 1; api.made++; api.last = { who: w.cut, name: e.look.name, ms: Math.round(performance.now() - t0), points: o.n, tris: e.lod.map(q => q[1] / 3) };
  }
  function free(e) { if (e.vb) gl.deleteBuffer(e.vb); if (e.ib) gl.deleteBuffer(e.ib); e.vb = e.ib = null; if (job && job.e === e) job = null; skins.delete(e.key); }
  api.free = free; const own = new WeakMap(); api.body = dn => { const e = own.get(dn); return e && e.state === 1 ? e.shape : null; }; api.covers = dn => kids === dn;
  function ask(key, dn, look, model, dist) {
    let e = skins.get(key); if (e) { e.used = clock; e.d = dist; return e; } if (dist > reach()) return null;
    if (skins.size >= room()) { let far = null; for (const q of skins.values()) if (q.state !== 0 && q.state !== 2 && (!far || (q.used < clock - 900 ? 1e6 : q.d) > (far.used < clock - 900 ? 1e6 : far.d))) far = q; if (!far || far.used >= clock - 900 && far.d < dist + 4) return null; free(far); }
    skins.set(key, e = { key, dn, look, model, state: 0, used: clock, d: dist, vb: null, ib: null, lod: null, body: null, O: null }); return e;
  }
  /* clothes a scene is about to need (055zzzl): asked for minutes before, cut in what little time a picture has left over when nobody else waits, and kept until they are worn */
  api.early = (dn, age, model) => { if (!api.usable() || !dn || skins.size > room() - 3) return false; const look = lookOf(dn, age); if (!look) return false; const key = model ? (PEOPLE16.sewn(model) ? 'sewn:' : 'model:') + model : keyOf(dn, age), e = skins.get(key);
    if (e) { if (e.used < performance.now()) e.used = performance.now() + EARLY; return true; } skins.set(key, { key, dn, look, model: model || null, state: 0, used: performance.now() + EARLY, d: 99, vb: null, ib: null, lod: null, body: null, O: null }); return true; };
  function start(e) {
    if (e.model && String(e.model).startsWith('made:')) { e.body = typeof MADEDRAW16 !== 'undefined' ? MADEDRAW16.bodyOf(e.model) : null; if (!e.body) { skins.delete(e.key); return; } e.spot = e.body.spot; e.state = 2; return; }   /* made in the creator (055zzz7g) */
    if (e.model) { e.state = 3; const J = PEOPLE16.sets.get(e.model)?.J; if (!J) { e.state = 0; if (e.used > clock) e.d++; return; } fetch('characters/people/' + e.model + '.bin').then(r => { if (!r.ok) throw Error('bin ' + r.status); return r.arrayBuffer(); }).then(ab => { e.body = modelBody(J, ab); e.spot = e.body.spot; e.state = 2; }).catch(x => { e.state = -1; api.err = String(x && x.message || x); }); return; }
    const c = caught.get(e.key); if (!c) { if (e.used > clock) e.d++; else skins.delete(e.key); return; } c.t = clock;   /* their body or their model isn't there yet: the next one's turn */ e.body = bodyOf(c); e.state = 2;
  }
  let was = 0, pace = 16; const EARLY = 3e5;
  function work(give) {
    if (!job) { let b = null; for (const e of skins.values()) if ((e.state === 0 || e.state === 2) && (!b || e.d < b.d)) b = e; if (!b) return; if (b.state === 0) return start(b); job = { e: b, g: make(b) }; }
    const t = performance.now(); let calm = job.e.used > clock; if (calm) for (const e of skins.values()) if (e !== job.e && e.used <= clock && (e.state === 0 || e.state === 2)) calm = false;
    const ms = give || (typeof CHARLAB !== 'undefined' && CHARLAB.on ? 14 : calm ? 1.5 : low() ? 2 : pace < 18 ? 5 : 3); until = t + ms;
    try { while (performance.now() < until) if (job.g.next().done) { job = null; break; } } catch (x) { api.err = String(x && x.stack || x).slice(0, 500); if (job) { job.e.state = -1; job.e.body = null; } job = null; } api.worst = Math.max(api.worst, performance.now() - t);
  }
  api.tick = () => { frame++; clock = performance.now(); work(); };   /* the lab has no frame of the game's own */
  /* behind a dark (WARM16, 055zzzzzzz): whoever is within so many metres and not dressed yet, with ms to do something about it. Says how many still wait */
  const cutTo = e => !e.model || typeof CLOTH16 === 'undefined' || CLOTH16.known(e.dn, e.model);   /* and the outline their hanging clothes are cut to */
  api.hurry = (ms, within) => { if (!api.usable()) return 0; clock = performance.now(); let n = 0; for (const e of skins.values()) if (e.d < within && (e.state === 0 || e.state > 1 || e.state === 1 && !cutTo(e))) { n++; if (e.state === 0) start(e); } if (n && ms) work(ms); return n; };
  /* until everything asked for is there (tests, the lab) */
  api.finish = () => { let n = 0; while (n++ < 4000 && [...skins.values()].some(e => e.state === 0 || e.state === 2)) work(); return api.last; };
  if (typeof HH !== 'undefined' && typeof huProg === 'function') {
    /* the body's program leaves out what GARB16 replaces: 1 the old fitted clothes (marked triangles), 2 all of the old body */
    /* and the skin under new clothes counts as a little deeper than it is: SINK below says why */
    const OLDSINK = ['float sink16(float b){b=floor(b+.02);return abs(b-7.)<.5||abs(b-9.)<.5?.038:b<1.5||b>10.5&&b<12.5?.014:0.;}\nvoid main(){float w=aJ.y;', 'vV=uCam-wp.xyz;vD=length(vV);if(uGarb16>.5&&uGarb16<1.5&&mt<.5){float s16=min(mix(sink16(aB),sink16(aJ.x),w),vD*.03);if(s16>0.){vec4 q16=uVP*vec4(wp.xyz-vV*(s16/max(vD,.05)),1.);gl_Position.z=q16.z/q16.w*gl_Position.w;}}'];
    const prog0 = huProg; huProg = function () { if (HU.prog) return HU.prog; const mk = mkProg; mkProg = function (v, f) { if (v.split('void main(){float w=aJ.y;').length === 2 && v.split('vV=uCam-wp.xyz;vD=length(vV);').length === 2) v = v.replace('void main(){float w=aJ.y;', OLDSINK[0]).replace('vV=uCam-wp.xyz;vD=length(vV);', OLDSINK[1]); return mk.call(this, v.replace('uniform float uFeet', 'uniform float uGarb16;uniform float uFeet').replace('gl_Position=uBare16>.5&&', 'gl_Position=(uGarb16>1.5||uGarb16>.5&&fract(mt+.01)>.1)?vec4(2.,2.,2.,1.):uBare16>.5&&'), f); }; try { return prog0.apply(this, arguments); } finally { mkProg = mk; } }; HU.prog = null;
    const FIT = new Set(['isl-top', 'isl-trim', 'isl-sash', 'isl-sandal']);
    HH.on('mbGarments:filter', function (G) { if (api.usable() && Array.isArray(G)) for (const q of G) if (q && FIT.has(q.k)) q.over16 = 1; return G; }, { id: 'mbGarments@garb16', owner: 'claudeB', order: 900000, stage: 'mbGarments#islandwear117' });
    /* Which of two is seen, the skin or the cloth on it, is asked at every point, and a bent back, a raised arm or a knee can stand a finger's breadth outside a hide that was cut to it standing. What
       clothes lie on therefore counts as a little deeper than it is: trunk, thighs and, under a cape or a shawl, the upper arms (uSink16, metres). Hands, forearms, neck, shins and face do not: a hand on
       a skirt stays in front of it. Nothing moves, only the answer to that question (29 Dec 2026; tests/clothes-through.cjs) */
    const SINK = ` if(uSink16.x>0.){vec4 k=((1.-step(1.5,aJ))+step(10.5,aJ)*(1.-step(12.5,aJ)))*uSink16.x+(vec4(equal(aJ,vec4(7.)))+vec4(equal(aJ,vec4(9.))))*uSink16.y+(vec4(equal(aJ,vec4(3.)))+vec4(equal(aJ,vec4(5.))))*uSink16.z;float s=min(dot(k,aW),vD*.03);
  if(s>0.){vec4 q=uVP*vec4(p.xyz+(p.xyz-uCam)*(s/max(vD,.05)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}}\n`;
    /* the linen painted on the supplied bodies is not Keilan (they had none): while they wear their own clothes it takes the colour of the skin
       beside it, read from their own picture at one place below the throat (uUnd16: where, and on or off; 2: somebody made of parts (055zzz7g), whose skin is even enough to look closer) */
    if (LS.skin) { const skin0 = LS.skin; LS.skin = function () { if (LS.skin.p) return LS.skin.p; const mk = mkProg; mkProg = function (v, f) { const q = ' c=mix(c,vec3(.135,.044,.064)', z = 'gl_Position=uVP*p;\n'; if (v.split(z).length === 2) v = v.replace('uniform mat4 uVP;', 'uniform mat4 uVP;uniform vec3 uSink16;').replace(z, z + SINK); return mk.call(this, v, f.split(q).length === 2 ? f.replace(q, ' if(uKind>.5&&uKind<1.5&&uUnd16.z>.5){vec3 sk=texture2D(uMap,uUnd16.xy,4.).rgb;float kb=c.b/max(c.r,.02)-sk.b/max(sk.r,.02),md=step(1.5,uUnd16.z),li=max(smoothstep(mix(.035,.010,md),mix(.10,.045,md),kb),smoothstep(.62,.72,sk.b/max(sk.r,.02))*smoothstep(.06,.15,-kb));if(uUnd16.w>.9)li=max(li,1.-smoothstep(.085,.150,distance(c,vec3(.361,.243,.149))));if(li>0.){c=mix(c,sk*mix(.90+.10*clamp(c.g*1.3,0.,1.),1.,md),li);cl*=1.-li;n=normalize(mix(n,ng,li));}}' + q).replace('uniform vec4 uGrain;', 'uniform vec4 uGrain,uUnd16;') : f); }; try { return LS.skin.p = skin0.apply(this, arguments); } finally { mkProg = mk; } }; }
    /* Ralena and her sister were painted with a brown wrap, not a pale one (tools/people/cast: wrap): nobody saw it as long as a shirt lay over it */
    const BROWN = new Set(['ralena-young', 'ralena-sister']), under = e => { const pr = LS.skin && LS.skin.p, u = pr && pr.u.uUnd16; if (!u) return; gl.useProgram(pr.p); if (e && e.spot) gl.uniform4f(u, e.spot[0], e.spot[1], String(e.model).startsWith('made:') ? 2 : 1, BROWN.has(e.model) ? 1 : .56); else gl.uniform4f(u, 0, 0, 0, 0);
      const s = pr.u.uSink16; if (s) if (e) { const L = e.look && e.look.L; gl.uniform3f(s, .014, .038, L && (L.cape || L.shawl) ? .022 : 0); } else gl.uniform3f(s, 0, 0, 0); };
    /* and on the bodies without a model: skin above the waist, hide round the hips */
    function unlinen(r, dn, l) {
      const v = r.v, sk = skinCol(dn), q = sk[2] / sk[0] * 1.06 + .012, h = isw117Col(l.skirt && l.skirt.c0, 'dark'), O = rig97Origins(r.D); if (!HMB.built || !HMB.mats) return;
      for (const [a, b, m] of HMB.mats) { if (m !== 0 && m !== 15) continue; if (m === 15 && a > HMB.r[0] + (HMB.surf ? 1e9 : 0)) continue; for (let i = a; i < b; i++) { const o = i * 16; const bn = Math.floor(v[o + 9] + .02), y = v[o + 1] + (O[bn] || O[0])[1], up = y > O[1][1] + .10 * r.D.H / 1.75; if (!(up && m === 15 && y < O[13][1]) && (v[o + 7] < .5 || v[o + 8] < v[o + 6] * q)) continue; if (up) { v[o + 6] = sk[0]; v[o + 7] = sk[1]; v[o + 8] = sk[2]; v[o + 12] = 0; } else { v[o + 6] = h[0] * .7; v[o + 7] = h[1] * .7; v[o + 8] = h[2] * .7; } } }
    }
    /* Anyone under eighteen is covered from shoulder to knee (Jessie), and a shift has two halves, each going with its own thigh (laps): in a long step the inner side of the farther thigh
       stood bare between them, in about one picture in ten, in 1.14.27 and 1.14.29 alike (found by tests/keilan-clothes.cjs, 28 Dec 2026). So what it hangs over is hide too, down to
       the knee (the hem hangs 2 cm lower), like the hips above: no step, no way of sitting and no wind can show skin there */
    function lining(r, dn, l) {
      const v = r.v, K = r.D.H / 1.75, h = isw117Col(l.skirt && l.skirt.c0, 'dark'), O = rig97Origins(r.D), y0 = O[8][1] - .001 * K;
      for (let i = 0; i < r.n; i++) { const o = i * 16; if (v[o + 12] >= .2) continue; const b = Math.floor(v[o + 9] + .02); if (b !== 7 && b !== 9 && b !== 0) continue; const y = v[o + 1] + O[b][1]; if (y < y0 || b === 0 && y > O[1][1]) continue; v[o + 6] = h[0] * .7; v[o + 7] = h[1] * .7; v[o + 8] = h[2] * .7; }
    }
    /* beads and small things were built as part of the body: remember which points they are */
    let bits = null; HH.bodyKeep.push([() => bits, v => { bits = v; }]); if (typeof isw117Details === 'function') { const d0 = isw117Details; isw117Details = function (M, D, dn, age, look) { const a = M.v.length / 10, r = d0.apply(this, arguments); if (look && !look.main && !look.mix && look.L && !look.L.forest && !look.L.meis) bits = [dn.uid, a, M.v.length / 10]; return r; }; }
    HH.on('buildHuman:before', function () { bits = null; }, { id: 'buildHuman@garb16-before', owner: 'claudeB', order: -900001 });
    HH.on('buildHuman:filter', function (r, dn, age) { try { if (dn && api.usable() && r && r.stride === 16 && lookOf(dn, age)) { if (bits && bits[0] === dn.uid) for (let i = bits[1]; i < bits[2]; i++) r.v[i * 16 + 12] = Math.floor(r.v[i * 16 + 12]) + .25; const k = lookOf(dn, age); unlinen(r, dn, k.L); if (k.age < 18) lining(r, dn, k.L);
      const f = PEOPLEHAIR16.fileOf(dn, age); if (!(f && PEOPLE16.own.has(f))) take(r, dn, age); } } catch (x) { api.err = 'body ' + String(x && x.stack || x).slice(0, 300); } bits = null; return r; }, { id: 'buildHuman@garb16', owner: 'claudeB', order: 900001 });
    /* anyone under eighteen is covered from shoulder to knee, near and far (Jessie) */
    if (typeof isw117Generic === 'function') { const g0 = isw117Generic; isw117Generic = function (dn, role, fem, kid, age) { const L = g0.apply(this, arguments); if (kid || age < 18) { L.top = 'shift'; L.sleeves = 1; if (L.skirt) L.skirt.len = L.skirt.len === 'calf' ? 'calf' : 'knee'; } return L; }; }
    /* Jessie, 29 Dec 2026: "All the undershirts that the women are wearing, take those off ... why are they covering up?" The Keilan had no shirts: those came with the settlers. So a grown Keilan
       woman who wears a shawl wears that alone, and the others a narrow band of hide across the chest: shoulders, back and waist are bare. Chests stay covered in every pose (Jessie, 24 Dec: "without showing
       nudity for the guidelines"), and anyone under eighteen keeps the whole shift. Left as they are: Lina's dress and Aulinai's (their own garments in Jessie's pictures, with nothing over them), and
       the mixed and mainland people. Every drawing asks here, the old bodies too, so near and far agree */
    if (typeof isw117LookOf === 'function') { const l0 = isw117LookOf, AS = new Set(['Lina Fen', 'Aulinai', 'Lisuna']), done = new WeakMap(); api.light = { on: !/[?&]shirts=1/.test(location.search), keep: AS };
      const lighter = L => { L.top = 'band'; L.sleeves = 0; if (L.shawl) { L.topC = L.shawl.c0; L.topEdge = L.shawl.c1; L.light16 = 'shawl'; } else L.light16 = 'band'; return L; };
      isw117LookOf = function (dn, age) { const k = l0.apply(this, arguments); if (!k || !k.fem || k.kid || !api.light.on || k.main || k.mix || k.age < 18 || (age ?? 30) < 18 || AS.has(k.name) || typeof LISUNA_BODY !== 'undefined' && dn.castId === LISUNA_BODY.id) return k; const L = k.L; if (!L || L.main || L.mix || L.forest || L.meis || L.light16) return k;
        if (k.name && ISW117.looks[k.name] === L) { let q = done.get(L); if (!q) done.set(L, q = lighter(Object.assign({}, L))); k.L = q; } else lighter(L); return k; }; }
    /* under a sewn dress the old skirt goes. It is taken out as the state is asked for, not before: whoever takes a new pose gets a new state in the middle of a drawing
       (032, isw117State), and with the old order that first picture still had the old skirt in it */
    if (typeof isw117Draw === 'function') { const w0 = isw117Draw, s0 = isw117State, back = []; let bare = false;
      isw117State = function () { const st = s0.apply(this, arguments); if (!bare || !st || st.pieces === st.g16) return st;
        if (st.g16of !== st.pieces) { st.g16of = st.pieces; st.g16 = st.pieces.filter(p => p.kind !== 'skirt' && p.kind !== 'over' && p.kind !== 'tie'); st.g16sim = null; }
        back.push(st, st.sim16); st.pieces = st.g16; st.sim16 = st.g16sim; return st; };
      isw117Draw = function (dn) { if (kids !== dn || !dn || bare) return w0.apply(this, arguments); bare = true;
        try { return w0.apply(this, arguments); } finally { bare = false; for (let i = 0; i < back.length; i += 2) { const st = back[i]; st.g16sim = st.sim16; st.sim16 = back[i + 1]; st.pieces = st.g16of; } back.length = 0; } }; }
    /* a body of their own and the clothes cut for it come together, or not at all yet: until 29 Dec 2026 the old clothes, cut for the old body, were drawn over the new one until the new ones were cut, and
       skin and old hide went through one another at shoulder, chest, belt and foot. Jessie: "they either have to like fit, be baggy, or be tight, but never going through." So whoever isn't dressed yet
       is drawn whole as before, body and clothes that belong together, and changes once (`whole` counts those pictures) */
    let years = 30; api.whole = 0;
    const dressed = (dn, name, dist, opts) => {
      if (!dn || !api.usable() || opts && (opts.pale && !dn.storyWear16 && !dn.face16 || opts.corpse63 && PEOPLE16.gone(dn)) || PEOPLE16.sewn(name) || typeof WEAR16 !== 'undefined' && WEAR16.wearing(dn)) return true;
      const m = PEOPLE16.sets.get(name); if (!m || m.state !== 1) return true; const look = lookOf(dn, years); if (!look) return true;   /* no model there yet, or not in the Keilan's own clothes: nothing to wait for */
      const e = ask('model:' + name, dn, look, name, dist), cut = CLOTH16.known(dn, name); if (e && e.state === 1 && cut && dist < reach() * 1.15) return true;
      m.used = m.drawn = performance.now(); m.at = dist; if (dist < m.d) m.d = dist; if (dist < reach() * 1.15) api.whole++;   /* further off nothing is cut for them, so nobody need wait for it (a picture in the studio did, a minute each time) */ return false;
    };
    api.dressed16 = dressed;   /* asked by 055zzzzzzze: one of the Pale is not shown in an old body while the new clothes are being cut */
    const take0 = PEOPLE16.take, drop0 = PEOPLE16.drop; PEOPLE16.take = function (dn, name, dist, opts) { return taken = dressed(dn, name, dist, opts) && take0.apply(this, arguments) || null; }; PEOPLE16.drop = function () { taken = null; return drop0.apply(this, arguments); };
    HH.on('drawHumanMesh:before', function (dn, age) { taken = null; mine = null; kids = null; years = age ?? 30; HU.now16 = HU.over16 = null; }, { id: 'drawHumanMesh@garb16-first', owner: 'claudeB', order: 899999 });
    HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
      const u = HU.prog && HU.prog.u; if (!u || !u.uGarb16) return; let hide = 0;
      /* a dress sewn for someone (055zzz7b) is all they wear: the old clothes and the old skirt go, whatever the cloth settings say. The Pale keep their old
         rags, but not the ones the story knows by name: Aulinai has her own dress, Lisuna's cord and Lisuna's braid */
      const m = taken, no = opts && (opts.eyes16 || opts.armsOnly63 || opts.legsOnly1411 || opts.corpse63 && PEOPLE16.gone(dn)), sewn = !no && !!dn && !!m && !!PEOPLE16.sewn(m.name); if (sewn) { hide = 2; kids = dn; }
      try { if (dn && !no && api.usable() && !(opts && opts.pale && !sewn && !dn.storyWear16 && !dn.face16)) { const look = lookOf(dn, age); if (look) {
        const d = Math.hypot(x - camEx, z - camEz), f = m ? m.name : null, own_ = !m && (() => { const q = PEOPLEHAIR16.fileOf(dn, age); return !!q && PEOPLE16.own.has(q); })(), e = own_ ? null : (q => !m || !m.pb ? q : q && q.state === 1 ? m.garb = q : m.garb && m.garb.vb ? m.garb : q)(ask(m ? (sewn ? 'sewn:' : 'model:') + f + (m.cut || '') : keyOf(dn, age), dn, look, f, d));
        if (e && e.state === 1 && d < reach() * 1.15) { mine = e; own.set(dn, e); hide = m ? 2 : 1; if (m) under(e); if (look.age < 18) kids = dn; } } } } catch (q) { mine = null; hide = 0; api.err = 'before ' + String(q && q.stack || q).slice(0, 300); }
      gl.useProgram(HU.prog.p); gl.uniform1f(u.uGarb16, hide); HU.now16 = dn; HU.over16 = hide > 1 ? dn : null;   /* nothing of the old body shows: 055zzzzzzx need not send it */
    }, { id: 'drawHumanMesh@garb16', owner: 'claudeB', order: 900001 });
    /* while a scene is still behind its first dark (055zzz7b), whoever is near gets dressed there, where a pause is not seen; that dark ends by itself after nine seconds */
    if (PEOPLE16.ready) { const r0 = PEOPLE16.ready; PEOPLE16.ready = function () { if (!r0.apply(this, arguments)) return false; if (!api.usable() || !document.getElementById('arriving16')) return true; clock = performance.now(); let wait = false; for (const e of skins.values()) if (e.d < 9 && (e.state === 0 || e.state > 1 || e.state === 1 && !cutTo(e))) { wait = true; if (e.state === 0) start(e); } if (wait) work(60); return !wait; }; }
    const wetOf = new WeakMap(), rd = k => { const hp = HU.prog; return hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0; };
    HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
      const e = mine; mine = null; if (!e || !dn) return; if (e.model) under(null); L = L || {}; let R = CM.people && CM.people.get(dn); if (!R) { R = wetOf.get(dn); if (!R) wetOf.set(dn, R = { n: 0, wet: 0, dirt: 0, blood: 0 }); if ((R.n++ & 15) === 0) { R.wet = rd('uBathWet'); R.dirt = rd('uDirt'); R.blood = rd('uBlood'); } }
      try { if (!draw(e, y, L, e.model ? .009 : .013, R, Math.hypot(x - camEx, z - camEz))) e.state = -1; } catch (q) { e.state = -1; CM.unbind(); api.err = 'draw ' + String(q && q.stack || q).slice(0, 400); }
      PEOPLEHAIR16.handBack(dn, age, ok, eff);
    }, { id: 'drawHumanMesh@garb16after', owner: 'claudeB', order: 900020 });
    HH.on('render:before', function () { frame++; clock = performance.now(); pace += (Math.min(60, clock - was) - pace) * .1; was = clock; crowd = api.tris > (low() ? 150e3 : 420e3) ? Math.max(.3, crowd * .94) : Math.min(1, crowd * 1.01); api.crowd = crowd; api.lastDraws = api.draws; api.lastTris = api.tris; api.draws = api.tris = 0; if (!api.usable()) { if (S.garb16 === false && skins.size) for (const e of [...skins.values()]) free(e); return; } work(); if ((frame & 31) === 0) for (const e of skins.values()) if (e.state === 1 && e.used > clock) cutTo(e);   /* clothes made beforehand (early) want that outline beforehand as well: asked for only when they were first drawn, the old body stood there for one to three pictures, and one more was made to be drawn once (29 Dec 2026) */ if ((frame & 127) === 0) for (const e of [...skins.values()]) if (clock - e.used > 3e5 && e.state !== 3) free(e);   /* five minutes: Ralena's memory of the raid lasts a minute and a half, and after one minute everybody at the supper had to be dressed anew (28 Dec 2026) */ }, { id: 'render@garb16', owner: 'claudeB', order: 9, stage: 'render#light116' });
  }
  api._ = { near, skinG, HIT, settle, runs, wearOf, stuffOf, make, caught, dress, girdle, cap, frontMap, beads, tucked, packer, pack, fewer, cutter, tops, waist, cuffs, feet, BRIEF, measure, limb, coat, piece, wind, onChart, arc, ribbon, bead, sheet, normals, path, ST, WT, NB, NA, NX, NK, chR, chW, fanR, noise, slice(ms) { until = performance.now() + ms; } };
  try { window.GARB16 = api; } catch (_) {} return api;
})();
