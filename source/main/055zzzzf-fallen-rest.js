/* Fallen trunks rest on the ground (FALLEN16, 22 Dec).
   What: a fallen tree (plant life 054, phase 'fallen', mesh fall11 / fall11L / fall11M) is one straight, level log
   mesh: 5.5 m along local x at a fixed height, stretched to the tree's height (sx = h / 5.5) and turned to a random
   direction (the hash yaw of 012 ibAdd and 031 l116Casters). This module wraps ib82Add (drawn trunk) and l116Add (its
   shadow) so each fallen trunk lies where the ground can hold it:
   - try the 16 directions around the hash one, nearest first, and keep the one along which the trunk rests longest;
   - where no direction lets the whole trunk rest, show the part that does (the trunk broke where it hit).
   Why: on a slope the level log stayed at its stump's height for its whole length. In Lisuna's treeline scene at dawn
   (qa/lisuna/days-treeline.png, seed 501758608) a 20.6 m trunk ran level out over a hollow and hung in the air at eye
   height: the "dark bar floating across the valley". Traced in the browser to the 60-vertex fall11L instances
   (drawTreesI, ib82Flush); with them hidden both bars were gone.
   Research (docs/PLANTS.md, "Fallen trunks lie on the ground"):
   - [S] a trunk on flat ground touches the soil along its whole length; on steep or rough ground only in places
     (USDA PNW GTR-164), so a trunk may bridge a dip between two supports;
   - [S] logs settle into the soil under their own weight (PMC2951364);
   - [S] logs slide on very steep slopes, above about 35 degrees (NHESS 2026);
   - [G] the limits: up to a quarter of the trunk's thickness of air (0.15 to 0.4 m) still reads as lying on the ground;
     a span between two supports of at most 6 m with no more than 1.2 m of air under it; a free end of at most 2.5 m
     (a quarter of the trunk) with 0.3 to 0.6 m under it; a trunk that meets a bank stops against it.
     No source found for where a trunk breaks on uneven ground.
   The instanced shaders take only a yaw, so a trunk cannot be tilted down a slope; turning it and shortening it are
   what the existing instance format allows.
   Cost: worked out once per trunk (16 directions, a ground sample every 0.5 m from the cached walking patches,
   001 terrainPatch111) and kept in a map keyed by position. Per frame: one map read per fallen trunk, no allocations.
   After a world edit a trunk is worked out again, at most four per frame. */
const FALLEN16 = { on: true, solved: 0, turned: 0, cut: 0, M: new Map() };
{
  const LEN = 5.5, ST = .5, BRIDGE = 1.2, SPAN = 6, MINLEN = 1.5;
  // fall11build (054): centre line (0,.28) (3.2,.24) (5.5,.18), radius .34 .2 .08, along local x
  const yc = u => u < 3.2 ? .28 - .04 * u / 3.2 : .24 - .06 * Math.min(1, (u - 3.2) / 2.3);
  const rr = u => u < 3.2 ? .34 - .14 * u / 3.2 : .2 - .12 * Math.min(1, (u - 3.2) / 2.3);
  const ground = (x, z) => {
    let g = HH.rooted16 ? HH.rooted16.at(x, z) : NaN; if (g === g) return g;   /* the ground as it is drawn (055zzzzzs) */
    g = null; try { g = surfY(x, z); } catch (_) {}
    if (g == null || !(g === g)) { const X = Math.max(0, Math.min(SX - 1, Math.floor(x))), Z = Math.max(0, Math.min(SZ - 1, Math.floor(z))); g = terrainHeights[X + Z * SX] + 1; }
    return g;
  };
  /* how far from its foot the trunk lies on the ground along one direction (local +x is world (cos yaw, -sin yaw)) */
  const restLen = (x, y, z, yaw, sx, sy) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), Lw = LEN * sx, dia = .68 * sy;
    // [G] air that still reads as lying on the ground grows with the trunk: a quarter of its foot's thickness, 0.15 to 0.4 m
    const TOUCH = Math.max(.15, Math.min(.4, .25 * dia)), OVER_GAP = Math.max(.3, Math.min(.6, .4 * dia));
    // air: how far the ground lies below the stump's level (the model sits level on flat ground, its own taper lift is
    // part of it); a bank: ground up through most of the trunk's thickness. Both as one number, BANK for a bank.
    const BANK = -1e9, gap = d => { const u = d / sx, gr = ground(x + c * d, z - s * d); return gr - (y + sy * (yc(u) - rr(u))) > 1.6 * rr(u) * sy ? BANK : y - gr; };
    let sup = 0, span = 0, d = ST;
    for (; d <= Lw + 1e-6; d += ST) {
      const g = gap(d);
      if (g === BANK) return Math.max(sup, d - ST);
      if (g <= TOUCH) { if (span <= BRIDGE) { sup = d; span = 0; continue; } break; }
      span = Math.max(span, g); if (span > BRIDGE || d - sup > SPAN) break;
    }
    if (Lw - sup < ST) return Lw;
    let end = sup; const ov = Math.min(2.5, .25 * Lw);
    for (let e = sup + ST; e <= Lw + 1e-6 && e - sup <= ov + 1e-6; e += ST) { const g = gap(e); if (g > OVER_GAP || g === BANK) break; end = e; }
    return Lw - end < ST ? Lw : end;
  };
  const solve = (E, x, y, z, yaw0, sx, sy) => {
    const Lw = LEN * sx; let best = -1, by = yaw0;
    for (let k = 0; k < 16; k++) {
      const j = k === 0 ? 0 : (k & 1) ? (k + 1) >> 1 : -(k >> 1), yaw = yaw0 + j * Math.PI / 8, L0 = restLen(x, y, z, yaw, sx, sy), L = FALLEN16.clear ? Math.min(L0, FALLEN16.clear(x, z, yaw, L0, sx, sy)) : L0;   /* clear: metres of it that keep off a way people use every day (055zzzzzzzm) */
      if (L > best + .25) { best = L; by = yaw; }
      if (best >= Lw - 1e-3) break;
    }
    const keep = Math.min(Lw, Math.max(best, MINLEN));
    E.yaw = by; E.sx = sx * keep / Lw; E.full = keep >= Lw - 1e-3;
    FALLEN16.solved++; if (by !== yaw0) FALLEN16.turned++; if (!E.full) FALLEN16.cut++;
  };
  let frame = -1, redo = 0;
  /* the resting yaw and length of the trunk at x, z: E.yaw and E.sx */
  const rest = FALLEN16.rest = (x, y, z, yaw, sx, sy) => {
    const key = Math.round(x * 4) * 16384 + Math.round(z * 4), ver = typeof worldVer !== 'undefined' ? worldVer : 0;
    let E = FALLEN16.M.get(key);
    if (E && E.sx0 === sx && E.sy0 === sy && E.y0 === y && E.yaw0 === yaw) {
      if (E.ver === ver) return E;
      const f = typeof frameN !== 'undefined' ? frameN : Math.floor(performance.now() / 16); if (f !== frame) { frame = f; redo = 0; }
      if (redo >= 4) return E; redo++;
    }
    if (!E) { E = { sx0: 0, sy0: 0, y0: 0, yaw0: 0, ver: 0, yaw: 0, sx: 0, full: true }; if (FALLEN16.M.size > 4096) FALLEN16.M.clear(); FALLEN16.M.set(key, E); }
    E.sx0 = sx; E.sy0 = sy; E.y0 = y; E.yaw0 = yaw; E.ver = ver;
    try { solve(E, x, y, z, yaw, sx, sy); } catch (_) { E.yaw = yaw; E.sx = sx; E.full = true; }
    return E;
  };
  const isLog = n => typeof n === 'string' && n.charCodeAt(0) === 102 && n.startsWith('fall11');
  if (typeof ib82Add === 'function') { const old = ib82Add; ib82Add = function (name, x, y, z, yaw, sx, sy, sz, r, g, b, sun, bl) {
    if (FALLEN16.on && isLog(name) && sx > 0 && sy > 0) { const E = rest(x, y, z, yaw, sx, sy); return old.call(this, name, x, y, z, E.yaw, E.sx, sy, sz, r, g, b, sun, bl); }
    return old.apply(this, arguments); }; }
  if (typeof l116Add === 'function') { const old = l116Add; l116Add = function (mesh, x, y, z, yaw, sx, sy, sz) {
    if (FALLEN16.on && isLog(mesh) && sx > 0 && sy > 0) { const E = rest(x, y, z, yaw, sx, sy); return old.call(this, mesh, x, y, z, E.yaw, E.sx, sy, sz); }
    return old.apply(this, arguments); }; }
}
