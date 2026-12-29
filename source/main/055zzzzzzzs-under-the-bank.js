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
   door, which were blocks a metre high to the feet, are a stair to walk on, and each foot finds its own tread; the pots and the basket beside a door are solid.
   Cost: four reads of a small table for each corner asked for; the table is made again only when the houses change. */
HH.underBank16 = (() => {
  const M = { err: null, n: 0 }; let of = null, T = null, size = 0;   /* T: for each column whose top is a hidden block of earth, the height of the ground under it + 1; else 0 */
  const EARTH = new Set([BID.dirt, BID.grass, GRASS, DIRT]);
  function table() {
    if (of === skinCells && size === SX * SZ && T) return T; of = skinCells; const n = SX * SZ; if (size !== n || !T) { T = new Uint8Array(n); size = n; } else if (M.n) T.fill(0); M.n = 0; if (!skinCells) return T;
    for (const i of skinCells) { const j = i % n, y = (i - j) / n; if (T[j] || terrainHeights[j] !== y || !EARTH.has(world[i])) continue; let k = y - 1; while (k > 0 && (skinCells.has(k * n + j) || !world[k * n + j])) k--; if (y - k <= 3 && EARTH.has(world[k * n + j])) { T[j] = k + 1; M.n++; } }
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
      for (let q = k; q < k + 32; q += 8) { V[q + 1] = mean(V[q], V[q + 2], y); V[q + 3] = -1; V[q + 4] = gEnc(V[q], V[q + 2], 0, 0); if (V[q + 5] < .8) V[q + 5] = .8; if (V[q + 7] < .8) V[q + 7] = .8; } }
  } catch (e) { M.err = String(e && e.message || e); } return r; }; }
  /* ---------- what one stands on round a house ---------- */
  const MID = MID81 + .5, SET = {}; for (const k in HH.homes16.DOORSET) { const L = HH.homes16.DOORSET[k]; SET[k] = []; L.forEach((q, i) => SET[k].push(q[0], q[1] + 4.75, i ? q[2] : .20)); }   /* the basket and the pots by a door (055zzzzz7), from the middle of the house: x, z, how wide */
  let HS = [], near = null, sig = 0, ver = -1; const STAIR = new Map();
  function houses() {   /* the list is looked at again when the world has changed; the table is made again only when a house has come, gone or moved */
    if (ver === worldVer && near && near.length === SX * SZ) return; ver = worldVer; const A = typeof VALE63 !== 'undefined' && VALE63.structures || [], B = HH.fourDoors16 ? HH.fourDoors16.H : []; let q = SEED | 0; for (let k = 0; k < 2; k++) { const L = k ? B : A; for (let i = 0; i < L.length; i++) { const h = L[i]; if (h && h.style82 && !h.removed) q = Math.imul(q ^ (h.x + h.z * 512 + h.y * 262144 + (h.broken81 ? 7 : 0) + k), 16777619) | 0; } }
    if (q === sig && near && near.length === SX * SZ) return; sig = q; if (!near || near.length !== SX * SZ) near = new Uint8Array(SX * SZ); else near.fill(0); HS = []; STAIR.clear();
    for (const L of [A, B]) for (const h of L) { if (!h || !h.style82 || h.removed || HS.length > 250) continue; HS.push(h); const cx = h.x + MID, cz = h.z + MID, n = HS.length; h.own16 = L === A; for (let z = Math.max(0, Math.floor(cz - 9)); z <= Math.min(SZ - 1, cz + 9); z++) for (let x = Math.max(0, Math.floor(cx - 9)); x <= Math.min(SX - 1, cx + 9); x++) { const d = Math.hypot(x + .5 - cx, z + .5 - cz), o = near[x + z * SX]; if (d < 9.4 && (!o || d < Math.hypot(x + .5 - HS[o - 1].x - MID, z + .5 - HS[o - 1].z - MID))) near[x + z * SX] = n; }
      if (h.own16) for (let d = 8; d <= 10; d++) for (let u = -1; u <= 2; u++) { const x = h.x + MID81 + u, z = h.z + MID81 + d; if (inB(x, h.y + 8 - d, z)) STAIR.set(x + z * SX, { y: h.y + 8 - d, top: h.y + 1, z0: h.z + MID81, gy: 0, a: 0, b: 0, c: 0, d: 0 }); } }
  }
  M.raw = (x, z) => raw(x, z);   /* the bare land, for whoever draws the bank itself (012) */
  /* where the ground falls away under the bank by less than a man's waist the sod runs on down to it as a slope (012, valeBank16: the same numbers) */
  const raw = terrainPoint111, toe = (h, x, z, u, v, r) => { const lane = v > 0 && Math.abs(u) < .22 * r, cx = h.x + MID, cz = h.z + MID, a = raw(cx + u / r * 7.5, cz + v / r * 7.5); if (a === null) return -1e9; const drop = h.y + 1 - a, far = (lane ? 7.25 : 7.35) + Math.max(0, drop) * (lane ? 1.7 : 1.15); if (drop >= (lane ? .95 : 1.3) || r >= far) return -1e9; const b = raw(cx + u / r * far, cz + v / r * far); return b === null || b >= h.y + 1.2 ? -1e9 : h.y + 1.05 + (b - .08 - h.y - 1.05) * (r - 7.2) / (far - 7.2); };
  const bankOf = (h, x, z) => { const u = x - h.x - MID, v = z - h.z - MID, r = Math.hypot(u, v); if (r < 4.6 || r > 8.95) return -1e9; if (v > 0 && Math.abs(u) < .55 && v < 7.55) return h.y + 1.01;   /* the flat stones of the lane */ if (r > 7.2) return toe(h, x, z, u, v, r); const low = 1.4 * Math.pow(Math.max(0, 1 - (r - 4.6) / 2.3), 1.4);
    if (v > 0 && Math.abs(u) < v * .546) return h.own16 && v < (u > 0 && h === VALE63.structures[2] ? 6.3 : 7.12) && Math.abs(u) > .86 && Math.abs(u) < 1.20 ? h.y + 1 + Math.min(.44, Math.max(.17, low)) : r < 7.1 ? h.y + 1.01 : -1e9;   /* the row of stones on each side of the cut, and the floor of it */
    return r > 7.05 ? -1e9 : h.y + 1.02 + Math.min(.44, low); };
  /* how high the bank stands here, or -1e9 where there is none */
  M.bank = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return -1e9; houses(); const n = near[X + Z * SX]; return n ? bankOf(HS[n - 1], x, z) : -1e9; };
  const stair = (x, z) => { if (!STAIR.size) return null; const i = x + z * SX, q = STAIR.get(i); return q && terrainHeights[i] === q.y && world[IDX(x, q.y, z)] === BID.cpath ? q : null; };
  const ramp = (q, dz) => q.top - Math.max(0, dz - 8.25);
  { const was = terrainPatch111; terrainPatch111 = function (x, z) {   /* a flight of steps carries the body like a slope that touches the noses of its stones */
      if (x >= 0 && z >= 0 && x < SX && z < SZ && !IN.on) { houses(); const q = stair(x, z); if (q) { const dz = z - q.z0, low = !stair(x, z + 1); q.gy = q.y; q.a = q.b = ramp(q, dz - .5); q.c = q.d = ramp(q, dz + .5); if (low) { const m = naturalCornerY(x, z + 1, q.c), n = naturalCornerY(x + 1, z + 1, q.d); if (Math.abs(m - q.c) < .9) q.c = m; if (Math.abs(n - q.d) < .9) q.d = n; } return q; } }
      return was.apply(this, arguments); }; }
  { const was = terrainPoint111; terrainPoint111 = function (x, z) { const r = was.apply(this, arguments); if (r === null || !near || IN.on) return r; const k = M.bank(x, z); return k > r && k - r < 1.2 ? k : r; }; }
  { const was = terrainSupport111; terrainSupport111 = function (x, z, hw) { const r = was.apply(this, arguments); if (r === null || !near || IN.on) return r; const k = M.bank(x, z); return k > r && k - r < 1.2 ? k : r; }; }
  /* where a foot comes down: on the stone itself. Three stones to a metre, each a step of about a third of a metre (012, valeSteps16) */
  M.tread = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); if (X < 0 || Z < 0 || X >= SX || Z >= SZ || !near) return null; const q = stair(X, Z); if (!q) return null; let dz = z - q.z0 - .5; if (dz < 8) return q.top + .02; const n = Math.floor(dz), t = dz - n; return q.top + .02 - (n - 8) - (t < .53 ? 0 : t < .77 ? .35 : .70); };
  { const was = bodyBlocked111; bodyBlocked111 = function (x, y, z, hw, h) { if (near && !IN.on) { const X = Math.floor(x), Z = Math.floor(z); if (X >= 0 && Z >= 0 && X < SX && Z < SZ) { const n = near[X + Z * SX], q = n ? HS[n - 1] : null; if (q && q.own16 && !q.broken81 && z > q.z + MID + 6 && y < q.y + 1.5 && y + h > q.y + 1) { const T = SET[q.at16 && q.at16.set || '']; for (let i = 0; i < 9; i += 3) { const a = x - q.x - MID - T[i], b = z - q.z - MID - T[i + 1], r = T[i + 2] + hw * .8; if (a * a + b * b < r * r) return true; } } } } return was.apply(this, arguments); }; }
  if (HH.stride16) HH.stride16.ground = (x, z, fb) => { const t = M.tread(x, z); return t !== null && Math.abs(t - fb) < .92 ? t : rig97GroundY(x, z, fb); };
  return M;
})();
/* ===================== [UNDER THE BANK] END ===================== */
