/* ===================== [RIVER VALLEY v1.13.2] =====================
   Found in play (a new sandbox world): "the village is like floating and the river is at the bottom". On the 80 m island the
   middle of the island, where the village stands, is about 11 m above the river. The river's valley side was at most 18 m wide,
   and the village's levelled ground (buildRuins, expandVale63) filled it back up to the village's height with only a 5 m blend,
   so the bank became a wall of rock 9-12 m high with the village on top. Terrain version 5 (new games only; saved worlds keep
   their ground):
   - the valley side is wider: the land eases down to the floodplain over up to 34 m, about 18-25 degrees, instead of 18 m;
   - after the village ground is levelled, the ground between the village and the river is relaxed into a slope no steeper than
     about 1 in 2, raising the low ground and lowering the high, but never touching the village's own ground, the houses, lots,
     roads, trees, anything built, or the water. */
const RV113 = { err: [], moved: 0 };
function rvOn113() { return typeof HH_TV !== 'undefined' && HH_TV >= 5 && SY >= 64 && SX > 128; }

/* 1. a wider valley side, in the island's shape itself */
{ const old = worldShape; worldShape = function (x, z, h, d, isl) {
  const r = old.apply(this, arguments);
  try {
    if (!rvOn113() || r < SEA + 2) return r;
    const [rd, rs] = riverDist(x, z), w = 2.6 + rs * 2.4, F = 7, edge = w + 2.4 + F; if (rd < edge) return r;
    let top = h; try { if (typeof rlOn113 === 'function' && rlOn113()) top = rlLift113(x, z, h, d); } catch (_) {}
    top = Math.max(SEA + 2, top); const B = Math.min(34, 6 + (top - SEA - 2) * 2.2); if (rd >= edge + B) return r;
    const u = (rd - edge) / B, e = u * u * (3 - 2 * u);
    return Math.min(r, Math.round(SEA + 2 + (top - SEA - 2) * e));
  } catch (e) { if (RV113.err.length < 5) RV113.err.push('shape ' + (e && e.message || e)); return r; }
}; }

/* 2. after the village ground is levelled: relax the ground round it into a walkable slope */
function rvRelax113() {
  if (!rvOn113() || !spawn || !Number.isFinite(spawn.cx)) return 0;
  const cx = spawn.cx, cz = spawn.cz, X0 = Math.max(3, cx - 23 - 30), X1 = Math.min(SX - 4, cx + 25 + 30), Z0 = Math.max(3, cz - 18 - 30), Z1 = Math.min(SZ - 4, cz + 25 + 30);
  const NX = X1 - X0 + 1, NZ = Z1 - Z0 + 1, H = new Int16Array(NX * NZ), fix = new Uint8Array(NX * NZ), wet = new Uint8Array(NX * NZ);
  /* the houses go up after this (makeVale63's specs, about 6 m round each with its turf berm) */
  const homes = [[cx - 20, cz + 8], [cx - 22, cz - 7], [cx - 9, cz - 15], [cx + 6, cz - 15], [cx + 17, cz - 3], [cx - 7, cz + 19]];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = X0 + i, z = Z0 + j, c = x + z * SX, k = i + j * NX, th = terrainHeights[c]; H[k] = th;
    if (world[IDX(x, th + 1, z)] === WATER || th < SEA) { wet[k] = 1; fix[k] = 1; continue; }
    if (typeof rhFixed113 === 'function' && rhFixed113(c)) { wet[k] = 1; fix[k] = 1; continue; }   /* the river head's cliff, pool and cave (055ze) */
    if (x >= cx - 13 && x <= cx + 17 && z >= cz - 9 && z <= cz + 19) { fix[k] = 1; continue; }   /* the village's own ground */
    if (homes.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 9.5)) { fix[k] = 1; continue; }
    if (lotAt[c] > 0 || (typeof roadT !== 'undefined' && roadT[c]) || (typeof roadG !== 'undefined' && roadG[c])) { fix[k] = 1; continue; }
    /* anything standing on it (a trunk, a wall, a prop, a crate) keeps its ground */
    /* anything built on it (a wall, a prop, a crate) keeps its ground; trees are felled below if their ground moves */
    for (let y = th + 1; y <= Math.min(SY - 1, th + 3); y++) { const q = IDX(x, y, z), b = world[q]; if (treeTrunkCells.has(q)) break; if (b && b !== AIR && b !== LEAVES && b !== LOG && b !== WATER && !(B[b] && B[b].plant)) { fix[k] = 1; break; } }
    if (!fix[k]) try { if (psolid[IDX(x, th + 1, z)]) fix[k] = 1; } catch (_) {}
  }
  const N1 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N2 = [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (let it = 0; it < 60; it++) { let ch = 0;
    for (const dir of [1, -1]) for (let jj = 0; jj < NZ; jj++) for (let ii = 0; ii < NX; ii++) {
      const i = dir > 0 ? ii : NX - 1 - ii, j = dir > 0 ? jj : NZ - 1 - jj, k = i + j * NX; if (fix[k]) continue;
      let lo = -1e9, hi = 1e9;
      const take = (L, K) => { for (const [a, b] of L) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= NX || J >= NZ) continue; const q = I + J * NX, h = H[q];
        hi = Math.min(hi, h + K); if (!wet[q]) lo = Math.max(lo, h - K); } };
      take(N1, 1); take(N2, 1);
      let h = H[k]; if (h > hi) h = hi; else if (h < lo) h = lo; if (lo > hi) h = Math.round((lo + hi) / 2);
      if (h !== H[k]) { H[k] = h; ch++; } }
    if (!ch) break; }
  /* trees whose ground moves are felled (the village clears its edge the same way) */
  try { for (let t = treeCanopies.length - 1; t >= 0; t--) { const T = treeCanopies[t], i = Math.floor(T.x) - X0, j = Math.floor(T.z) - Z0; if (i < 0 || j < 0 || i >= NX || j >= NZ) continue;
    const k = i + j * NX; if (!fix[k] && H[k] !== terrainHeights[Math.floor(T.x) + Math.floor(T.z) * SX]) grdFellTree(t); } } catch (e) { RV113.err.push('fell ' + (e && e.message || e)); }
  let n = 0;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = i + j * NX; if (fix[k]) continue; const x = X0 + i, z = Z0 + j; if (H[k] === terrainHeights[x + z * SX]) continue;
    if (H[k] <= SEA) H[k] = SEA + 1; try { const top = world[IDX(x, terrainHeights[x + z * SX], z)]; grdSetCol(x, z, H[k], top === SAND); n++; } catch (_) {}   /* bare rock from the old steep face grows grass again; sand stays sand */ }
  /* rock left from the old steep face where the ground is no longer steep: grass again (1.13's rock pass makes a drop of 3 m bare) */
  for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = i + j * NX; if (fix[k]) continue; const x = X0 + i, z = Z0 + j, th = terrainHeights[x + z * SX];
    if (world[IDX(x, th, z)] !== STONE) continue; let drop = 0; for (const [a, b] of N1) drop = Math.max(drop, th - terrainHeights[x + a + (z + b) * SX]);
    if (drop < 2) { try { setBlock(x, th, z, GRASS); n++; } catch (_) {} } }
  RV113.moved = n; return n;
}
if (typeof expandVale63 === 'function') { const old = expandVale63; expandVale63 = function () { const r = old.apply(this, arguments); try { rvRelax113(); } catch (e) { RV113.err.push('relax ' + (e && e.message || e)); } return r; }; }
window.__rv113 = () => ({ on: rvOn113(), moved: RV113.moved, err: RV113.err });
/* ===================== [RIVER VALLEY v1.13.2] END ===================== */
