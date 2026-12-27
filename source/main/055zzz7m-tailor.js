/* =====================================================================================================================
   055zzz7m TAILOR16: the clothes of the old wardrobe, taken in to the body of whoever wears them.
   What: every garment the game sews by itself (tunic, doublet, surcoat, hose, trousers, shoes, belt, cloak ...) is laid on the wearer's own skin, a few
   millimetres to three centimetres off it, instead of standing around them. Folds, seams, hems, colours and the way it moves stay as they were.
   Why: Jessie, 25 Dec 2026: "Why does he look so big whenever he has clothes on? I feel like the clothes make him look huge." Measured: those clothes are cut on
   the game's general body, with a waist of 98 cm where his is 67; from the chest they fall straight down, so his waist was gone; and 055zt then pushed every point out by another
   1.8 cm, to keep his old skin from showing through: 11 cm more around the chest, and as much round each arm and leg.
   How: for each point of the cloth the skin under it is looked up in the pose both were made in, and its distance d is made shorter. The new distance always grows with the
   old one, so a belt stays over a tunic and a tunic over the shirt. What hangs free (skirts, aprons, cloaks) is not pressed to the legs: it is taken in around the hips, all
   round and evenly, and falls from there. Then the change is spread over the neighbouring points, so no fold is torn, and the light on the cloth is worked out anew.
   Research (docs/CLOTHING.md): a man of the 1490s wore his doublet close: laced to the hose at the waist, and cut to it [S]. How many millimetres [G].
   Frame rules: done once for an outfit and a body, when it is first put on; nothing while he is drawn.
   ===================================================================================================================== */
const TAILOR_WORK16 = () => {
  const api = { fits: 0, ms: 0, err: null }, CELL = .03, NA = 48, BIN = .02;
  /* where a joint belongs: 0 trunk, 1 left arm, 2 right arm, 3 left leg, 4 right leg */
  const LIMB = new Uint8Array(64); for (const b of [3, 4, 16, 18, 19]) LIMB[b] = 1; for (const b of [5, 6, 17, 20, 21]) LIMB[b] = 2; for (const b of [7, 8, 22, 23]) LIMB[b] = 3; for (const b of [9, 10, 24, 25]) LIMB[b] = 4;
  /* how far off the skin: at least a, at most a + A; s is how much of the first looseness is kept. Trunk, arm, leg, foot */
  const EASE = [[.0055, .015, .30], [.0050, .012, .30], [.0045, .011, .30], [.0050, .009, .45]];
  const ease = (d, z) => { const q = EASE[z], x = d > .25 ? .25 : d, p = x > -.06 ? Math.log(1 + Math.exp(x * 160)) / 160 : 0; return q[0] + q[1] * (1 - Math.exp(-q[2] * p / q[1])); };

  /* the wearer's skin, ready to be asked "what is under this point?". b: { f, n8 (12 floats a point: place, then the normal as bytes), n, part, O (joints) } */
  function skinOf(b) {
    const { f, n8, n, part, O } = b, limb = new Uint8Array(n), g = new Map(), key = (x, y, z) => (x + 64) * 1048576 + (y + 8) * 1024 + z + 512;
    for (let i = 0; i < n; i++) { const p = part[i], x = f[i * 12]; if (p === 4 && f[i * 12 + 1] > O[14][1] + .05) { limb[i] = 9; continue; } limb[i] = p === 0 || p === 4 ? 0 : p < 4 ? (x < 0 ? 1 : 2) : x < 0 ? 3 : 4;
      const k = key(Math.floor(x / CELL), Math.floor(f[i * 12 + 1] / CELL), Math.floor(f[i * 12 + 2] / CELL)); let l = g.get(k); if (!l) g.set(k, l = []); l.push(i); }
    /* how wide the body is in every direction at every height, spanned like cloth over the hollows: with and without the arms */
    const NY = Math.ceil(1.6 / BIN), hull = arms => { const R = new Float32Array(NY * NA); for (let i = 0; i < n; i++) { const l = limb[i]; if (l === 9 || !arms && (l === 1 || l === 2) || part[i] === 3) continue; const x = f[i * 12], y = f[i * 12 + 1], z = f[i * 12 + 2] - mid(b, y), k = Math.floor(y / BIN), a = Math.floor((Math.atan2(z, x) / 6.2831853 + .5) * NA) % NA, r = Math.hypot(x, z); for (let q = k - 1; q <= k + 1; q++) if (q >= 0 && q < NY && r > R[q * NA + a]) R[q * NA + a] = r; }
      const c = [], s = []; for (let a = 0; a < NA; a++) { const t = ((a + .5) / NA - .5) * 6.2831853; c.push(Math.cos(t)); s.push(Math.sin(t)); }
      for (let k = 0; k < NY; k++) { const o = k * NA, r0 = R.slice(o, o + NA); for (let a = 0; a < NA; a++) { let best = r0[a]; for (let i = 1; i < NA / 2; i++) for (let j = 1; i + j < NA / 2; j++) { const p = (a - i + NA) % NA, q = (a + j) % NA; if (!r0[p] || !r0[q]) continue; const ax = r0[p] * c[p], az = r0[p] * s[p], ex = r0[q] * c[q] - ax, ez = r0[q] * s[q] - az, den = c[a] * ez - s[a] * ex; if (Math.abs(den) < 1e-9) continue; const t = (ax * ez - az * ex) / den; if (t > best) best = t; } R[o + a] = best; } }
      /* and up and down: a crease or a rib does not show through wool */
      for (let q = 0; q < 3; q++) { const T = R.slice(); for (let k = 1; k < NY - 1; k++) for (let a = 0; a < NA; a++) { const o = k * NA + a, m = T[o - NA], p = T[o + NA]; if (m && p && T[o]) R[o] = Math.max(T[o], (m + p) / 2, (m + 2 * T[o] + p + T[k * NA + (a + 1) % NA] + T[k * NA + (a + NA - 1) % NA]) / 6); } }
      /* what hangs falls from the widest place above it */
      const top = Math.floor((O[0][1] + .02) / BIN); for (let k = top - 1; k >= 0; k--) for (let a = 0; a < NA; a++) R[k * NA + a] = Math.max(R[k * NA + a], R[(k + 1) * NA + a] * .997);
      return R; };
    /* each arm and leg as rings: where its middle is at every height, and how far its skin lies from there in 24 directions */
    const ring = [null]; for (let l = 1; l < 5; l++) { const M = new Float32Array(NY * 2), C = new Float32Array(NY), R = new Float32Array(NY * 24), lo = new Float32Array(NY * 4).fill(9); for (let k = 0; k < NY; k++) lo[k * 4 + 1] = lo[k * 4 + 3] = -9;
      const each = go => { for (let i = 0; i < n; i++) if (limb[i] === l && part[i] !== 3) { const k = Math.floor(f[i * 12 + 1] / BIN); if (k >= 0 && k < NY) go(i, k, f[i * 12], f[i * 12 + 2]); } };
      each((i, k, x, z) => { for (let q = Math.max(0, k - 1); q <= Math.min(NY - 1, k + 1); q++) { const o = q * 4; lo[o] = Math.min(lo[o], x); lo[o + 1] = Math.max(lo[o + 1], x); lo[o + 2] = Math.min(lo[o + 2], z); lo[o + 3] = Math.max(lo[o + 3], z); C[q]++; } }); for (let k = 0; k < NY; k++) if (C[k]) { M[k * 2] = (lo[k * 4] + lo[k * 4 + 1]) / 2; M[k * 2 + 1] = (lo[k * 4 + 2] + lo[k * 4 + 3]) / 2; }
      each((i, k0, x, z) => { for (let k = Math.max(0, k0 - 1); k <= Math.min(NY - 1, k0 + 1); k++) { const u = x - M[k * 2], v = z - M[k * 2 + 1], a = Math.floor((Math.atan2(v, u) / 6.2831853 + .5) * 24) % 24, r = Math.hypot(u, v); if (r > R[k * 24 + a]) R[k * 24 + a] = r; } });
      for (let k = 0; k < NY; k++) { if (!C[k]) continue; const o = k * 24, q = R.slice(o, o + 24); for (let a = 0; a < 24; a++) if (!q[a]) { let s = 1, t = 1; while (s < 24 && !q[(a - s + 24) % 24]) s++; while (t < 24 && !q[(a + t) % 24]) t++; R[o + a] = (q[(a - s + 24) % 24] * t + q[(a + t) % 24] * s) / (s + t); } }
      ring.push({ M, C, R }); }
    return { b, limb, g, key, NY, hull, ring, slim: null, wide: null };
  }
  const step = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mid = (b, y) => { const O = b.O, a = O[7][1], c = O[13][1], t = Math.max(0, Math.min(1, (y - a) / (c - a))); return O[7][2] + .012 + (O[13][2] - O[7][2] - .012) * t; };
  const NB = 8, near = new Int32Array(NB), far = new Float32Array(NB), out = new Float32Array(6);
  /* the skin nearest to (x, y, z), over a few points: its place and which way it faces. A sleeve only asks the arm, but near the shoulder both */
  function under(K, x, y, z, limb) {
    const f = K.b.f, n8 = K.b.n8, O = K.b.O, cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), cz = Math.floor(z / CELL), sh = O[x < 0 ? 3 : 5], hp = O[x < 0 ? 7 : 9], open = Math.hypot(x - sh[0], y - sh[1] - .02, z - sh[2]) < .10, low = y < hp[1] + .06; let n = 0;
    for (let r = 0; r < 6; r++) {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; const l = K.g.get(K.key(cx + i, cy + j, cz + k)); if (!l) continue;
        for (const q of l) { const m = K.limb[q]; if (!(m === limb || open && m < 3 && limb < 3 || limb === 0 && m > 2 && low || limb > 2 && m === 0 && y > hp[1] - .06)) continue; const dx = f[q * 12] - x, dy = f[q * 12 + 1] - y, dz = f[q * 12 + 2] - z, d = dx * dx + dy * dy + dz * dz; if (n < NB) { near[n] = q; far[n++] = d; } else { let w = 0; for (let t = 1; t < NB; t++) if (far[t] > far[w]) w = t; if (d < far[w]) { near[w] = q; far[w] = d; } } } }
      if (n === NB) { let w = 0; for (let t = 0; t < NB; t++) w = Math.max(w, far[t]); if (w <= (r * CELL) * (r * CELL)) break; }
    }
    if (!n) return false; let m = 1e9, W = 0; for (let t = 0; t < n; t++) m = Math.min(m, far[t]); out.fill(0);
    for (let t = 0; t < n; t++) { const q = near[t], w = 1 / (far[t] - m + .00025), o = q * 48 + 12; W += w; out[0] += f[q * 12] * w; out[1] += f[q * 12 + 1] * w; out[2] += f[q * 12 + 2] * w; out[3] += n8[o] * w; out[4] += n8[o + 1] * w; out[5] += n8[o + 2] * w; }
    out[0] /= W; out[1] /= W; out[2] /= W; const l = Math.hypot(out[3], out[4], out[5]) || 1; out[3] /= l; out[4] /= l; out[5] /= l; return true;
  }
  /* V: triangles of cloth, 16 floats a point (place from its joint, normal, colour, joint, second joint, ...), changed in place */
  api.fit = function (V, b) {
    const t0 = performance.now(), nv = V.length / 16, O = b.O, K = b.tailor && b.tailor.f === b.f ? b.tailor.K : (b.tailor = { f: b.f, K: skinOf(b) }).K, ids = new Map(), id = new Int32Array(nv), px = [], bone = [];
    for (let i = 0; i < nv; i++) { const o = i * 16, j = Math.floor(V[o + 9] + .02), x = V[o] + O[j][0], y = V[o + 1] + O[j][1], z = V[o + 2] + O[j][2], k = (Math.round(x * 8e3) + 8192) * 268435456 + Math.round(y * 8e3) * 16384 + Math.round(z * 8e3) + 8192; let q = ids.get(k); if (q === undefined) { ids.set(k, q = bone.length); bone.push(j); px.push(x, y, z); } id[i] = q; }
    const n = bone.length, P = new Float32Array(px), D = new Float32Array(n * 3), up = new Int32Array(n), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < n; i++) up[i] = i;
    for (let t = 0; t < nv; t += 3) { const a = root(id[t]), c = root(id[t + 1]), d = root(id[t + 2]); up[c] = a; up[root(d)] = root(a); }
    /* pieces of cloth: which of them hang free, and which lie over which */
    const piece = new Map(); for (let i = 0; i < n; i++) { const r = root(i); let p = piece.get(r); if (!p) piece.set(r, p = { lo: 9, hi: -9, trunk: 0, n: 0, d: 0, m: 0, z: new Set(), side: 0, hang: false }); p.n++; if (P[i * 3 + 1] > O[12][1]) p.side = Math.max(p.side, Math.abs(P[i * 3])); const y = P[i * 3 + 1], l = LIMB[bone[i]]; if (l === 0) { p.trunk++; if (y < p.lo) p.lo = y; if (y > p.hi) p.hi = y; } p.z.add(l); }
    for (const p of piece.values()) { p.hang = p.trunk === p.n && p.lo < O[7][1] - .06; p.band = !p.hang && p.trunk === p.n; p.wide = p.hang && p.hi > O[13][1] - .12 && p.side > O[5][0] + .04; p.top = !p.hang && p.hi > O[13][1] - .15 && p.lo < O[12][1]; }
    const S0 = new Float32Array(n * 6), S1 = new Float32Array(n * 6), d0 = new Float32Array(n), kind = new Uint8Array(n), arm = O[3][1], foot = Math.max(O[8][1] * .22, .10);
    /* the game's general body holds its arms and legs elsewhere than he does: a sleeve goes round the middle of his own arm */
    const turn = new Map(); const middle = (p, l) => { const k = p.id * 8 + l; let m = turn.get(k); if (m) return m; m = new Float32Array(K.NY * 4).fill(9); for (let q = 0; q < K.NY; q++) m[q * 4 + 1] = m[q * 4 + 3] = -9; for (let i = 0; i < n; i++) if (LIMB[bone[i]] === l && piece.get(root(i)) === p) { const q = Math.floor(P[i * 3 + 1] / BIN); for (let s = q - 1; s <= q + 1; s++) if (s >= 0 && s < K.NY) { const o = s * 4, x = P[i * 3], z = P[i * 3 + 2]; m[o] = Math.min(m[o], x); m[o + 1] = Math.max(m[o + 1], x); m[o + 2] = Math.min(m[o + 2], z); m[o + 3] = Math.max(m[o + 3], z); } } turn.set(k, m); return m; };
    let pid = 0; for (const p of piece.values()) p.id = ++pid;
    for (let i = 0; i < n; i++) { const p = piece.get(root(i)), x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
      /* cloth that hangs, and the trunk of a coat or a shirt, lies on the body's outline: it spans the hollows of the chest, the spine and the seat, as cloth does. At the shoulders, on limbs and in hose it lies on the skin itself */
      const l = LIMB[bone[i]], t = p.hang ? 1 : !p.top && !p.band || l === 1 || l === 2 ? 0 : step(arm - .04, arm - .13, y); let ok = false;
      if (t < 1) { const g = K.ring[l], k = Math.max(0, Math.min(K.NY - 1, Math.floor(y / BIN))), s = !g || !g.C[k] ? 0 : l < 3 ? step(arm - .02, arm - .10, y) : step(O[7][1] - .06, O[7][1] - .14, y); let qx = x, qz = z, dd = 0;
        if (s > 0) { const m = middle(p, l), o = k * 4, cx = (m[o] + m[o + 1]) / 2, cz = (m[o + 2] + m[o + 3]) / 2, u = x - cx, v = z - cz, r = Math.hypot(u, v) || 1e-4, a = (Math.atan2(v, u) / 6.2831853 + .5) * 24 - .5 + 24, a0 = Math.floor(a), w = a - a0, R = g.R[k * 24 + a0 % 24] * (1 - w) + g.R[k * 24 + (a0 + 1) % 24] * w; dd = r - R; const tx = g.M[k * 2] + u / r * (R + .004), tz = g.M[k * 2 + 1] + v / r * (R + .004); qx += (tx - x) * s; qz += (tz - z) * s; }
        if (under(K, qx, y, qz, l)) { ok = true; S0.set(out, i * 6); d0[i] = ((qx - out[0]) * out[3] + (y - out[1]) * out[4] + (qz - out[2]) * out[5]) * (1 - s) + dd * s; if (s > 0) { S1[i * 6] = qx - x; S1[i * 6 + 2] = qz - z; } } }
      if (t > 0) { const R = p.wide ? K.wide || (K.wide = K.hull(true)) : K.slim || (K.slim = K.hull(false)), qz = z - mid(b, y), r = Math.hypot(x, qz) || 1e-4, fy = Math.max(0, Math.min(K.NY - 1.001, y / BIN - .5)), fa = (Math.atan2(qz, x) / 6.2831853 + .5) * NA - .5 + NA, k = Math.floor(fy), a = Math.floor(fa), u = fy - k, v = fa - a, at = (k, a) => R[k * NA + a % NA];
        const w = (at(k, a) * (1 - v) + at(k, a + 1) * v) * (1 - u) + (at(k + 1, a) * (1 - v) + at(k + 1, a + 1) * v) * u, side = qz < 0 ? -1 : 1, deep = r < w * .7 && y < O[7][1] + .10 ? step(w * .7, w * .45, r) : 0, ax = Math.max(0, Math.min(Math.abs(x), w * .95) - .012 * deep) * Math.sign(x), az = side * Math.sqrt(w * w - ax * ax), hx = x / r * w * (1 - deep) + ax * deep, hz = qz / r * w * (1 - deep) + az * deep, hl = Math.hypot(hx, hz) || 1, h = [hx, y, z - qz + hz, hx / hl, 0, hz / hl], g = ok ? t : 1; for (let q = 0; q < 6; q++) S0[i * 6 + q] = ok ? S0[i * 6 + q] * (1 - g) + h[q] * g : h[q]; d0[i] = ok ? d0[i] * (1 - g) + (r - w) * g : r - w; ok = true; }
      if (ok) { kind[i] = p.hang ? 1 : 2; p.d += d0[i]; p.m++; } }
    const order = [...piece.values()].filter(p => p.m); /* hose and breeches innermost, then the coat or the shirt, the shoes, what is tied over them, and last what hangs */ for (const p of order) p.rank = (p.hang ? 4 : p.top && p.z.size > 1 ? 1 : p.trunk && p.z.size > 1 ? 0 : !p.trunk ? 2 : 3) + Math.max(-.4, Math.min(.4, p.d / p.m)); order.sort((a, c) => a.rank - c.rank); order.forEach((p, i) => { p.at = i; }); api.list = order.map(p => [+p.rank.toFixed(3), p.n, p.hang, p.top, p.band, +p.lo.toFixed(2), +p.hi.toFixed(2), +p.side.toFixed(2), [...p.z].join('')]);
    const want = new Float32Array(n);
    for (let i = 0; i < n; i++) { if (!kind[i]) continue; const p = piece.get(root(i)), l = LIMB[bone[i]], y = P[i * 3 + 1], z = l === 0 ? 0 : l < 3 ? 1 : y < foot ? 3 : 2; let e = ease(d0[i], z);
      if (kind[i] === 1) { const h = Math.max(0, O[0][1] + .04 - y); e += Math.max(0, d0[i]) * Math.min(.34, h * .9) + (p.wide ? .012 : 0); }   /* a skirt or a cloak keeps more of its width the lower it hangs */
      want[i] = e; const o = i * 6, x = P[i * 3], pz = P[i * 3 + 2], q = (x + S1[o] - S0[o]) * S0[o + 3] + (y - S0[o + 1]) * S0[o + 4] + (pz + S1[o + 2] - S0[o + 2]) * S0[o + 5], m = e - q; D[i * 3] = S1[o] + S0[o + 3] * m; D[i * 3 + 1] = S0[o + 4] * m; D[i * 3 + 2] = S1[o + 2] + S0[o + 5] * m; }
    /* spread the change over the neighbours, then never nearer to the skin than cloth can lie */
    const A = new Float32Array(n * 3), C = new Float32Array(n);
    for (let pass = 0; pass < 7; pass++) { A.fill(0); C.fill(0); for (let t = 0; t < nv; t += 3) for (let s = 0; s < 3; s++) { const a = id[t + s], c = id[t + (s + 1) % 3]; if (a === c) continue; for (let k = 0; k < 3; k++) { A[a * 3 + k] += D[c * 3 + k]; A[c * 3 + k] += D[a * 3 + k]; } C[a]++; C[c]++; }
      for (let i = 0; i < n; i++) if (C[i]) for (let k = 0; k < 3; k++) D[i * 3 + k] = D[i * 3 + k] * .45 + A[i * 3 + k] / C[i] * .55; }
    /* from the innermost piece to the outermost: over each spot of skin no piece may dip under the ones already laid there */
    const list = order.map(() => []), laid = new Map(), cell = (x, y, z) => K.key(Math.floor(x / .025), Math.floor(y / .025), Math.floor(z / .025)); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] += D[i * 3 + k]; if (kind[i]) list[piece.get(root(i)).at].push(i); }
    const dist = new Float32Array(n); for (const l of list) {
      for (const i of l) { const o = i * 6, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], d = (x - S0[o]) * S0[o + 3] + (y - S0[o + 1]) * S0[o + 4] + (z - S0[o + 2]) * S0[o + 5], m = Math.max(.0035, want[i] - .004) - d; if (m > 0) for (let k = 0; k < 3; k++) P[i * 3 + k] += S0[o + 3 + k] * m;
        if (!under(K, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], LIMB[bone[i]])) { dist[i] = -1; continue; } S1.set(out, o); let q = (P[i * 3] - out[0]) * out[3] + (P[i * 3 + 1] - out[1]) * out[4] + (P[i * 3 + 2] - out[2]) * out[5], w = 0;
        for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) { const v = laid.get(cell(out[0] + a * .02, out[1] + c * .02, out[2] + e * .02)); if (v > w) w = v; }
        if (w && q < w + .005) { const m = Math.min(w + .005 - q, .03); for (let k = 0; k < 3; k++) P[i * 3 + k] += out[3 + k] * m; q += m; } dist[i] = q; }
      for (const i of l) if (dist[i] > 0 && dist[i] < .06) { const o = i * 6, k = cell(S1[o], S1[o + 1], S1[o + 2]); if (!(laid.get(k) > dist[i])) laid.set(k, dist[i]); } }
    /* the pushing left small steps: even them out */
    for (let i = 0; i < n * 3; i++) D[i] = P[i] - px[i]; for (let pass = 0; pass < 3; pass++) { A.fill(0); C.fill(0); for (let t = 0; t < nv; t += 3) for (let s = 0; s < 3; s++) { const a = id[t + s], c = id[t + (s + 1) % 3]; if (a === c) continue; for (let k = 0; k < 3; k++) { A[a * 3 + k] += D[c * 3 + k]; A[c * 3 + k] += D[a * 3 + k]; } C[a]++; C[c]++; }
      for (let i = 0; i < n; i++) if (C[i]) for (let k = 0; k < 3; k++) D[i * 3 + k] = D[i * 3 + k] * .6 + A[i * 3 + k] / C[i] * .4; }
    for (let i = 0; i < n * 3; i++) P[i] = px[i] + D[i];
    for (let i = 0; i < n; i++) { const p = piece.get(root(i)); if (!kind[i] || !p.top && p.rank < 3) continue; const o = i * 6, m = want[i] * .85 + (p.rank >= 3 ? p.n < 200 && !p.hang ? .016 : .009 : 0) - ((P[i * 3] - S0[o]) * S0[o + 3] + (P[i * 3 + 1] - S0[o + 1]) * S0[o + 4] + (P[i * 3 + 2] - S0[o + 2]) * S0[o + 5]); if (m > 0) for (let k = 0; k < 3; k++) P[i * 3 + k] += S0[o + 3 + k] * m; }
    /* a tunic or a coat is closed between the legs: its middle goes with both thighs alike */
    for (let i = 0; i < nv; i++) { const q = id[i], j = bone[q], p = piece.get(root(q)), x = Math.abs(P[q * 3]); if (j !== 7 && j !== 9 || !p.top && !p.hang || x > .07) continue; const o = i * 16, k = j === 7 ? 9 : 7; V[o + 10] = k; V[o + 11] = .5 * (1 - step(0, .07, x)); for (let s = 0; s < 3; s++) V[o + 13 + s] = O[j][s] - O[k][s]; }
    /* the light on it */
    const N = new Float32Array(n * 3); for (let t = 0; t < nv; t += 3) { const a = id[t] * 3, c = id[t + 1] * 3, d = id[t + 2] * 3, ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const o = t * 16 + 3; if (x * V[o] + y * V[o + 1] + z * V[o + 2] < 0) { x = -x; y = -y; z = -z; } for (const k of [a, c, d]) { N[k] += x; N[k + 1] += y; N[k + 2] += z; } }
    for (let i = 0; i < nv; i++) { const o = i * 16, q = id[i], j = Math.floor(V[o + 9] + .02), l = Math.hypot(N[q * 3], N[q * 3 + 1], N[q * 3 + 2]) || 1; for (let k = 0; k < 3; k++) { V[o + k] = P[q * 3 + k] - O[j][k]; V[o + 3 + k] = N[q * 3 + k] / l; } }
    api.fits++; api.ms = +(performance.now() - t0).toFixed(1); api.points = n; api.pieces = piece.size; return V;
  };
  /* how far round the cloth is at height y, taut like a tape, without the sleeves (for the test) */
  api.girth = function (V, O, y) { const q = []; for (let i = 0; i < V.length; i += 16) { const j = Math.floor(V[i + 9] + .02); if (LIMB[j] === 1 || LIMB[j] === 2 || Math.abs(V[i + 1] + O[j][1] - y) > .015) continue; q.push([V[i] + O[j][0], V[i + 2] + O[j][2]]); } if (q.length < 3) return 0;
    q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = l => { const h = []; for (const p of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }; const h = half(q).concat(half(q.reverse())); let s = 0; for (let i = 0; i < h.length; i++) { const p = h[i], r = h[(i + 1) % h.length]; s += Math.hypot(p[0] - r[0], p[1] - r[1]); } return s; };
  /* Which of the skin the cloth covers: 0 bare, 90 under its edge (drawn in by 9 mm), 255 well under it (left out). A line from each point of the skin outwards asks whether it meets cloth within 7 cm; at the shoulders and the trunk cloth that lies up to 3.5 cm too deep counts as well: then the skin gives way */
  api.cover = function (V, b) {
    const { f, n8, n, part, O } = b, nt = V.length / 48, T = new Float32Array(nt * 9), g = new Map(), key = (x, y, z) => (x + 64) * 1048576 + (y + 8) * 1024 + z + 512, W = .035, hit = new Uint8Array(n), hide = new Uint8Array(n);
    for (let t = 0; t < nt; t++) { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let s = 0; s < 3; s++) { const o = t * 48 + s * 16, j = Math.floor(V[o + 9] + .02); for (let k = 0; k < 3; k++) { const v = T[t * 9 + s * 3 + k] = V[o + k] + O[j][k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } }
      for (let x = Math.floor(lo[0] / W); x <= Math.floor(hi[0] / W); x++) for (let y = Math.floor(lo[1] / W); y <= Math.floor(hi[1] / W); y++) for (let z = Math.floor(lo[2] / W); z <= Math.floor(hi[2] / W); z++) { const k = key(x, y, z); let l = g.get(k); if (!l) g.set(k, l = []); l.push(t); } }
    const meets = (x, y, z, dx, dy, dz, from) => { let last = -1; for (let s = from; s < .07; s += .0115) { const k = key(Math.floor((x + dx * s) / W), Math.floor((y + dy * s) / W), Math.floor((z + dz * s) / W)); if (k === last) continue; last = k; const l = g.get(k); if (!l) continue;
        for (const t of l) { const o = t * 9, ax = T[o], ay = T[o + 1], az = T[o + 2], ex = T[o + 3] - ax, ey = T[o + 4] - ay, ez = T[o + 5] - az, gx = T[o + 6] - ax, gy = T[o + 7] - ay, gz = T[o + 8] - az, px = dy * gz - dz * gy, py = dz * gx - dx * gz, pz = dx * gy - dy * gx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-12) continue; const sx = x - ax, sy = y - ay, sz = z - az, u = (sx * px + sy * py + sz * pz) / det; if (u < -.02 || u > 1.02) continue; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = (dx * qx + dy * qy + dz * qz) / det; if (v < -.02 || u + v > 1.02) continue; const w = (gx * qx + gy * qy + gz * qz) / det; if (w > from && w < .07) return true; } } return false; };
    const at = new Map(), H = .02; for (let i = 0; i < n; i++) { const o = i * 48 + 12, x = f[i * 12], y = f[i * 12 + 1], z = f[i * 12 + 2]; if (part[i] === 3 || y > O[2][1]) continue; const l = Math.hypot(n8[o], n8[o + 1], n8[o + 2]) || 1; hit[i] = meets(x, y, z, n8[o] / l, n8[o + 1] / l, n8[o + 2] / l, part[i] < 2 ? -.035 : -.014) ? 1 : 0; if (!hit[i]) { const k = key(Math.floor(x / H), Math.floor(y / H), Math.floor(z / H)); let q = at.get(k); if (!q) at.set(k, q = []); q.push(i); } }
    for (let i = 0; i < n; i++) { if (!hit[i]) continue; const x = f[i * 12], y = f[i * 12 + 1], z = f[i * 12 + 2], cx = Math.floor(x / H), cy = Math.floor(y / H), cz = Math.floor(z / H); let m = 1; for (let a = -1; a < 2 && m; a++) for (let c = -1; c < 2 && m; c++) for (let e = -1; e < 2 && m; e++) { const l = at.get(key(cx + a, cy + c, cz + e)); if (l) for (const q of l) if (Math.hypot(f[q * 12] - x, f[q * 12 + 1] - y, f[q * 12 + 2] - z) < .018) { m = 0; break; } } hide[i] = m ? 255 : 70; }
    return hide;
  };
  if (typeof window !== 'undefined') window.TAILOR16 = api; return api;
};
const TAILOR16 = TAILOR_WORK16();   /* the same words are sent to a worker for the people made in the creator (055zzz7u), so it may use nothing from outside */
