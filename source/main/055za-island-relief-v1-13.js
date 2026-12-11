/* ===================== 1.13 THE BIGGER ISLAND: RELIEF =====================
   New games are 320 m wide and 80 m tall (terrain version 4). Saved games keep the island they were made on:
   the save says its width (ws), height (wy) and terrain version (tv), and the game reloads at that size.
   The relief follows the 1440s island brief (docs/island/ART-STANDARDS.md, refs 09, 11, 13, 14):
   - one volcanic massif towards the coast on the side of the island away from the river, its summit 45-51 m above the sea,
     rising gently from the edge of the vale (a buildable saddle) and steeply near the top and on the seaward side,
     with ridged spurs rather than a smooth cone;
   - three barrancos running from below the summit down to coves, narrow and V-shaped high up, wider lower down,
     with a rocky bed; one of them forks;
   - stretches of high sea cliff on the massif's coast with a strip of black beach at the foot, and gentler slopes between;
   - Valle de la Ceniza's ground (the middle of the island) and the river side, where the landing and Camino del Puerto are,
     keep today's gentle shape, so the settlements and routes still find their places.
   Steep faces are bare rock: where the ground drops 3 m or more to a neighbour, the top and the soil under it are stone. */
const RL113 = { err: [] };
function rlOn113() { return typeof HH_TV !== 'undefined' && HH_TV >= 4 && SY >= 64 && SX > 128; }
function rlSm113(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function rlWrap113(a) { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; }
function rlFrame113() {
  if (RL113.seed === SEED && RL113.sx === SX) return RL113.f;
  const ra = (hash3(7, SEED % 1000, 3, SEED) || .3) * 6.283;            /* the river's direction, as riverPts draws it */
  const pa = ra + Math.PI + (hash3(11, SEED % 997, 5, SEED) - .5) * .6;   /* the massif stands across the island from it */
  const f = { ra, pa, px: Math.cos(pa) * .52, pz: Math.sin(pa) * .52, rav: [] };
  /* three barrancos, fanning out from the summit away from the middle; the middle one forks low down */
  for (const [k, off, r0] of [[0, -.95, .14], [1, .05, .1], [2, 1.0, .16], [3, .42, .44]]) f.rav.push({ k, th: pa + off + (hash3(k, 3, 9, SEED) - .5) * .3, r0 });
  RL113.seed = SEED; RL113.sx = SX; RL113.f = f; return f;
}
function rlLift113(x, z, h, d) {
  if (h < SEA + 2) return h;                                              /* shallows and the beach strip keep their shape: the cliff foot */
  const F = rlFrame113(), u = (x - SX / 2 + .5) / (SX / 2), v = (z - SZ / 2 + .5) / (SZ / 2);
  const dc = Math.hypot(u, v), ang = Math.atan2(v, u), dRiver = Math.abs(rlWrap113(ang - F.ra));
  const keep = rlSm113(.22, .75, dc) * rlSm113(.8, 1.4, dRiver);          /* Valle de la Ceniza and the river side stay as they are */
  if (keep <= 0) return h;
  const dp = Math.hypot(u - F.px, v - F.pz);
  const ridged = 1 - Math.abs(fbm2(x * .028 + 11, z * .028, SEED + 131, 3) * 2 - 1);
  const cone = Math.max(0, 1 - dp / .9);
  let up = 59 * Math.pow(cone, 2.4) * (.72 + .38 * ridged);   /* concave like a volcano's flank: about 10-16 degrees at the edge of the vale, 45-50 near the top */
  /* the coast: cliffs where the noise says so (the lift runs right to the beach line), slopes elsewhere */
  const facing = Math.max(0, Math.cos(ang - F.pa));
  const cliffy = rlSm113(.46, .6, fbm2(x * .02 + 71, z * .02, SEED + 137, 2)) * facing;
  const shore = rlSm113(.99, .8, d);
  up = up * (cliffy + (1 - cliffy) * shore) + 16 * cliffy * rlSm113(.6, .85, d) * (.7 + .3 * ridged);
  /* barrancos: cut back towards the old ground, V-shaped, widening downhill, from below the summit to the sea */
  const th = Math.atan2(v - F.pz, u - F.px);
  let cut = 0;
  for (const R of F.rav) {
    const wob = Math.sin(dp * 9 + R.k * 1.7) * .22 + (fbm2(x * .05 + R.k * 13, z * .05, SEED + 141, 2) - .5) * .35;
    const lat = Math.abs(rlWrap113(th - R.th - wob)) * dp, w = .018 + .07 * dp;
    const g = Math.exp(-(lat / w) * (lat / w)) * rlSm113(R.r0, R.r0 + .14, dp);
    if (g > cut) cut = g;
  }
  up = up * (1 - .88 * cut) - 1.5 * cut * keep;                            /* the bed lies a little below the old ground: rocks and runoff */
  return Math.round(h + up * keep);
}
{ const old = worldShape; worldShape = function (x, z, h, d, isl) { try { if (rlOn113()) h = rlLift113(x, z, h, d); } catch (e) { if (RL113.err.length < 5) RL113.err.push(String(e && e.message || e)); } return old.call(this, x, z, h, d, isl); }; }
/* No face steeper than the drawn ground can show. The ground is drawn as one smooth surface only where a square's corners
   lie within a few metres of its neighbours' ([TRAVERSAL v111], naturalCornerY); a bigger step is drawn as a flat stone wall,
   and a stack of them reads as a staircase. So before the island is filled, every land square is lowered until it stands
   at most RL113.K above each neighbour: cliffs and barranco walls become steep continuous faces (about 70 degrees)
   instead of steps. Only land is lowered, never below the beach line, and the sea floor is left alone. */
RL113.K = 3;
function rlLimit113(G) {
  const K = RL113.K, lo = SEA - 1, f = (i) => G[i] < SEA ? Math.max(G[i], lo) : G[i];
  for (let it = 0; it < 4; it++) {
    let ch = 0;
    for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { const i = x + z * SX; if (G[i] < SEA) continue; let m = G[i];
      if (x > 0) m = Math.min(m, f(i - 1) + K); if (z > 0) m = Math.min(m, f(i - SX) + K); if (m < G[i]) { G[i] = Math.max(SEA, m); ch++; } }
    for (let z = SZ - 1; z >= 0; z--) for (let x = SX - 1; x >= 0; x--) { const i = x + z * SX; if (G[i] < SEA) continue; let m = G[i];
      if (x < SX - 1) m = Math.min(m, f(i + 1) + K); if (z < SZ - 1) m = Math.min(m, f(i + SX) + K); if (m < G[i]) { G[i] = Math.max(SEA, m); ch++; } }
    if (!ch) break;
  }
  return G;
}
{ const old = generate; generate = function (seed) {
  if (!rlOn113()) return old.apply(this, arguments);
  const hA = heightAt; let G = null;
  try { SEED = seed | 0; G = new Int16Array(SX * SZ); for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) G[x + z * SX] = clamp(hA(x, z), 3, SY - 12); rlLimit113(G); }
  catch (e) { G = null; if (RL113.err.length < 5) RL113.err.push('limit ' + (e && e.message || e)); }
  if (G) heightAt = (x, z) => (x >= 0 && z >= 0 && x < SX && z < SZ) ? G[x + z * SX] : hA(x, z);
  try { return old.apply(this, arguments); } finally { heightAt = hA; }
}; }
/* bare rock on the steep faces */
{ const old = generate; generate = function () {
  const r = old.apply(this, arguments);
  try {
    if (!rlOn113()) return r;
    let n = 0;
    for (let z = 1; z < SZ - 1; z++) for (let x = 1; x < SX - 1; x++) {
      const i = x + z * SX, h = terrainHeights[i]; if (h <= SEA + 2) continue;
      const drop = h - Math.min(terrainHeights[i - 1], terrainHeights[i + 1], terrainHeights[i - SX], terrainHeights[i + SX]);
      if (drop < 3) continue;
      if (world[IDX(x, h + 1, z)] === LOG) continue;                         /* a tree stands here: leave its soil */
      for (let y = h; y > h - 5 && y > 0; y--) { const b = world[IDX(x, y, z)]; if (b === GRASS || b === DIRT || b === SAND) world[IDX(x, y, z)] = STONE; }
      n++;
    }
    RL113.rock = n;
  } catch (e) { RL113.err.push('rock ' + (e && e.message || e)); }
  return r;
}; }
