/* ===================== [CRAGS 16] BEGIN · owner claudeA · HH.crags16 =====================
   Jessie, 23 Dec 2026: "Also the cliffs and stones and natural terrains also need a level up, they need realism as well"; 24 Dec: "photo realism not just
   realism" and "finish the cave, cliff and terrain work".

   What was wrong: a cliff or a steep hillside was one flat sheet a metre wide from each ledge to the next. The lava beds were only painted on it, so
   against the sky and the sea it had the outline of a folded card, and from below the beds ran as even stripes.

   What this does: wherever the island drops three metres or more in one step (and the two metre steps that belong to the same face), its skin is one closed rock surface instead. It is worked out from the same
   blocks (how solid each half metre is, blurred), then shaped by the beds the rock shader paints (rkCliff, 038): a hard flow stands proud, the loose
   band under it is eaten back, whole blocks have dropped out along the upright joints, and the sea has cut a notch at the foot. Grass and earth keep their
   ledges. It is drawn by the island's own ground shader, so sun, wet, lamps, blood and fog fall on it as everywhere else. Its edge sinks under the ground beside it.

   Research (docs/CLIFFS.md): [S] Los Gigantes: thin basalt flows with a gentle dip toward the sea, cut by upright dykes; flows of one to three metres with
   rubbly tops and bottoms; swell works into the joints and breaks blocks loose. [G] how far each bed stands out, block size, how deep the notch is.

   Two older faults go with it: where leaves or a trunk touched a bank, the mesher also drew the bank's bare block face (black boxes in the hillside); and a
   tree whose foot was buried when a plot was levelled stood in a hole inside the bank.

   Walking is unchanged: the blocks underneath are the same. Baked into the chunk once, on the same grid in every chunk, so chunks meet point for point.
   Nothing runs per frame. Roads, plots, cave mouths (055zzzzzk) and sea caves (054k) are left alone. */
const CRAG16 = { on: true, tris: 0, dropped: 0, boxes: 0, raised: 0, chunks: 0, beside: 0, ms: 0, err: null };
HH.crags16 = (() => {
  const M = CRAG16, H = .5, MG = 3, N = CH / H + 2 * MG / H, DROP = 3;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y) => vn(x, y) * .5 + vn(x * 2.03 + 5.1, y * 2.03 + 1.7) * .3 + vn(x * 4.1 + 2.3, y * 4.1 + 8.8) * .2;
  /* a cheap whole-number hash for what the paint does not share */
  const hi2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) * 2.3283064e-10; };
  const vf = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hi2(i, j), b = hi2(i + 1, j), c = hi2(i, j + 1), d = hi2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  /* the beds by height, the same numbers as the paint (rkCliff, 038), looked up: which flow, and how deep its rubble is */
  const BT = new Float32Array(4096), BR = new Float32Array(128); let bt = false; const BO = 16, BS = 16;
  function beds() { if (bt) return; bt = true; for (let i = 0; i < 4096; i++) { const wy = i / BS - BO; BT[i] = wy * .3 + vn(3.7, wy * .105) * 1.7; } for (let L = 0; L < 128; L++) BR[L] = .12 + .26 * h2(L - 16, 3.7); }
  /* how far the rock stands out (+) or is eaten back (−) here, in metres. lift: this column's shift of the beds; al: metres along the face */
  function bed(y, lift, al) {
    const t = Math.max(0, Math.min(4094, (y + lift + BO) * BS)), i = t | 0, q = BT[i] + (BT[i + 1] - BT[i]) * (t - i), L = Math.floor(q), f = q - L, rub = BR[Math.max(0, Math.min(127, L + 16))];
    const hard = sm(rub - .1, rub + .08, f), lip = sm(.6, .95, f) * hard, slab = hi2(Math.floor(al * .37 + L * .6), L * 7 + 3), chunk = hi2(Math.floor(al * .9 + L * .3), Math.floor(y * .7) + L * 37);
    return -.62 * (1 - hard) + .1 * hard + .14 * lip - (slab < .3 ? .42 : 0) * hard - (chunk < .22 ? .24 : 0) * hard + (vf(al * 1.7, y * 1.1) - .5) * .3 - .45 * (1 - sm(SEA + .9, SEA + 2.4, y));
  }
  /* ---------- which columns: a drop of three metres or more beside them ---------- */
  let gen = '', far = null; /* far: columns to leave alone */
  function keepOff() { let k = SEED + ':' + (typeof CAVES16 !== 'undefined' ? CAVES16.gen : 0) + ':' + SX; const W = HH.hamlet16 && HH.hamlet16.houses || []; if (W.length) k += ':' + W.length + ':' + W[0].cx + ':' + W[0].cz; if (k === gen && far) return; gen = k; far = new Uint8Array(SX * SZ); try { HH.mouths16.scan(); } catch (_) {} const L = []; try { for (const m of (typeof MOUTH16 !== 'undefined' ? MOUTH16.list : [])) L.push([m.x, m.z, 9.5]); } catch (_) {} try { for (const c of (typeof TC112 !== 'undefined' ? TC112.caves : [])) if (!(c.sea && !c.closed && !c.river && scLip112(c) !== null)) L.push([c.x, c.z, 13]); /* a sea cave's mouth is on the list above since 31 Dec 2026 */ } catch (_) {} for (const h of W) L.push([h.cx, h.cz, 6]); /* the houses by the caves are dug into the slope: no rock grows in their rooms (1 Jan 2027) */ try { if (typeof RH113 !== 'undefined' && RH113.cave) L.push([RH113.cave.x, RH113.cave.z, 16]); } catch (_) {}
    for (const [cx, cz, r] of L) for (let z = Math.max(0, Math.floor(cz - r)); z <= Math.min(SZ - 1, cz + r); z++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(SX - 1, cx + r); x++) if (Math.hypot(x + .5 - cx, z + .5 - cz) < r) far[x + z * SX] = 1; }
  const fall = (x, z) => { if (x < 2 || z < 2 || x >= SX - 2 || z >= SZ - 2) return 0; const i = x + z * SX, h = terrainHeights[i]; let m = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) m = Math.max(m, Math.abs(terrainHeights[i + dx + dz * SX] - h)); return m; };
  /* three metres in one step, or a two metre step that belongs to the same face, so the rock does not stop halfway along a cliff */
  const steep = (x, z) => { const f = fall(x, z); if (f >= DROP) return true; if (f < 2) return false; for (let r = 1; r < 5; r++) for (let q = -r; q <= r; q++) if (fall(x + q, z - r) >= DROP || fall(x + q, z + r) >= DROP || fall(x - r, z + q) >= DROP || fall(x + r, z + q) >= DROP) return true; return false; };
  const raised = (x, z) => { const f = HH.underBank16 && HH.underBank16.raised; return f ? f(x, z) : false; };   /* where the land comes up to a house (055zzzzzzzs) it is earth and grass, and this rock, made from the blocks, would lie metres under it */
  const ours = (x, z) => { if (x < 2 || z < 2 || x >= SX - 2 || z >= SZ - 2) return false; const i = x + z * SX; if (far[i] || !natCol(x, z) || raised(x, z)) return false; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const j = i + dx + dz * SX; if (roadT[j] || roadG[j] || lotAt[j] > 0) return false; } return true; };
  /* the sand at the foot of a cliff is no part of the rock: the beach runs up to it and the rock comes out of the sand (31 Dec 2026) */
  const foot = (x, z) => { const i = x + z * SX, h = terrainHeights[i]; if (h < SEA - 4 || h > SEA + 4 || !inB(x, h, z) || world[IDX(x, h, z)] !== SAND) return false; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (terrainHeights[i + dx + dz * SX] <= h - 2) return false; return true; };
  const W0 = CH + 2 * MG + 2, SM = new Uint8Array(W0 * W0), DD = new Float32Array(W0 * W0); let ax0 = 0, az0 = 0;
  /* DD: how many metres a column is from the nearest steep one (0 inside, 9 far away) */
  function mark(x0, z0) { ax0 = x0 - MG - 1; az0 = z0 - MG - 1; let any = false; for (let j = 0; j < W0; j++) for (let i = 0; i < W0; i++) { const x = ax0 + i, z = az0 + j, s = steep(x, z) && ours(x, z) && !foot(x, z); SM[i + j * W0] = s ? 1 : 0; DD[i + j * W0] = s ? 0 : 9; any = any || s; } if (!any) return false;
    for (let p = 0; p < 2; p++) for (let q = 0; q < W0 * W0; q++) { const n = p ? W0 * W0 - 1 - q : q, i = n % W0, j = (n / W0) | 0, s = p ? 1 : -1; let d = DD[n]; if (i + s >= 0 && i + s < W0) d = Math.min(d, DD[n + s] + 1); if (j + s >= 0 && j + s < W0) { d = Math.min(d, DD[n + s * W0] + 1); if (i > 0) d = Math.min(d, DD[n + s * W0 - 1] + 1.41); if (i < W0 - 1) d = Math.min(d, DD[n + s * W0 + 1] + 1.41); } DD[n] = d; }
    return true; }
  /* 28 Dec 2026: this surface takes in the ground up to nine metres past the edge of its piece, but whoever digs or levels sends back only the pieces within one. A cliff's other half then kept the rock it had,
     and between the two stayed a slit of up to three centimetres. So each piece remembers in one number what its rock was made from (the heights it takes in, and which columns are steep; 0: no rock), and in another
     what its own ground is. When its own ground is another one, the pieces round it are asked, and whoever was made from other heights than there are now is made again. docs/PERFORMANCE.md, tests/start-and-save.cjs */
  const mix = (s, v) => Math.imul(s ^ v, 16777619);
  function madeFrom(x0, z0) { if (!mark(x0, z0)) return 0; let s = 0x811c9dc5; for (let j = 0, n = 0; j < W0; j++) for (let i = 0; i < W0; i++, n++) { const x = ax0 + i, z = az0 + j; s = mix(s, (x < 0 || z < 0 || x >= SX || z >= SZ ? 255 : terrainHeights[x + z * SX]) << 1 | SM[n]); } return s >>> 0 || 1; }
  function ownGround(x0, z0) { let s = 0x811c9dc5; for (let z = z0; z < z0 + CH; z++) for (let x = x0; x < x0 + CH; x++) { const i = x + z * SX; s = mix(s, terrainHeights[i] << 4 | (raised(x, z) ? 8 : 0) | (roadT[i] || roadG[i] ? 4 : 0) | (lotAt[i] > 0 ? 2 : 0) | (natCol(x, z) ? 1 : 0)); } return s >>> 0; }
  function askRound(c) { for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const X = c.cx + dx, Z = c.cz + dz, k = X + Z * NCX, n = (dx || dz) && X >= 0 && Z >= 0 && X < NCX && Z < NCX ? chunks[k] : null; if (!n || n.from16 === undefined || dirtyChunks.has(k)) continue; if (madeFrom(X * CH, Z * CH) !== n.from16) { dirtyChunks.add(k); M.beside++; } } }
  const dAt = (x, z) => { const u = Math.max(0, Math.min(W0 - 1.001, x - .5 - ax0)), v = Math.max(0, Math.min(W0 - 1.001, z - .5 - az0)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, n = i + j * W0; return (DD[n] * (1 - a) + DD[n + 1] * a) * (1 - b) + (DD[n + W0] * (1 - a) + DD[n + W0 + 1] * a) * b; };
  const inFull = (x, z) => { const i = Math.floor(x) - ax0, j = Math.floor(z) - az0; return i >= 0 && j >= 0 && i < W0 && j < W0 && !!SM[i + j * W0]; };
  /* ---------- the surface ---------- */
  let A = null, T = null, F = null, ID = null, VM = null; const CUB = new Float32Array(8), EDG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  // The x pass has a one-element inner loop. Resolve edges once per row.
  // Keep tap order identical so the resulting surface still meets its neighbours.
  function blur(src, dst, n, st, tot) {
    if (st !== 1 || n < 5 || oldMesh75) return blurGeneral(src, dst, n, st, tot);
    for (let b = 0; b < tot; b += n) {
      const e = b + n - 1;
      dst[b] = (src[b]+src[b+2])*.12 + (src[b]+src[b+1])*.24 + src[b]*.28;
      dst[b+1] = (src[b]+src[b+3])*.12 + (src[b]+src[b+2])*.24 + src[b+1]*.28;
      for (let q = b+2; q <= e-2; q++)
        dst[q] = (src[q-2]+src[q+2])*.12 + (src[q-1]+src[q+1])*.24 + src[q]*.28;
      dst[e-1] = (src[e-3]+src[e])*.12 + (src[e-2]+src[e])*.24 + src[e-1]*.28;
      dst[e] = (src[e-2]+src[e])*.12 + (src[e-1]+src[e])*.24 + src[e]*.28;
    }
  }
  function blurGeneral(src, dst, n, st, tot) { /* five wide, along one axis: n points, st apart */ for (let b = 0; b < tot; b += n * st) for (let c = 0; c < n; c++) { const a = b + c * st, m2 = (c < 2 ? -c : -2) * st, m1 = (c < 1 ? 0 : -1) * st, p1 = (c > n - 2 ? 0 : 1) * st, p2 = (c > n - 3 ? n - 1 - c : 2) * st; for (let q = a, e = a + st; q < e; q++) dst[q] = (src[q + m2] + src[q + p2]) * .12 + (src[q + m1] + src[q + p1]) * .24 + src[q] * .28; } }
  function rock(c, r) {
    const x0 = c.cx * CH, z0 = c.cz * CH; keepOff(); c.from16 = madeFrom(x0, z0); if (!c.from16) return 0; beds(); let lo = SY, hi = 0; for (let j = 0; j < W0; j++) for (let i = 0; i < W0; i++) if (DD[i + j * W0] < 3.5) { const x = ax0 + i, z = az0 + j; if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; const h = terrainHeights[x + z * SX]; if (h < lo) lo = h; if (h > hi) hi = h; } if (hi < lo) return 0;
    const X0 = x0 - MG, Z0 = z0 - MG, Y0 = Math.max(0, lo - 3), Y1 = Math.min(SY, hi + 4), nx = N, nz = N, ny = Math.round((Y1 - Y0) / H), tot = nx * ny * nz, sy = nx, sz = nx * ny; if (!A || A.length < tot) { const m = Math.max(tot, 120000); A = new Float32Array(m); T = new Float32Array(m); F = new Float32Array(m); ID = new Int32Array(m); }
    for (let k = 0; k < nz; k++) { const z = Z0 + (k >> 1); for (let i = 0; i < nx; i++) { const x = X0 + (i >> 1); for (let j = 0; j < ny; j++) { const y = Y0 + (j >> 1); let s = 0; if (x >= 0 && z >= 0 && x < SX && z < SZ) { if (y <= terrainHeights[x + z * SX]) s = 1; } A[i + j * sy + k * sz] = s; } } }
    /* (under the ground everything counts as rock: the caves inside are none of this surface's business) */
    blur(A, T, nx, 1, tot); blur(T, A, ny, sy, tot); blur(A, T, nz, sz, tot); blur(T, A, nx, 1, tot); blur(A, T, ny, sy, tot); blur(T, A, nz, sz, tot);
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = X0 + i * H + .25, z = Z0 + k * H + .25, d = dAt(x, z), sink = .36 * sm(.9, 2.2, d), near = d < 3, amp = .44 * (1 - sm(.2, 1.6, d)), full = amp > .01, al = x * .83 + z * .79, lift = full ? Math.hypot(x - SX / 2, z - SZ / 2) * .14 + (fbm(x * .045, z * .045) - .5) * 4.5 + (vn(x * .55, z * .55) - .5) * .6 : 0; for (let j = 0; j < ny; j++) { const q = i + j * sy + k * sz, a = A[q]; let f = a; if (near && a > .02 && a < .98) { const y = Y0 + j * H + .25; f += (full ? bed(y, lift, al) * amp * sm(.02, .3, a) * sm(.98, .7, a) : 0) + (vf(x * 2.3 + y, z * 2.3 - y * 1.7) - .5) * .16; } F[q] = f - sink; } }
    /* surface nets: one point in each cell the surface runs through */
    const iso = .5, P = [], NN = []; for (let q = 0; q < tot; q++) ID[q] = -1; const D = (i, j, k) => F[(i < 0 ? 0 : i >= nx ? nx - 1 : i) + (j < 0 ? 0 : j >= ny ? ny - 1 : j) * sy + (k < 0 ? 0 : k >= nz ? nz - 1 : k) * sz];
    const a0 = MG / H - 1, a1 = MG / H + CH / H + 1; for (let k = a0; k < a1; k++) for (let j = 0; j < ny - 1; j++) for (let i = a0; i < a1; i++) { const q = i + j * sy + k * sz; if (A[q] <= 0 && A[q + 1 + sy + sz] <= 0 || (A[q] >= 1 && A[q + 1 + sy + sz] >= 1)) continue; if (dAt(X0 + i * H + .5, Z0 + k * H + .5) > 3.6) continue; let n = 0, X = 0, Y = 0, Z = 0, up = 0; for (let c = 0; c < 8; c++) { CUB[c] = F[q + (c & 1) + (c >> 1 & 1) * sy + (c >> 2) * sz] - iso; if (CUB[c] > 0) up++; } if (!up || up === 8) continue;
      for (let e = 0; e < 12; e++) { const a = EDG[e][0], b = EDG[e][1], va = CUB[a], vb = CUB[b]; if (va > 0 === vb > 0) continue; const t = va / (va - vb); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      ID[q] = P.length / 3; P.push(X0 + (i + X / n) * H + .25, Y0 + (j + Y / n) * H + .25, Z0 + (k + Z / n) * H + .25); let gx = D(i + 1, j, k) - D(i, j, k) + D(i + 1, j + 1, k + 1) - D(i, j + 1, k + 1), gy = D(i, j + 1, k) - D(i, j, k) + D(i + 1, j + 1, k + 1) - D(i + 1, j, k + 1), gz = D(i, j, k + 1) - D(i, j, k) + D(i + 1, j + 1, k + 1) - D(i + 1, j + 1, k); const l = Math.hypot(gx, gy, gz) || 1; NN.push(-gx / l, -gy / l, -gz / l); }
    if (!P.length) return 0;
    const V = r.V, I = r.I, own = V.length, vs = P.length / 3; if (!VM || VM.length < vs) VM = new Int32Array(Math.max(vs, 24000)); VM.fill(-1, 0, vs); let tris = 0;
    /* the rounded rock lies a little inside its blocks: light is asked for over them, or its foot was night (31 Dec 2026) */
    const sun = (X, Y, Z) => { const h = X >= 0 && Z >= 0 && X < SX && Z < SZ ? terrainHeights[X + Z * SX] : -9; return sunFrac(X, Y <= h && Y > h - 2 ? h + 1 : Y, Z); };
    /* what a corner is made of: grass where it lies level, earth, or rock. Each corner for itself: told by the triangle, every patch of earth or sand on a cliff ended along the edges of its triangles, as if cut with a knife.
       Now the paint runs from corner to corner and a little noise draws the line (g9sk, 038; 1 Jan 2027) */
    const kindAt = v => { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], uy = NN[v * 3 + 1], X = Math.max(0, Math.min(SX - 1, Math.floor(x))), Z = Math.max(0, Math.min(SZ - 1, Math.floor(z))), B = world[IDX(X, Math.max(0, Math.min(terrainHeights[X + Z * SX], Math.floor(y - .3))), Z)]; return B === GRASS && uy > .74 ? 0 : (B === DIRT || B === GRASS) && uy > .6 ? 3 : 2; };
    /* measured over two metres, not at the corner alone: from one corner to the next it went from level to upright, and the edge of the sand had half a metre to lie in */
    const slope = (x, y, z, own) => { const i = Math.round((x - .25 - X0) / H), j = Math.round((y - .25 - Y0) / H), k = Math.round((z - .25 - Z0) / H); if (i < 2 || j < 2 || k < 2 || i >= nx - 2 || j >= ny - 2 || k >= nz - 2) return Math.min(1, own); const q = i + j * sy + k * sz, a = F[q - 2] - F[q + 2], b = F[q - 2 * sy] - F[q + 2 * sy], c = F[q - 2 * sz] - F[q + 2 * sz], h = Math.hypot(a, c), l = Math.hypot(h, b); return l < 1e-4 ? Math.min(1, own) : Math.min(1, b < 0 ? 1 : h / l); };
    const vert = v => { let n = VM[v]; if (n >= 0) return n; const kind = kindAt(v), x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], ux = NN[v * 3], uy = NN[v * 3 + 1], uz = NN[v * 3 + 2]; let occ = 0; for (let s = 1; s < 4; s++) { const i = Math.round((x + ux * s * .6 - .25 - X0) / H), j = Math.round((y + (uy + .35) * s * .6 - .25 - Y0) / H), k = Math.round((z + uz * s * .6 - .25 - Z0) / H); if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) occ += Math.min(1, A[i + j * sy + k * sz]); }
      const X = Math.floor(x + ux * .8), Y = Math.floor(y + Math.max(.4, uy)), Z = Math.floor(z + uz * .8), sf = (sun(X, Y, Z) * 2 + sun(Math.floor(x + ux * .8 + .6), Y, Z) + sun(X, Y, Math.floor(z + uz * .8 + .6))) / 4; n = V.length / 8; VM[v] = n;
      V.push(x, y, z, -1 - kind, kind ? gEnc(x, z, slope(x, y, z, Math.hypot(ux, uz)), 1) /* how steep it is round this corner: the paint lays sand by it */ : gEnc(x, z, Math.min(1, Math.hypot(ux, uz) * .9), 0), sf, inB(X, Y, Z) ? blight[IDX(X, Y, Z)] / 10 : 0, Math.max(.6, 1.02 - occ * .17) * (.86 + .14 * Math.max(0, uy))); return n; };
    const put = (a, b, c0) => { const x = (P[a * 3] + P[b * 3] + P[c0 * 3]) / 3, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c0 * 3 + 2]) / 3; if (dAt(x, z) > 2.3) return; I.push(vert(a), vert(b), vert(c0)); tris++; };
    const o0 = MG / H, o1 = o0 + CH / H; for (let k = o0; k < o1; k++) for (let j = 1; j < ny - 1; j++) for (let i = o0; i < o1; i++) { const q = i + j * sy + k * sz, a = F[q] - iso; for (let d = 0; d < 3; d++) { const st = d === 0 ? 1 : d === 1 ? sy : sz, b = F[q + st] - iso; if (a > 0 === b > 0) continue; const u = d === 0 ? sy : d === 1 ? sz : 1, w = d === 0 ? sz : d === 1 ? 1 : sy, q0 = ID[q - u - w], q1 = ID[q - w], q2 = ID[q], q3 = ID[q - u]; if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) continue; if (a > 0) { put(q0, q1, q2); put(q0, q2, q3); } else { put(q0, q2, q1); put(q0, q3, q2); } } }
    /* The sheet of ground beside it ends on this rock. A corner that touches a steep column was the mean of cliff top and foot, up to a metre over the foot of the rock as it is drawn: the beach ended in a row of teeth
       with night behind them (31 Dec 2026). It takes the height of the rock there: of its surfaces round that corner the ones nearest to where it was */
    for (let o = 0; o < own; o += 8) { if (!(V[o + 3] < 0)) continue; const x = Math.round(V[o]), z = Math.round(V[o + 2]); if (Math.abs(V[o] - x) > 1e-3 || Math.abs(V[o + 2] - z) > 1e-3 || !(inFull(x, z) || inFull(x - 1, z) || inFull(x, z - 1) || inFull(x - 1, z - 1))) continue;
      const was = V[o + 1], i1 = (x - X0) / H, k1 = (z - Z0) / H; let sum = 0, cnt = 0; for (let d = 0; d < 4; d++) { let best = NaN, off = 1.3; const i = i1 - (d & 1), k = k1 - (d >> 1); if (i < 0 || k < 0 || i >= nx || k >= nz) continue; for (let j = 0; j < ny - 1; j++) { const q = i + j * sy + k * sz, a = F[q] - iso, b = F[q + sy] - iso; if (!(a > 0 && b <= 0)) continue; const y = Y0 + (j + a / (a - b)) * H + .25; if (Math.abs(y - was) < off) { off = Math.abs(y - was); best = y; } } if (best === best) { sum += best; cnt++; } }
      if (cnt) V[o + 1] = sum / cnt - .14; } /* a hand's breadth inside the rock: at its very height the sheet won here and there, and its square corner lay on the cliff as a shelf cut with a knife. Now the rock's own unevenness draws the line (1 Jan 2027) */
    /* the height a plant stands at: the highest point of this surface over each half metre */
    const seat = c.seat16 || (c.seat16 = new Float32Array((CH / H) * (CH / H))); for (let k = 0; k < CH / H; k++) for (let i = 0; i < CH / H; i++) { let y = NaN; for (let j = ny - 2; j >= 0; j--) { const q = i + o0 + j * sy + (k + o0) * sz, a = F[q] - iso, b = F[q + sy] - iso; if (a > 0 && b <= 0) { y = Y0 + (j + a / (a - b)) * H + .25; break; } } seat[i + k * (CH / H)] = inFull(x0 + (i + .5) * H, z0 + (k + .5) * H) ? y : NaN; }
    /* the ground of this rock for somebody who walks: from below, the first top of it with room for a body over it (055zzzzzs1). Under a cave's mouth that is the floor; where the rock goes up without a gap it is its top */
    const flo = c.floor16 || (c.floor16 = new Float32Array((CH / H) * (CH / H))); for (let k = 0; k < CH / H; k++) for (let i = 0; i < CH / H; i++) { const q0 = i + o0 + (k + o0) * sz; let y = NaN; for (let j = 1; j < ny - 1; j++) { const q = q0 + j * sy, a = F[q] - iso, b = F[q + sy] - iso; if (!(a > 0 && b <= 0)) continue; y = Y0 + (j + a / (a - b)) * H + .25; let gap = 0; for (let g = j + 1; g < ny && F[q0 + g * sy] <= iso; g++) gap++; if (gap * H >= 1.75 || j + 1 + gap >= ny) break; } flo[i + k * (CH / H)] = y; }
    return tris;
  }
  /* ---------- the island's own faces there go ---------- */
  /* where a tree's leaves or trunk touch a bank, the old mesher also painted the bank's bare block face over the natural one: black boxes in the hillside */
  const VG = new Set([LEAVES, LOG, BID.bush]);
  function boxed(V, o) { let x = 0, y = 0, z = 0, ax = true, az = true, hi = 0; for (let t = 0; t < 4; t++) { const p = o + t * 8; x += V[p]; z += V[p + 2]; if (Math.abs(V[p] - V[o]) > 1e-3) ax = false; if (Math.abs(V[p + 2] - V[o + 2]) > 1e-3) az = false; } if (ax === az) return false; x /= 4; z /= 4;
    /* which block it belongs to is told by its bottom edge (the lower end of its picture, v): the top is drawn up to raised land, or down to a slope, even below the bottom. Asked by the lowest corner those last ones were looked for in the wrong layer and stayed: pale blades and arrow heads on the cliffs, wherever a tree stood over the edge (1 Jan 2027) */
    { let v = -1; for (let t = 0; t < 4; t++) v = Math.max(v, V[o + t * 8 + 4]); y = 1e9; hi = -1e9; for (let t = 0; t < 4; t++) { const p = o + t * 8; if (V[p + 4] > v - .02) y = Math.min(y, V[p + 1]); else hi = Math.max(hi, V[p + 1]); } if (hi < y - .02) return true; /* upside down: no face of anything */ y = Math.floor(y + .02); }
    const x0 = Math.floor(ax ? x - .5 : x), x1 = Math.floor(ax ? x + .5 : x), z0 = Math.floor(az ? z - .5 : z), z1 = Math.floor(az ? z + .5 : z); if (!inB(x0, y, z0) || !inB(x1, y, z1)) return false; const a = world[IDX(x0, y, z0)], b = world[IDX(x1, y, z1)];
    return VG.has(b) && natSkip(x0, y, z0, x1, z1) || VG.has(a) && natSkip(x1, y, z1, x0, z0); }
  function cull(r, full) { const V = r.V, I = r.I, end = r.q16 === undefined ? I.length : r.q16, K = []; for (let q = 0; q < end; q += 6) { let lo = Infinity; for (let t = 0; t < 6; t++) if (I[q + t] < lo) lo = I[q + t]; const o = lo * 8; let drop = false; if (full && o + 31 < V.length && V[o + 3] < 0) { let sx = 0, sz = 0; for (let t = 0; t < 4; t++) { sx += V[o + t * 8]; sz += V[o + t * 8 + 2]; } sx /= 4; sz /= 4;
        const side = Math.abs(V[o] - V[o + 8]) + Math.abs(V[o] - V[o + 16]) < 1e-3 || Math.abs(V[o + 2] - V[o + 10]) + Math.abs(V[o + 2] - V[o + 18]) < 1e-3; drop = side ? inFull(sx - .02, sz - .02) && inFull(sx + .02, sz + .02) : inFull(sx, sz); } else if (o + 31 < V.length && V[o + 3] >= 0 && boxed(V, o)) { M.boxes++; continue; }
      if (drop) { M.dropped++; continue; } for (let t = 0; t < 6; t++) K.push(I[q + t]); } for (let q = end; q < I.length; q++) K.push(I[q]); r.I = K; }
  /* a tree whose foot was buried when a plot was levelled up stands on the new ground, not in a hole inside the bank */
  function unbury(c) { const x0 = c.cx * CH, z0 = c.cz * CH; for (const t of treeCanopies) { if (t.x < x0 || t.z < z0 || t.x >= x0 + CH || t.z >= z0 + CH) continue; const h = terrainHeights[Math.floor(t.x) + Math.floor(t.z) * SX]; if (h - t.y < 2 || !natCol(Math.floor(t.x), Math.floor(t.z))) continue; t.h = Math.max(2, t.y + t.h - h); t.y = h; M.raised++; } }
  { const old = meshChunk; meshChunk = function (c) { if (M.on) try { unbury(c); } catch (_) {} const r = old.apply(this, arguments); if (M.on && r && r.V && r.I) try { const t = performance.now(), V0 = r.V.length, I0 = r.I.length; c.seat16 = c.floor16 = null; let n = 0; try { n = rock(c, r); } catch (e) { r.V.length = V0; r.I.length = I0; throw e; } if (r.q16 === undefined) r.q16 = I0; cull(r, n > 0); const g = ownGround(c.cx * CH, c.cz * CH), was = c.ground16; c.ground16 = g; if (running && was !== undefined && was !== g) askRound(c); if (n) { M.tris += n; M.chunks++; M.ms = Math.max(M.ms, performance.now() - t); } } catch (e) { M.err = 'crag ' + (e && e.message); } return r; }; }
  /* ---------- what grows there stands on this rock ---------- */
  function seatAt(x, z, y) { const c = chunks[Math.floor(x / CH) + Math.floor(z / CH) * NCX], s = c && c.seat16; if (!s) return y; const v = s[Math.floor((x - c.cx * CH) / H) + Math.floor((z - c.cz * CH) / H) * (CH / H)]; return v !== v ? y : Math.abs(v - y) < 1.8 ? v - .05 : NaN; }
  /* the plants themselves are seated as they are drawn: 055zzzzzs */
  return { state: M, steep, ours, seatAt };
})();
window.CRAG16 = CRAG16;
/* ===================== [CRAGS 16] END ===================== */
