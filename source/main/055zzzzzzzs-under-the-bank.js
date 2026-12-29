/* ===================== [UNDER THE BANK] BEGIN · owner claudeA · HH.underBank16 =====================
   Where the earth banked against a stone house meets the open ground, there is ground.

   Why: on Lisuna's walk home (work sheet 73) a black hole with a streaked wall opened in the grass beside Aulinai's house. The island's houses stand in a ring of earth blocks that are hidden, because a
   smooth bank is drawn over them (012). Three things went wrong at the edge of it wherever a house stands on a slope: the blocks that fill the low ground up to the floor were hidden too, though nothing is
   drawn in their place; the corners of the open ground beside the ring took their height from the hidden blocks, so the grass stood up to half a metre above the bank and one saw under it; and the
   ground beneath the ring was laid flat, with a picture of earth that has no light.
   What it does: fill at or below the floor stays visible; a corner that touches both the ring and the open ground takes the height of the ground, not of the ring (to draw it and to walk on it: they are the
   same number); what shows of the ground under the ring is the same grass as its neighbours.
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
  return M;
})();
/* ===================== [UNDER THE BANK] END ===================== */
