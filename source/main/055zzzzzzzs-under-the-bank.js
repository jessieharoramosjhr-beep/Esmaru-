/* ===================== [UNDER THE BANK] BEGIN · owner claudeA · HH.underBank16 =====================
   Where the earth banked against a stone house meets the open ground, there is ground.

   Why: on Lisuna's walk home (work sheet 73) a black hole with a streaked wall opened in the grass beside Aulinai's house. The island's houses stand in a ring of earth blocks that are hidden, because a
   smooth bank is drawn over them (012). Three things went wrong at the edge of it wherever a house stands on a slope: the blocks that fill the low ground up to the floor were hidden too, though nothing is
   drawn in their place; the corners of the open ground beside the ring took their height from the hidden blocks, so the grass stood up to half a metre above the bank and one saw under it; and the
   ground beneath the ring was laid flat, with a picture of earth that has no light.
   What it does: fill at or below the floor stays visible; a corner that touches both the ring and the open ground takes the height of the ground, not of the ring (to draw it and to walk on it: they are the
   same number); what shows of the ground under the ring is the same grass as its neighbours.
   29 Dec, after Jessie saw the walk home ("she was able to walk through like the grass, like the one that is surrounding the houses ... She was able to walk through some of the stairs, just like some of the
   objects ... and it took out the realism"): what is drawn round a house is now also what one stands on and bumps into. The bank from where its blocks end to its foot; the flights of split stone before a
   door, which were blocks a metre high to the feet, are a stair to walk on, and each foot finds its own tread. (The pots and the basket beside a door are things that move: 055zzzzzzzzd.)
   Cost: four reads of a small table for each corner asked for; the table is made again only when the houses change. */
HH.underBank16 = (() => {
  const M = { err: null, n: 0 }; let of = null, T = null, size = 0;   /* T: for each column whose top is a hidden block of earth, the height of the ground under it + 1; else 0 */
  const EARTH = new Set([BID.dirt, BID.grass, GRASS, DIRT]);
  function table() {
    if (of === skinCells && size === SX * SZ && T) return T; of = skinCells; const n = SX * SZ; if (size !== n || !T) { T = new Uint8Array(n); size = n; } else if (M.n) T.fill(0); M.n = 0; if (!skinCells) return T;
    for (const i of skinCells) { const j = i % n, y = (i - j) / n; if (T[j] || terrainHeights[j] !== y || !EARTH.has(world[i])) continue; let k = y - 1; while (k > 0 && (skinCells.has(k * n + j) || !world[k * n + j])) k--; if (y - k <= 3 && EARTH.has(world[k * n + j])) { T[j] = k + 1; M.n++; } }
    /* and the flat stones before the stairs lie in ground that is drawn (012, valeLow16) */
    for (const L of [typeof VALE63 !== 'undefined' && VALE63.structures || [], HH.fourDoors16 ? HH.fourDoors16.all() : []]) for (const h of L) if (h && h.style82 && !h.removed) valeSteps16(h, (x, y, z) => { const j = x + z * SX; if (!T[j] && valeLow16(x, y, z) && terrainHeights[j] === y && !skinCells.has(IDX(x, y, z))) { T[j] = y + 1; M.n++; } });
    return T;
  }
  M.table = table; const at = (t, i) => t[i] || terrainHeights[i] + 1, mean = (vx, vz, y) => { if (vx < 1 || vz < 1 || vx >= SX || vz >= SZ) return y; const i = vx + vz * SX; return (at(T, i) + at(T, i - 1) + at(T, i - SX) + at(T, i - SX - 1)) * .25; };
  { const was = islHideCells81; islHideCells81 = function (h) { const r = was.apply(this, arguments); if (!h || h.y == null) return r; const n = SX * SZ; let w = 0; for (let k = 0; k < r.length; k++) { const i = r[k], y = (i / n) | 0; if (y <= h.y && EARTH.has(world[i])) continue; r[w++] = i; } r.length = w; return r; }; }
  { const was = naturalCornerY; naturalCornerY = function (vx, vz, fb) {
    const r = was(vx, vz, fb); if (!skinCells || vx < 1 || vz < 1 || vx >= SX || vz >= SZ) return r; const t = of === skinCells && T ? T : table(), i = vx + vz * SX, a = t[i - SX - 1], b = t[i - SX], c = t[i - 1], d = t[i];
    if (!(a || b || c || d) || a && b && c && d || roadT[i] || roadT[i - 1] || roadT[i - SX] || roadT[i - SX - 1]) return r;
    return mean(vx, vz, fb);
  }; }
  /* the ground under the ring: its top is drawn as ground, joined to the corners beside it */
  { const was = meshChunk; meshChunk = function (c) { const r = was.apply(this, arguments); try {
    const t = table(); if (!M.n) return r; const V = r.V, x0 = c.cx * CH, z0 = c.cz * CH; let any = false; for (let z = z0; z < z0 + CH && !any; z++) for (let x = x0; x < x0 + CH; x++) if (t[x + z * SX]) { any = true; break; } if (!any) return r;
    for (let k = 0; k + 31 < V.length; k += 32) { const y = V[k + 1]; if (V[k + 9] !== y || V[k + 17] !== y || V[k + 25] !== y) continue; const x = Math.min(V[k], V[k + 8], V[k + 16]), z = Math.min(V[k + 2], V[k + 10], V[k + 18]); if (t[x + z * SX] !== y) continue;
      for (let q = k; q < k + 32; q += 8) { V[q + 1] = M.lift(V[q], V[q + 2], mean(V[q], V[q + 2], y)); V[q + 3] = -1; V[q + 4] = gEnc(V[q], V[q + 2], 0, 0); if (V[q + 5] < .8) V[q + 5] = .8; if (V[q + 7] < .8) V[q + 7] = .8; } }
  } catch (e) { M.err = String(e && e.message || e); } return r; }; }
  /* the small stones baked into a piece of ground (000) were laid by the corners of the land; where a rock face is carved (055zzzzzl) the ground that is drawn lies lower, and they hung before it, up to 1.3 m.
     Once the piece is finished each is let down until its lowest side touches; on an edge too steep for it, it goes into the rock. Worked out once with the piece, nothing per picture. */
  { const was = meshChunk; meshChunk = function (c) { const r = was.apply(this, arguments); try { const D = c._dv, at = HH.rooted16 && HH.rooted16.at; if (!D || !at) return r; const L = crownV.length / 6 * 10, C = DECO_COL.rock, x1 = c.cx * CH + CH - .01, z1 = c.cz * CH + CH - .01, x0 = x1 - CH + .02, z0 = z1 - CH + .02, Q = c.rocks16 = [] /* x, z, how wide: asked by the flowers (055zzzzzzzzk) */; let n = 0;
    for (let k = 0; k + L <= D.length; k += L) { const red = D[k + 6]; if (D[k + 9] || !(Math.abs(red - C[0][0]) < .002 || Math.abs(red - C[1][0]) < .002 || Math.abs(red - C[2][0]) < .002)) break;
      let lo = 1e9, a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (let i = k; i < k + L; i += 10) { const x = D[i], y = D[i + 1], z = D[i + 2]; if (y < lo) lo = y; if (x < a) a = x; if (x > b) b = x; if (z < e) e = z; if (z > f) f = z; }
      const x = (a + b) / 2, z = (e + f) / 2; Q.push(x, z, Math.max(b - a, f - e) / 2); const rx = (b - a) * .3, rz = (f - e) * .3; let g = at(x, z); if (g !== g) continue; for (let q = 0; q < 4; q++) { const h = at(Math.max(x0, Math.min(x1, x + (q === 0 ? rx : q === 1 ? -rx : 0))), Math.max(z0, Math.min(z1, z + (q === 2 ? rz : q === 3 ? -rz : 0)))); if (h < g) g = h; }
      const d = g - .01 - lo; if (d >= 0) continue; n++; for (let i = k; i < k + L; i += 10) D[i + 1] += d; }
    M.let = (M.let || 0) + n; } catch (e) { M.err = String(e && e.message || e); } return r; }; }
  /* ---------- what one stands on round a house ---------- */
  const MID = MID81 + .5;
  let HS = [], near = null, sig = 0, ver = -1; const STAIR = new Map(), SOD = new Map(); let body = 0;
  /* ---------- the bed: the land comes up to the house ----------
     The bank of a house and the stairs before it were set beside the hill: the land knew nothing of them, its corners stayed where they were, and one looked through under the stones, or the bank ended in a
     straight wall of earth with a few stones sticking out of it (Jessie, 30 Dec 2026: "many off the house paths/steps float", "Make sure to fill in any and mesh everything naturally"). Now the corners of the
     land itself come up: all round the house they run from the foot of the bank down to the hillside as earth lies, about 30 degrees, a little different in every direction, as steep as the hill where the hill is steeper,
     and hollow at the bottom where it meets the old ground; beside and before the stairs they come up to the stones. It is the land: grass, plants, feet, pots and stones all go by it. No block is laid, so
     old saves have it too, and a house that falls or goes takes its bed with it. BED: for each corner how high it has to be at least, 0 where nothing is asked. Kept away from: roads and lots, water, other
     people's floors, and anything built. Worked out when a house comes, goes or gets its stairs; after that one read a corner. ?beds=off leaves the land as it was. */
  let BED = null, OLD = null, bedN = 0, bedSig = -1, BOX = []; M.beds = () => bedN; M.land = []; M.bedOn = !/[?&]beds=off/.test(location.search); M.remake = () => { bedSig = -1; ver = -1; houses(); };
  const laid = (h, u, d) => { const x = h.x + MID81 + u, z = h.z + MID81 + d, y = h.y + 8 - d; return inB(x, y, z) && terrainHeights[x + z * SX] === y && world[IDX(x, y, z)] === BID.cpath; };
  /* the stairs are laid a few blocks after the house stands: looked at whenever the world has changed */
  function bedCheck() { let q = SEED | 0; for (const h of HS) if (h.own16) for (let d = 8; d <= 10; d++) for (let u = -1; u <= 2; u++) q = Math.imul(q ^ (laid(h, u, d) ? 5 + u + d * 8 : 1), 16777619) | 0; for (const L of M.land) q = Math.imul(q ^ L.sig(), 16777619) | 0; q ^= sig; if (q === bedSig && BED && BED.length === SX * SZ) return; bedSig = q; try { beds(); } catch (e) { M.err = 'bed ' + (e && e.message); } }
  const open_ = (vx, vz, h) => { for (let k = 0; k < 4; k++) { const x = vx - (k & 1), z = vz - (k >> 1), i = x + z * SX; if (roadT[i] || lotAt[i] > 0 || !natCol(x, z) && !(T[i] || skinCells && skinCells.has(terrainHeights[i] * SX * SZ + i) && Math.hypot(x + .5 - h.x - MID, z + .5 - h.z - MID) < 9.2)) return false;   /* the hidden blocks of the house itself do not stop its own bed: they did, and behind three houses one looked in under the bank */ const y = terrainHeights[i] + 1; if (y < SY && world[IDX(x, y, z)] === WATER) return false; } return true; };
  const RN = 40, REACH = 4.2, RG = new Float32Array(RN), RS = new Float32Array(RN);
  function beds() {
    const n = SX * SZ; if (!BED || BED.length !== n) { BED = new Float32Array(n); OLD = new Float32Array(n); BOX = []; } else { const t = OLD; OLD = BED; BED = t; BED.fill(0); } bedN = 0; const box = []; table();
    if (M.bedOn) for (const h of HS) {
      const z0 = h.z + MID81, x0 = h.x + MID81, cx = x0 + .5, cz = z0 + .5, top = h.y + 1, w = hash81(h.x, h.z, 5) * 6.2832; let lo = 9, hi = -9, end = 0;
      if (h.own16) for (let d = 8; d <= 10; d++) for (let u = -1; u <= 2; u++) if (laid(h, u, d)) { if (u < lo) lo = u; if (u > hi) hi = u; end = d; }
      const X0 = x0 + lo, X1 = x0 + hi + 1, Z0 = z0 + 8, Z1 = z0 + end + 1; let any = false;
      /* where the hill is, four metres out from the foot of the bank, all the way round: the bed comes down to that and no further out. (It ran on at its own slope at first, and where the hill falls faster it stood metres above it, on walls: 30 Dec) */
      for (let k = 0; k < RN; k++) { const a = k / RN * 6.283185, gx = Math.max(2, Math.min(SX - 3, Math.round(cx + Math.sin(a) * (7.4 + REACH)))), gz = Math.max(2, Math.min(SZ - 3, Math.round(cz + Math.cos(a) * (7.4 + REACH)))); RS[k] = mean(gx, gz, top); } for (let k = 0; k < RN; k++) RG[k] = (RS[(k + RN - 1) % RN] + 2 * RS[k] + RS[(k + 1) % RN]) / 4;
      for (let vz = Math.max(2, z0 - 14); vz <= Math.min(SZ - 3, z0 + 15); vz++) for (let vx = Math.max(2, x0 - 14); vx <= Math.min(SX - 3, x0 + 15); vx++) {
        const u = vx - cx, v = vz - cz, rr = Math.hypot(u, v), i = vx + vz * SX; let y = 0;
        if (rr > 5.2 && rr <= 7) { if (open_(vx, vz, h)) y = top - .14; }   /* just under the bank itself: without it the land fell away again before it reached the bank's foot */
        else if (rr > 7 && rr < 15 && open_(vx, vz, h)) { const a = Math.atan2(u, v), e = Math.max(0, rr - 7.4), k = .56 + .09 * Math.sin(a * 2 + w) + .05 * Math.sin(a * 5 + w * 2), t = Math.min(1, e / REACH), q = ((a / 6.283185 + 1) * RN) % RN, j = q | 0, g = RG[j] + (RG[(j + 1) % RN] - RG[j]) * (q - j), drop = Math.max(0, top - .1 - g);
          if (t < 1) y = top - .1 - Math.max(k * e, drop * (1 - Math.pow(1 - t, 1.25))) - Math.min(1, e) * .16 * hash81(vx, vz, 7);
          for (const o of HS) if (o !== h) { const d = Math.hypot(vx - o.x - MID, vz - o.z - MID); if (d < 7) y = 0; else if (d < 14) y = Math.min(y, o.y + .9 + .5 * (d - 7.2)); } }
        if (end && vz >= Z0) { const ex = Math.max(0, X0 - vx, vx - X1), ez = Math.max(0, vz - Z1), s = top - Math.max(0, Math.min(vz, Z1) - z0 - 8.25);
          if (ex < 6) { y = Math.min(y, s - .1 - .55 * ez + .5 * Math.max(0, ex - .5));   /* the mound keeps off the stairs */
            const e = Math.max(0, ex - .6), t = ez > 0 || vz === Z1 ? s - .06 - .55 * ez - .7 * ex : s - .2 - .8 * Math.hypot(e, ez); if (ez < 4) y = Math.max(y, t); } }
        if (y < 2 || y <= BED[i]) continue; BED[i] = y; bedN++; any = true; }
      if (any) box.push(x0 - 15, z0 - 15, x0 + 16, z0 + 16, h.y + 3); }
    /* other land that comes up to something (055zzzzzzzzi: the slope the spring's shelf sticks out of). each(f): f(x0, z0, x1, z1, top, at), and at(x, z, the ground there now) says how high that corner has to be, 0 for as it is */
    for (const L of M.land) L.each((x0, z0, x1, z1, top, at) => { let any = false; for (let vz = Math.max(2, Math.floor(z0)); vz <= Math.min(SZ - 3, z1); vz++) for (let vx = Math.max(2, Math.floor(x0)); vx <= Math.min(SX - 3, x1); vx++) { let ok = true; for (let k = 0; k < 4 && ok; k++) { const x = vx - (k & 1), z = vz - (k >> 1), i = x + z * SX, y = terrainHeights[i] + 1; ok = !roadT[i] && !(lotAt[i] > 0) && natCol(x, z) && (y >= SY || world[IDX(x, y, z)] !== WATER); } if (!ok) continue; const i = vx + vz * SX, y = at(vx, vz, mean(vx, vz, top)); if (y < 2 || y <= BED[i]) continue; BED[i] = y; bedN++; any = true; } if (any) box.push(Math.floor(x0) - 1, Math.floor(z0) - 1, Math.ceil(x1) + 1, Math.ceil(z1) + 1, Math.ceil(top) + 1); });
    WALK111.patches.clear();
    for (const L of [box, BOX]) for (let k = 0; k < L.length; k += 5) { let ax = 1e9, bx = -1, az = 1e9, bz = -1; for (let z = Math.max(1, L[k + 1]); z <= Math.min(SZ - 2, L[k + 3]); z++) for (let x = Math.max(1, L[k]); x <= Math.min(SX - 2, L[k + 2]); x++) { const i = x + z * SX; if (BED[i] === OLD[i]) continue; if (x < ax) ax = x; if (x > bx) bx = x; if (z < az) az = z; if (z > bz) bz = z; }
      if (bx > 0) markBox(ax - 1, 0, az - 1, bx + 1, L[k + 4], bz + 1); }
    BOX = box; paint(true);
  }
  /* ---------- the paint ----------
     Rock is painted where one block stands two or three above the next (038). Round a house those are the hidden blocks of its own ring, so slabs of bare rock lay on level grass, and the earth that comes up to
     the house was rock from top to bottom. Here it goes by the land as it is drawn: turf up to about 37 degrees, rock from about 56. It only ever takes rock away. up: send the rows to the graphics card. */
  let WAS = [];
  const paint = M.paint = up => { if (typeof G119 === 'undefined' || !G119.B || !G119.rk0 || G119.rk0.length !== SX * SZ) return; const A = G119.B, K = G119.rk0, rows = []; let n = 0;
    for (const L of [WAS, HS]) for (const h of L) { const cx = h.x + MID, cz = h.z + MID, z0 = Math.max(1, Math.floor(cz - 14)), z1 = Math.min(SZ - 2, Math.ceil(cz + 14)), x0 = Math.max(1, Math.floor(cx - 14)), x1 = Math.min(SX - 2, Math.ceil(cx + 14)); let any = false;
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = x + z * SX, r0 = K[i]; if (!r0 || Math.hypot(x + .5 - cx, z + .5 - cz) > 14) continue; let r = r0, d = 99; for (let k = 0; k < HS.length; k++) { const q = Math.hypot(x + .5 - HS[k].x - MID, z + .5 - HS[k].z - MID); if (q < d) d = q; }   /* the nearest house says */
        if (d < 14 && natCol(x, z)) { const y = terrainHeights[i] + 1, a = naturalCornerY(x, z, y), b = naturalCornerY(x + 1, z, y), c = naturalCornerY(x, z + 1, y), e = naturalCornerY(x + 1, z + 1, y), s = Math.hypot(b + e - a - c, c + e - a - b) * .5, t = Math.max(0, Math.min(1, (s - .75) / .75)), k = Math.max(0, Math.min(1, (d - 11) / 3)), v = 255 * t * t * (3 - 2 * t); r = Math.round(Math.min(r0, v + (r0 - v) * k)); }
        if (A[i * 4] !== r) { A[i * 4] = r; any = true; n++; } }
      if (any) rows.push(z0, z1); }
    WAS = HS.slice(); if (!n) return; M.painted = n;
    if (up && G119.tex[1]) { gl.activeTexture(gl.TEXTURE0 + G119U[1]); gl.bindTexture(gl.TEXTURE_2D, G119.tex[1]); for (let k = 0; k < rows.length; k += 2) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, rows[k], SX, rows[k + 1] - rows[k] + 1, gl.RGBA, gl.UNSIGNED_BYTE, A.subarray(rows[k] * SX * 4, (rows[k + 1] + 1) * SX * 4)); gl.activeTexture(gl.TEXTURE0); }
    const W = window.SWARD16; if (W && W.key) { W.key.fill(1e9); W.more = true; }   /* and grass grows there again */ };
  /* the higher of the two, joined with a hollow and not with a crease */
  const lift = M.lift = (vx, vz, r) => { if (!bedN || vx < 1 || vz < 1 || vx >= SX || vz >= SZ) return r; const b = BED[vx + vz * SX]; if (!b) return r; const d = b - r; if (d > 6 || d < -.5) return r; return Math.max(b, r) + (d < .5 ? (.5 - Math.abs(d)) * (.5 - Math.abs(d)) * .5 : 0); };
  /* does the bed carry this column? asked by the crags (055zzzzzl) and the ground's paint (038) */
  M.raised = (x, z) => { if (ver !== worldVer) houses(); if (!bedN || x < 1 || z < 1 || x >= SX - 2 || z >= SZ - 2) return false; for (let k = 0; k < 4; k++) { const vx = x + (k & 1), vz = z + (k >> 1), b = BED[vx + vz * SX]; if (b && b > mean(vx, vz, b) - .1) return true; } return false; };
  { const was = naturalCornerY; naturalCornerY = function (vx, vz, fb) { const r = was(vx, vz, fb); if (ver !== worldVer) houses(); return lift(vx, vz, r); }; }
  function houses() {   /* the list is looked at again when the world has changed; the table is made again only when a house has come, gone or moved */
    if (ver === worldVer && near && near.length === SX * SZ) return; ver = worldVer; const A = typeof VALE63 !== 'undefined' && VALE63.structures || [], B = HH.fourDoors16 ? HH.fourDoors16.all() : []; let q = SEED | 0; for (let k = 0; k < 2; k++) { const L = k ? B : A; for (let i = 0; i < L.length; i++) { const h = L[i]; if (h && h.style82 && !h.removed) q = Math.imul(q ^ (h.x + h.z * 512 + h.y * 262144 + (h.broken81 ? 7 : 0) + k), 16777619) | 0; } }
    if (q === sig && near && near.length === SX * SZ) { bedCheck(); return; } sig = q; if (!near || near.length !== SX * SZ) near = new Uint8Array(SX * SZ); else near.fill(0); HS = []; STAIR.clear(); SOD.clear();
    for (const L of [A, B]) for (const h of L) { if (!h || !h.style82 || h.removed || HS.length > 250) continue; HS.push(h); const cx = h.x + MID, cz = h.z + MID, n = HS.length; h.own16 = L === A; for (let z = Math.max(0, Math.floor(cz - 9)); z <= Math.min(SZ - 1, cz + 9); z++) for (let x = Math.max(0, Math.floor(cx - 9)); x <= Math.min(SX - 1, cx + 9); x++) { const d = Math.hypot(x + .5 - cx, z + .5 - cz), o = near[x + z * SX]; if (d < 9.4 && (!o || d < Math.hypot(x + .5 - HS[o - 1].x - MID, z + .5 - HS[o - 1].z - MID))) near[x + z * SX] = n; }
      if (h.own16) for (let d = 8; d <= 10; d++) for (let u = -1; u <= 2; u++) { const x = h.x + MID81 + u, z = h.z + MID81 + d; if (inB(x, h.y + 8 - d, z)) STAIR.set(x + z * SX, { y: h.y + 8 - d, top: h.y + 1, z0: h.z + MID81, gy: 0, a: 0, b: 0, c: 0, d: 0 }); } }
    bedCheck();
  }
  M.raw = (x, z) => raw(x, z);   /* the bare land, for whoever draws the bank itself (012) */
  /* where the ground falls away under the bank by less than a man's waist the sod runs on down to it as a slope (012, valeBank16: the same numbers) */
  const raw = terrainPoint111, toe = (h, x, z, u, v, r) => { const lane = v > 0 && Math.abs(u) < .22 * r, cx = h.x + MID, cz = h.z + MID, a = raw(cx + u / r * 7.5, cz + v / r * 7.5); if (a === null) return -1e9; const drop = h.y + 1 - a, far = (lane ? 7.25 : 7.35) + Math.max(0, drop) * (lane ? 1.7 : 1.15); if (drop >= (lane ? .95 : 1.3) || r >= far) return -1e9; const b = raw(cx + u / r * far, cz + v / r * far); return b === null || b >= h.y + 1.2 ? -1e9 : h.y + 1.05 + (b - .08 - h.y - 1.05) * (r - 7.2) / (far - 7.2); };
  const bankOf = (h, x, z) => { const u = x - h.x - MID, v = z - h.z - MID, r = Math.hypot(u, v); if (r < 4.6 || r > 8.95) return -1e9; if (v > 0 && Math.abs(u) < .55 && v < 7.55) return h.y + 1.01;   /* the flat stones of the lane */ if (r > 7.2) return toe(h, x, z, u, v, r);
    if (r > 7.05) { const f = 7.21 / r, t = toe(h, x, z, u * f, v * f, 7.21); return t < -1e8 ? -1e9 : h.y + 1.02 + (t - h.y - 1.02) * (r - 7.05) / .16; }   /* between the bank and its foot there was a gap of fifteen centimetres: a lip as high as the bank stands over the land there */
    let low = 1.4 * Math.pow(Math.max(0, 1 - (r - 4.6) / 2.3), 1.4); if (HH.yard16 && HH.yard16.on && !(v > 0 && Math.abs(u) < v * .546)) low = Math.min(low, HH.yard16.side(Math.atan2(u, v), r));   /* beside the door it falls to the lane (055zzzzzzzzj) */
    if (v > 0 && Math.abs(u) < v * .546) return h.own16 && v < (u > 0 && h === VALE63.structures[2] ? 6.3 : 7.12) && Math.abs(u) > .86 && Math.abs(u) < 1.20 ? h.y + 1 + Math.min(.44, Math.max(.17, low)) : r < 7.1 ? h.y + 1.01 : -1e9;   /* the row of stones on each side of the cut, and the floor of it */
    return r > 7.05 ? -1e9 : h.y + 1.02 + Math.min(HH.yard16 && HH.yard16.on ? 1 : .44, low);   /* half a metre was all of it while the bank was a picture; the turf is as high at the wall as it is drawn, and feet stand on it */ };
  /* how high the bank stands here, or -1e9 where there is none */
  M.bank = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return -1e9; houses(); const n = near[X + Z * SX]; return n ? bankOf(HS[n - 1], x, z) : -1e9; };
  const stair = (x, z) => { if (!STAIR.size) return null; const i = x + z * SX, q = STAIR.get(i); return q && terrainHeights[i] === q.y && world[IDX(x, q.y, z)] === BID.cpath ? q : null; };
  const ramp = (q, dz) => q.top - Math.max(0, dz - 8.25);
  { const was = terrainPatch111; terrainPatch111 = function (x, z) {   /* a flight of steps carries the body like a slope that touches the noses of its stones */
      if (x >= 0 && z >= 0 && x < SX && z < SZ && !IN.on) { houses(); const q = stair(x, z); if (q) { const dz = z - q.z0, low = !stair(x, z + 1); q.gy = q.y; q.a = q.b = ramp(q, dz - .5); q.c = q.d = ramp(q, dz + .5); if (low) { const m = naturalCornerY(x, z + 1, q.c), n = naturalCornerY(x + 1, z + 1, q.d); if (Math.abs(m - q.c) < .9) q.c = m; if (Math.abs(n - q.d) < .9) q.d = n; } return q; } }
      if (body && near && x >= 0 && z >= 0 && x < SX && z < SZ && !IN.on) { const q = sod(x, z); if (q) return q; }
      return was.apply(this, arguments); }; }
  /* The earth bank is two rings of blocks, one and two metres high, and 012 draws a slope of half a metre in their place. To a body they were still the blocks: whoever walked up to a house from behind was
     stopped by a step nobody sees, climbed it after half a second, then the next, and stood on the roof (30 Dec 2026). To a body these squares are now the slope that is drawn. Only to a body: whoever asks
     for open ground to plant or to build on is still told that there is none. */
  const sod = (x, z) => { const n = near[x + z * SX]; if (!n) return null; const i = x + z * SX, gy = terrainHeights[i]; let q = SOD.get(i); if (q && q.gy === gy && q.ver === worldVer) return q.on ? q : null; const h = HS[n - 1]; if (!h) return null; if (!q) SOD.set(i, q = { gy: 0, ver: 0, on: false, a: 0, b: 0, c: 0, d: 0 });
    q.gy = gy; q.ver = worldVer; const cell = IDX(x, gy, z); q.on = gy > h.y && gy <= h.y + 2 && !psolid[cell] && !WSOL[cell] && typeof skinCells !== 'undefined' && !!skinCells && skinCells.has(cell) && natCol(x, z); if (!q.on) return null;
    /* flat: the slope itself is laid on it where the body stands (terrainSupport111 below). With the slope in the corners too the square began with a lip of a third of a metre that nobody sees, and one crept over it at a tenth of one's pace */
    q.a = q.b = q.c = q.d = h.y + 1; return q; };
  { const was = bodyBlocked111; bodyBlocked111 = function () { body++; try { return was.apply(this, arguments); } finally { body--; } }; }
  { const was = terrainPoint111; terrainPoint111 = function (x, z) { const r = was.apply(this, arguments); if (r === null || !near || IN.on) return r; const k = M.bank(x, z); return k > r && k - r < 1.2 ? k : r; }; }
  { const was = terrainSupport111; terrainSupport111 = function (x, z, hw) { let r; body++; try { r = was.apply(this, arguments); } finally { body--; } if (r === null || !near || IN.on) return r; const k = M.bank(x, z); return k > r && k - r < 1.2 ? k : r; }; }
  /* A loose stone lies in the ground, not on it (30 Dec 2026). It was dug in by a set share of its height only, so on a slope 152 of 588 stones round the vale stuck out into the air on their low side, some by more than a
     metre (Jessie: "Look for any floating plants, houses, stones, objects, and fix that!"). Now its rim is nowhere more than a finger over the ground that is drawn (055zzzzzs), a third of its height stays above the
     middle, it is smaller where that cannot be, and where the slope is too steep for even half of it to hold there is no loose stone: it would have rolled down. Worked out again only when its ground is built anew. */
  const seat = it => {
    const at = HH.rooted16 && HH.rooted16.at, c = chunks[(it.cx >> 4) + (it.cz >> 4) * NCX], v = c && c.root16 ? c.rootN16 : -1; if (!at || v < 0) return; if (it.rv === v) { if (it.y16 !== undefined) it.y = it.y16; return; } it.rv = v; it.y16 = undefined;
    if (it.s0 === undefined) { it.s0 = it.s; it.sy0 = it.sy; } it.s = it.s0; it.sy = it.sy0; it.steep = false; const base = at(it.x, it.z); if (base !== base) return;
    let k = 1, drop = 0; for (let n = 0; n < 3; n++) { let lo = base; const a = .66 * it.s0 * k; for (let i = 0; i < 8; i++) { const g = at(it.x + Math.cos(i * .7854) * a, it.z + Math.sin(i * .7854) * a), h = g === g ? g : base - .5; if (h < lo) lo = h; } drop = base - lo; const may = .30 * it.sy0 * Math.max(.62, k) + .03; if (drop <= may) break; k *= Math.max(.45, may / drop * .97); if (k < .42) { it.steep = true; return; } }
    it.s = it.s0 * k; it.sy = it.sy0 * Math.max(.62, k); it.y = it.y16 = base - Math.max(.1 * it.sy + .06, drop - .02);
  };
  { const was = gcValid82; gcValid82 = function (it) { was.apply(this, arguments); if (it.k === 'rock') { seat(it); if (it.steep) it.ok = false; } }; }   /* after 048, which sets it back on top of the ground */
  /* where a foot comes down: on the stone itself. Three stones to a metre, each a step of about a third of a metre (012, valeSteps16) */
  M.tread = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); if (X < 0 || Z < 0 || X >= SX || Z >= SZ || !near) return null; const q = stair(X, Z); if (!q) return null; let dz = z - q.z0 - .5; if (dz < 8) return q.top + .02; const n = Math.floor(dz), t = dz - n; return q.top + .02 - (n - 8) - (t < .53 ? 0 : t < .77 ? .35 : .70); };
  /* the basket and the pots by a door were walls here; they are things that move now (055zzzzzzzzd), and stop her as far as their weight does */
  if (HH.stride16) HH.stride16.ground = (x, z, fb) => { const t = M.tread(x, z); return t !== null && Math.abs(t - fb) < .92 ? t : rig97GroundY(x, z, fb); };

  /* ---- the wall itself (30 Dec 2026) ----
     The wall one sees is round, its stones out to 5.06 m from the middle; the blocks inside it are a stepped square that ends between 3.9 and 4.5. From behind and from the corners one walked up to a metre
     into the stones and saw them from within. Now twenty shapes stand in the wall, from the doorposts round, as high as the stones there still are: a wall somebody has broken through is open where it is
     broken. The room inside keeps its size (its blocks end nearer the middle than these). Asked for by HH.solid16 (055zzzzzzzy) when houses or props change; nothing here runs in a frame. */
  const NR = 20, A0 = .24, DA = (Math.PI * 2 - A0 * 2) / NR, RI = 4.24, RO = 5.07, WR = 2 * RO * Math.tan(DA / 2) + .02; M.wallOn = !/[?&]walls=off/.test(location.search); M.ringN = 0;
  M.ring = (L, make) => {
    M.ringN = 0; if (!M.wallOn) return; houses(); for (const h of HS) { const cx = h.x + MID, cz = h.z + MID, g = h.y, shell = new Set((h.blocks || []).map(b => IDX(b[0], b[1], b[2])));
      const there = (a, y) => { for (const r of [4.25, 3.9, 3.65, 4.45]) { const x = Math.floor(cx + Math.sin(a) * r), z = Math.floor(cz + Math.cos(a) * r); if (inB(x, y, z) && shell.has(IDX(x, y, z)) && world[IDX(x, y, z)]) return true; } return false; };   /* as 012 asks before it lays a stone */
      for (let i = 0; i < NR; i++) { const a = A0 + DA * (i + .5); let k = 0; while (k < 3 && there(a, g + 1 + k)) k++; if (!k) continue; const y0 = g + .5, y1 = g + 1 + k - (k < 3 ? .08 : .12), r = (RI + RO) / 2; L.push(make({ k: 'box', s: [WR, y1 - y0, RO - RI], p: [cx + Math.sin(a) * r, (y0 + y1) / 2, cz + Math.cos(a) * r], r: [a * 180 / Math.PI, 0, 0] }, null)); M.ringN++; } }
  };
  /* walking into one of the island's old ruins climbs it (055zg-shore-climb). Where a ruin stood against a home, that took her up on somebody's roof: a house is climbed only by one who jumps for it */
  M.atWall = (x, z) => { houses(); for (const h of HS) { const u = x - h.x - MID, v = z - h.z - MID; if (u * u + v * v < 5.6 * 5.6) return true; } return false; };
  if (typeof shoreStone113 === 'function') { const was = shoreStone113; shoreStone113 = function (p) { return was.apply(this, arguments) && !M.atWall(p.x + p.fx * p.d, p.z + p.fz * p.d); }; }
  /* the wall is drawn anew when one of its blocks goes or comes: then its shapes are too */
  if (typeof islMesh82 === 'function') { const was = islMesh82; islMesh82 = function () { if (HH.solid16) HH.solid16.stale = true; return was.apply(this, arguments); }; }
  return M;
})();
/* ===================== [UNDER THE BANK] END ===================== */
