/* ===================== [SEA CAVES v1.12] =====================
   The time caves are sea caves: cut by the waves into layered rock at the shore, after the reference photographs of coastal
   sea caves and arches, and after what is known of real ones (docs/SEA-CAVES.md, with sources). Drawn over the carved blocks:
   - the rock: the headland round each cave (cliff, arch, gully, skylight shaft and floor) is one smooth surface made from the
     island's own blocks: their occupancy at a quarter of a block, blurred, roughened by the beds' relief, and meshed with
     surface nets, with smooth normals and its own ambient occlusion. The island stops drawing its faces there, and its
     ground stops ramping up the cliff (that ramp closed the mouths when seen from outside). The floor is the same surface,
     drawn as sand wherever the block under it is sand. The beds are one function in the shape and in the colour: dark basalt that stands out in ledges and breaks along the vertical joints of its columns, yellow tuff cut
     back into alcoves and honeycomb, pale ignimbrite with flecks of pumice. Above the surf the walls are broken into chunky
     plucked facets; where the surf reaches they are ground smooth;
   - the bands of the shore by height over the sea: red crusts and brown weed at the foot (the weed only in the light of the
     mouth), barnacles, the black lichen band, a salt bloom, orange lichen and grey tufts of orchil on the sunny cliff;
   - the light, from where it can come: the sky through the mouth and the skylight (each point knows how much of them it sees
     and which way), the sun only where a line to it passes through no rock (traced, and traced again as the sun moves), warm
     light bounced off the sunlit sand, and over the water blue-green light from below with moving caustic lines;
   - fallen slabs of the beds on the sand, rounded cobbles where the sea reaches, limpets at the waterline, a ladder up
     through the skylight, grass over the edges, a shaft of sun with motes;
   - the sea in the gully: the swell on its 9.5 s period in groups, each wave running in as a foaming bore, slamming into
     the head under the roof, throwing spray and draining back; the big ones boom;
   - the life: red rock crabs on the rock and sand (mostly black, the odd larger red one), seals hauled out in a cave once
     the colony hunts them;
   - the eye: about a second to adjust going in or out, brightening the dim inside up to 2.3 times.
   Each cave is built the first time the player comes near it, one per frame. */

const SC112 = { key: '', parts: [], prog: null, sprog: null, wprog: null, fprog: null, sbuf: null, wbuf: null, fbuf: null, job: null, fx: [], lt: 0, lateT: 0 };
TC112.floorAt = new Map();
/* the ground of the caves as drawn, for what stands on it (crabs' feet): the heights of the rock surface's upward faces on a
   quarter-block grid; a point can hold more than one (the floor, a ledge, the top over the roof) */
SC112.hg = new Map();
const SC_HQ112 = 4;
function scHgAdd112(A, B, C) { const q = SC_HQ112, x0 = Math.ceil(Math.min(A[0], B[0], C[0]) * q - .5), x1 = Math.floor(Math.max(A[0], B[0], C[0]) * q - .5), z0 = Math.ceil(Math.min(A[2], B[2], C[2]) * q - .5), z1 = Math.floor(Math.max(A[2], B[2], C[2]) * q - .5);
  const d = (B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2]); if (Math.abs(d) < 1e-9) return;
  for (let X = x0; X <= x1; X++) for (let Z = z0; Z <= z1; Z++) { const px = (X + .5) / q, pz = (Z + .5) / q, u = ((px - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (pz - A[2])) / d, v = ((B[0] - A[0]) * (pz - A[2]) - (px - A[0]) * (B[2] - A[2])) / d;
    if (u < -1e-4 || v < -1e-4 || u + v > 1 + 1e-4) continue; const y = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v, k = X + Z * SX * q, L = SC112.hg.get(k); if (L) { if (!L.some(h => Math.abs(h - y) < .05)) L.push(y); } else SC112.hg.set(k, [y]); } }
/* the drawn cave ground under (x, z) nearest to a height a little over y, or null outside the caves (bilinear over the grid) */
function scFloor112(x, z, y) { if (!SC112.hg.size) return null; const q = SC_HQ112, fx = x * q - .5, fz = z * q - .5, X = Math.floor(fx), Z = Math.floor(fz), u = fx - X, v = fz - Z; let s = 0, w = 0;
  for (const [dx, dz, ww] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const L = SC112.hg.get(X + dx + (Z + dz) * SX * q); if (!L) continue; let best = null;
    for (const h of L) if (h < y + .45 && (best === null || Math.abs(h - y) < Math.abs(best - y))) best = h; if (best === null) continue; s += best * ww; w += ww; }
  return w > .2 ? s / w : null; }

/* ---------- shared with the shader: the same numbers on both sides, so shape and colour agree ---------- */
const scWarp112 = (x, z) => .45 * Math.sin(x * .11 + Math.sin(z * .07) * 1.7) + .3 * Math.sin(z * .13 - x * .05) + .12 * Math.sin((x + z) * .37) + .1 * Math.sin(x * 1.1 + z * .3) + .07 * Math.sin(z * 1.7 - x * .8);
const scFr112 = v => v - Math.floor(v);
function scHws112(x, y, z) { let a = scFr112(x * .1031), b = scFr112(y * .1031), c = scFr112(z * .1031); const d = a * (c + 31.32) + b * (b + 31.32) + c * (a + 31.32); a += d; b += d; c += d; return scFr112((a + b) * c); }
/* the beds: thickness from about 0.7 to 2.2 m; each bed is basalt (0), ignimbrite (1) or tuff (2) */
const scBedU112 = (x, y, z) => { const t = (y + scWarp112(x, z)) * .95; return t + .4 * Math.sin(t * 1.3); };
const scBedT112 = bi => { const h = scFr112(.6180339 * bi + .0137 * bi * bi + .31); return h < .80 ? 0 : 1; }; /* black basalt, like the rest of the island's shore (playtest: coloured beds made the mouth stand out like a painted sign); a thin pale or ochre bed very rarely */
/* the columns of a basalt flow, seen from above: how far a point is from a joint between two columns */
function scVor2112(x, z) { const xi = Math.floor(x), zi = Math.floor(z); let m1 = 9, m2 = 9;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = xi + a, Z = zi + b, px = X + .1 + .8 * scHws112(X, Z, 7), pz = Z + .1 + .8 * scHws112(X, Z, 13), q = (px - x) ** 2 + (pz - z) ** 2; if (q < m1) { m2 = m1; m1 = q; } else if (q < m2) m2 = q; }
  return Math.sqrt(m2) - Math.sqrt(m1); }

function scVN112(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const h = (a, b, c) => tcHash112(xi + a, (yi + b) + (zi + c) * 4099, 113), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w); }
const scFbm112 = (x, y, z) => scVN112(x * .9, y * .9, z * .9) * .58 + scVN112(x * 2.1 + 7, y * 2.1, z * 2.1) * .3 + scVN112(x * 4.7, y * 4.7 + 3, z * 4.7) * .12;
/* the nearest of a scatter of points: the pieces the waves pluck out */
function scVor112(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let m1 = 9, m2 = 9, id = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = xi + a, Y = yi + b, Z = zi + c, j = Y * 7919 + Z * 131;
    const px = X + .1 + .8 * tcHash112(X, j, 31), py = Y + .1 + .8 * tcHash112(X, j, 47), pz = Z + .1 + .8 * tcHash112(X, j, 59), q = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2;
    if (q < m1) { m2 = m1; m1 = q; id = tcHash112(X, j, 71); } else if (q < m2) m2 = q; }
  return [Math.sqrt(m1), Math.sqrt(m2), id]; }

/* how far the rock stands out into the air at a point of the wall. free: 0 where a body can reach (it stays within a hand of
   the true wall, so nobody walks into it), 1 overhead (it swells and hangs). Never less than 3 cm, so no block face shows. */
const scRel0112 = t => t === 0 ? .2 : t === 1 ? .09 : .05;
function scRelief112(x, y, z, free) {
  const u = scBedU112(x, y, z), bi = Math.floor(u), f = u - bi, ty = scBedT112(bi);
  let bed = scRel0112(ty); if (f < .07) bed += (scRel0112(scBedT112(bi - 1)) - bed) * .5 * (1 - f / .07); else if (f > .93) bed += (scRel0112(scBedT112(bi + 1)) - bed) * .5 * (1 - (1 - f) / .07);
  const surf = Math.max(0, Math.min(1, (y - SEA - 1.6) / 1.2));
  let m = .03 + bed * (.45 + .55 * surf) + .06 * scFbm112(x * .8, y * .8, z * .8) * (.4 + .6 * surf);
  if (surf > 0) { const [d1, d2, id] = scVor112(x * 1.25, y * 1.5, z * 1.25); m += (id - .35) * (.13 + .1 * free) * Math.min(1, (d2 - d1) / .2) * surf; }
  if (ty === 2) m -= .18 * Math.max(0, Math.min(1, (scVN112(x * .8 + 11, y * 1.2, z * .8) - .55) / .25)) * surf;
  if (ty === 0) m -= .06 * Math.max(0, 1 - scVor2112(x * 1.6, z * 1.6) / .12);
  m += .26 * Math.max(0, scVN112(x * .3, y * .3, z * .3) - .3) * free;
  return Math.min(Math.max(.03, m), .14 + .5 * free); }

/* ---------- the rock mesh: position, facet normal, occlusion, the sky it sees (direction x amount), water light, bed ---------- */
function scRM112() { const V = [];
  const rm = { V, env: null, mat: 0, cand: null,
    tri(a, b, c, ao, hint) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-7) return; nx /= l; ny /= l; nz /= l;
      if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      let i = 0; for (const p of [a, b, c]) { const e = rm.env ? rm.env(p) : [0, 1, 0, 0]; V.push(p[0], p[1], p[2], nx, ny, nz, ao[i++], e[0], e[1], e[2], e[3], rm.mat); }
      if (rm.cand && Math.abs(ny) < .55) { const y = (a[1] + b[1] + c[1]) / 3 - SEA - .9; if (y > .12 && y < .95) rm.cand.push([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3, nx, ny, nz]); } },
    quad(a, b, c, d, ao, hint) { rm.tri(a, b, c, [ao[0], ao[1], ao[2]], hint); rm.tri(a, c, d, [ao[0], ao[2], ao[3]], hint); },
    /* a triangle of the field's surface: each corner its own normal, so the rock shades smoothly */
    triS(P3, N3, ao, fn, mt) { for (let i = 0; i < 3; i++) { const p = P3[i], n = N3[i], e = rm.env ? rm.env(p) : [0, 1, 0, 0]; V.push(p[0], p[1], p[2], n[0], n[1], n[2], ao[i], e[0], e[1], e[2], e[3], mt ? mt[i] : rm.mat); }
      if (rm.cand && Math.abs(fn[1]) < .55) { const y = (P3[0][1] + P3[1][1] + P3[2][1]) / 3 - SEA - .9; if (y > .12 && y < .95) rm.cand.push([(P3[0][0] + P3[1][0] + P3[2][0]) / 3, (P3[0][1] + P3[1][1] + P3[2][1]) / 3, (P3[0][2] + P3[1][2] + P3[2][2]) / 3, fn[0], fn[1], fn[2]]); } } };
  return rm;
}
const scW112 = (c, k, s, y) => [c.mx + c.dx * k + (c.dx ? 0 : s), y, c.mz + c.dz * k + (c.dx ? s : 0)];

/* ---------- one cave ---------- */
/* ---------- the headland round each cave, as one surface ----------
   The island's blocks round a cave (the cliff, the arch, the tunnel, the shaft) become a field: rock or not at every quarter
   metre, blurred so that no corner of a block survives (corners round off over about half a metre; a one-block roof keeps its
   metre), roughened by the relief of the bed each point is in, and drawn where the field crosses one half (surface nets: one
   point in each small cube the surface passes through, its normal from the slope of the field, so the rock shades smoothly).
   How much light reaches a point is judged by how much rock is round it within a metre and a half. The island's own faces
   are not drawn there (scCull112); only the grass on top is still the island's. */
const SC_H112 = .25;
function scBox112(c, m) { const k0 = c.gully ? -10 : -3, k1 = c.len + 3, S = 6 - m, /* only the mouth and the tunnel: the island draws its own cliffs round them, as along the rest of its coast */ P = [[k0 + m, -S], [k0 + m, S], [k1 - m, -S], [k1 - m, S]].map(([k, s]) => scW112(c, k, s, 0));
  return { x0: Math.max(1, Math.floor(Math.min(...P.map(p => p[0])))), x1: Math.min(SX - 2, Math.ceil(Math.max(...P.map(p => p[0])))), z0: Math.max(1, Math.floor(Math.min(...P.map(p => p[2])))), z1: Math.min(SZ - 2, Math.ceil(Math.max(...P.map(p => p[2])))) }; }
/* which columns the caves own: 2 for the cave's own cells (floor, tunnel, cut), 1 for the cliff round it (any column with a drop of
   two blocks or more beside it, and every column touching the cave) */
/* 31 Dec 2026: where the rock first closes overhead, in metres along the cave; from there outward the lip and the cliff over it are 055zzzzzk's, in the island's own cliff paint. Kept on the cave; null: no roof at all */
function scLip112(c) { if (c.lip16 !== undefined) return c.lip16; const solid = (X, Y, Z) => inB(X, Y, Z) && TC_GROUND112.has(world[IDX(X, Y, Z)]);
  for (let k = 0; k < c.len - 1; k++) { const X = Math.floor(c.mx + c.dx * k), Z = Math.floor(c.mz + c.dz * k); if (solid(X, c.g + 1, Z)) continue; let y = c.g + 1; while (y < c.g + 14 && !solid(X, y + 1, Z)) y++; if (y < c.g + 14) return c.lip16 = k - .5; } return c.lip16 = null; }
/* the lip's owner is 055zzzzzk where it can be: not at the river's cave, which has its own fall */
const scShut112 = c => c.river || scLip112(c) === null ? null : c.lip16;
function scMask112() { const M = new Uint8Array(SX * SZ); SC112.mask = M;
  for (const c of TC112.caves) { if (c.closed || !c.sea) continue; const b = scBox112(c, 2);
    for (let X = b.x0; X <= b.x1; X++) for (let Z = b.z0; Z <= b.z1; Z++) { const j = X + Z * SX, h = terrainHeights[j];
      if (TC112.cells.has(j)) { const L = scShut112(c), k = c.dx ? (X + .5 - c.mx) * c.dx : (Z + .5 - c.mz) * c.dz; M[j] = L !== null && k > L + 4.6 && !(c.sky && k > c.len - 4) ? 3 : 2; continue; } /* 3: under a whole hill. What is over the tunnel's roof there is the hill's own ground */
      let drop = 0, nearCave = false; for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) { const q = (X + a) + (Z + e) * SX; if (TC112.cells.has(q)) nearCave = true; if (!a || !e) drop = Math.max(drop, h - terrainHeights[q]); }
      void drop; void nearCave; void h; }
    try { markBox(b.x0 - 1, 0, b.z0 - 1, b.x1 + 1, SY - 1, b.z1 + 1); } catch (_) {} }
  /* each cave's rock field, kept so the island hides a face only where the cave's rock is there to stand in for it */
  SC112.flds = []; for (const c of TC112.caves) if (!c.closed && c.sea) try { SC112.flds.push(scField112(c).thin()); } catch (e) { tcErr112('seafield', e); } }
/* is the cave's rock solid here (false outside every cave's field) */
function scRockAt112(x, y, z) { for (const f of SC112.flds || []) { if (x < f.X0 || z < f.Z0 || y < f.Y0 || x > f.X0 + f.NX * f.H || y > f.Y0 + f.NY * f.H || z > f.Z0 + f.NZ * f.H) continue; if (f.solid(x, y, z)) return true; } return false; }
/* the island's own mesh: where a cave owns the column, only the grass on top is kept (a cave's floor is the sand sheet's) */
/* playtest: a house built on the cliff over a cave was placed but did not show: the cave hid every face in the columns it owns,
   the house's walls with them. Only the island's own rock is hidden now; anything above the ground the island was made with, or
   not of its rock, is drawn as anywhere else */
function scBuilt112(x, z, y) { const X = Math.floor(x), Z = Math.floor(z); if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return false; const S0 = TC112.snap, h0 = S0 && S0.th ? S0.th[X + Z * SX] : terrainHeights[X + Z * SX];
  if (y > h0 + 1.05) return true; for (const dy of [-.5, .5]) { const Y = Math.floor(y + dy); if (!inB(X, Y, Z)) continue; const b = world[IDX(X, Y, Z)]; if (b && b !== WATER && !TC_GROUND112.has(b) && B[b] && B[b].solid) return true; } return false; }
function scCull112(r, c) { const M = SC112.mask, V = r.V, I = r.I; if (!M || !I || !I.length) return;
  const own = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); return X >= 0 && Z >= 0 && X < SX && Z < SZ ? M[X + Z * SX] : 0; };
  let any = false; if (c && Number.isFinite(c.cx)) { const x0 = c.cx * CH, z0 = c.cz * CH; for (let zz = z0 - 1; zz <= z0 + CH && !any; zz++) for (let xx = x0 - 1; xx <= x0 + CH; xx++) if (xx >= 0 && zz >= 0 && xx < SX && zz < SZ && M[xx + zz * SX]) { any = true; break; } } else any = true; if (!any) return;
  const K = []; for (let q = 0; q < I.length; q += 6) { let lo = Infinity; for (let t = 0; t < 6; t++) lo = Math.min(lo, I[q + t]);
    let sx = 0, sy = 0, sz = 0, x0 = V[lo * 8], z0 = V[lo * 8 + 2], ex = true, ez = true; for (let t = 0; t < 4; t++) { const o = (lo + t) * 8; sx += V[o]; sy += V[o + 1]; sz += V[o + 2]; if (Math.abs(V[o] - x0) > 1e-4) ex = false; if (Math.abs(V[o + 2] - z0) > 1e-4) ez = false; }
    sx /= 4; sy /= 4; sz /= 4; let drop = false; if (own(sx, sz) === 3 && sy > SEA + 9) { for (let t = 0; t < 6; t++) K.push(I[q + t]); continue; }
    if (ex || ez) { /* a side: it is the face of whichever of the two columns has rock at its height */
      /* which block it is the side of: its lower two corners stand at that block's own height. The upper two are bent to the ground's corners, metres up or down, so the middle of the side can lie in another block or in the air of the cave:
         such sides stayed, and stood as a grey pane inside the mouth (31 Dec 2026) */
      { let yb = Infinity; for (let t = 0; t < 4; t++) for (let k = t + 1; k < 4; k++) { const y = V[(lo + t) * 8 + 1]; if (Math.abs(y - V[(lo + k) * 8 + 1]) < 1e-4 && Math.abs(y - Math.round(y)) < 1e-4 && y < yb) yb = y; } if (yb < Infinity) sy = Math.round(yb) + .5; }
      const ax = sx - (ex ? .5 : 0), az = sz - (ez ? .5 : 0), bx = sx + (ex ? .5 : 0), bz = sz + (ez ? .5 : 0), Y = Math.floor(sy), A = inB(Math.floor(ax), Y, Math.floor(az)) ? world[IDX(Math.floor(ax), Y, Math.floor(az))] : 0;
      const ox = A && A !== WATER ? ax : bx, oz = A && A !== WATER ? az : bz, OB = inB(Math.floor(ox), Y, Math.floor(oz)) ? world[IDX(Math.floor(ox), Y, Math.floor(oz))] : 0;
      const px2 = ox === ax ? bx : ax, pz2 = oz === az ? bz : az; drop = (own(ox, oz) > 0 || own(px2, pz2) > 0) && TC_GROUND112.has(OB) && !scBuilt112(ox, oz, sy);
      /* playtest: a thin lip of roof was smoothed away in the cave's rock while its face here was hidden, and the sky showed through:
         hide the face only where the cave's rock is solid a little behind it */
      if (drop) { const ix = (ox === ax ? ax - bx : bx - ax), iz = (oz === az ? az - bz : bz - az), il = Math.hypot(ix, iz) || 1; let solid = false; for (let d = .3; d < 1.7 && !solid; d += .4) solid = scRockAt112(sx + ix / il * d, sy, sz + iz / il * d); /* where the cave's rock lies further back than a hand (its walls are rounded, the blocks are not) the block stood out of it, a grey step in the cave: looked for as far as a block and a half (31 Dec 2026) */ if (!solid) drop = false; } }
    else { const X = Math.floor(sx), Z = Math.floor(sz); if (X >= 0 && Z >= 0 && X < SX && Z < SZ) { const j = X + Z * SX; if (M[j]) { const f = TC112.floorAt.get(j);
      if (f !== undefined && Math.abs(sy - f) < .6) drop = true; else if (sy < terrainHeights[j] + .5) drop = true;
      if (drop && scBuilt112(sx, sz, sy)) drop = false; } } }
    if (!drop) for (let t = 0; t < 6; t++) K.push(I[q + t]); }
  if (K.length !== I.length) r.I = K;
  /* stones and grass the island scattered on what is now a cave floor */
  if (c && c._dv && c._di && c._di.length) { const DV = c._dv, DI = c._di, keep = []; for (let k = 0; k < DI.length; k += 3) { const p = DI[k] * 10, X = Math.floor(DV[p]), Z = Math.floor(DV[p + 2]);
      if (X >= 0 && Z >= 0 && X < SX && Z < SZ && TC112.floorAt.has(X + Z * SX)) continue; keep.push(DI[k], DI[k + 1], DI[k + 2]); } if (keep.length !== DI.length) c._di = new DI.constructor(keep); } }
{ const old = meshChunk; meshChunk = function (c) { const r = old.apply(this, arguments); try { scCull112(r, c); } catch (e) { tcErr112('seacull', e); } return r; }; }
/* the island smooths its ground by averaging the heights round each corner; next to a cliff that makes a ramp of sand up the
   rock (in front of a cave mouth it closed the mouth). Round the caves each column keeps its own height */
{ const old = naturalCornerY; naturalCornerY = function (vx, vz, fb) { const M = SC112.mask; if (M && vx >= 1 && vz >= 1 && vx < SX && vz < SZ) { const i = vx + vz * SX; if (M[i] === 2 || M[i - 1] === 2 || M[i - SX] === 2 || M[i - SX - 1] === 2) return fb; } return old(vx, vz, fb); }; }
/* 28 Dec 2026 (work sheet 58): a cave's field, its surface and the light on it took a quarter to half a second in one picture, the first time the cave came near. The three are written as steps now
   (function*): run to the end they are what they always were, and scMake112 runs them a few thousandths of a second at a time while the cave is still out of sight. docs/PERFORMANCE.md */
function scRun112(steps) { let r; do r = steps.next(); while (!r.done); return r.value; }
function scField112(c) { return scRun112(scFieldG112(c)); }
function* scFieldG112(c) { const b = scBox112(c, 0), H = SC_H112, X0 = b.x0, Z0 = b.z0; let ytop = c.g + 4;
  for (let X = b.x0; X <= b.x1; X++) for (let Z = b.z0; Z <= b.z1; Z++) ytop = Math.max(ytop, terrainHeights[X + Z * SX] + 1);
  const Y0 = Math.max(1, SEA - 3), Y1 = Math.min(SY, ytop + 2), NX = Math.round((b.x1 + 1 - X0) / H), NY = Math.round((Y1 - Y0) / H), NZ = Math.round((b.z1 + 1 - Z0) / H), N = NX * NY * NZ, NXY = NX * NY;
  const occ = new Float32Array(N);
  for (let l = 0; l < NZ; l++) { yield; const Z = Math.floor(Z0 + (l + .5) * H); for (let j = 0; j < NY; j++) { const Y = Math.floor(Y0 + (j + .5) * H), o = NX * (j + NY * l); for (let i = 0; i < NX; i++) { const X = Math.floor(X0 + (i + .5) * H);
    occ[o + i] = inB(X, Y, Z) && TC_GROUND112.has(world[IDX(X, Y, Z)]) ? 1 : 0; } } }
  const line = (a, t, base, st, n, r, w) => { let s = 0; for (let q = -r; q <= r; q++) s += a[base + st * Math.min(n - 1, Math.max(0, q))];
    for (let q = 0; q < n; q++) { t[base + st * q] = s * w; s += a[base + st * Math.min(n - 1, q + r + 1)] - a[base + st * Math.max(0, q - r)]; } };
  const blur = function* (src, r, passes) { let a = Float32Array.from(src), t = new Float32Array(N); const w = 1 / (2 * r + 1);
    for (let p = 0; p < passes; p++) { for (let l = 0; l < NZ; l++) { yield; for (let j = 0; j < NY; j++) line(a, t, NX * (j + NY * l), 1, NX, r, w); } [a, t] = [t, a];
      for (let l = 0; l < NZ; l++) { yield; for (let i = 0; i < NX; i++) line(a, t, i + NXY * l, NX, NY, r, w); } [a, t] = [t, a];
      for (let j = 0; j < NY; j++) { yield; for (let i = 0; i < NX; i++) line(a, t, i + NX * j, NXY, NZ, r, w); } [a, t] = [t, a]; } return a; };
  const F = yield* blur(occ, 2, 2); let Wd = yield* blur(occ, 4, 2);
  /* the relief, only near the surface: none on the cave floor where it is walked, none where the grass begins on top */
  const gcl = (X, Z) => terrainHeights[Math.max(0, Math.min(SX - 1, X)) + Math.max(0, Math.min(SZ - 1, Z)) * SX] + 1;
  for (let l = 0; l < NZ; l++) { yield; const pz = Z0 + (l + .5) * H; for (let i = 0; i < NX; i++) { if (i && !(i & 15)) yield; const px = X0 + (i + .5) * H, top = gcl(Math.floor(px), Math.floor(pz));
    for (let j = 0; j < NY; j++) { const q = i + NX * (j + NY * l), v = F[q]; if (v < .2 || v > .8) continue; const py = Y0 + (j + .5) * H;
      const fade = Math.max(0, Math.min(1, (top - py - .35) / .9)); if (fade <= 0) continue; const kq = c.dx ? (px - c.mx) * c.dx : (pz - c.mz) * c.dz, sq = c.dx ? pz - c.mz : px - c.mx, inC = kq > (c.kF || 0) - 1.2 && Math.abs(sq) < 3.6 && py < c.g + 6;
      const free = inC ? Math.max(0, Math.min(1, (py - c.g - 2.2) / .9)) : Math.max(0, Math.min(1, (py - c.g - .8) / 1.2));
      { const bx = Math.floor(px), bz = Math.floor(pz); let sand = false; for (const dy of [-.3, 0, .3]) { const by = Math.floor(py + dy); if (inB(bx, by, bz) && world[IDX(bx, by, bz)] === SAND) sand = true; } if (sand) continue; }
      F[q] = v + .8 * (scRelief112(px, py, pz, free) - .06) * fade; } } }
  const at = (A, x, y, z) => { let fx = (x - X0) / H - .5, fy = (y - Y0) / H - .5, fz = (z - Z0) / H - .5; fx = Math.max(0, Math.min(NX - 1.001, fx)); fy = Math.max(0, Math.min(NY - 1.001, fy)); fz = Math.max(0, Math.min(NZ - 1.001, fz));
    const i = Math.floor(fx), j = Math.floor(fy), l = Math.floor(fz), u = fx - i, v = fy - j, w = fz - l, o = i + NX * (j + NY * l);
    const c00 = A[o] * (1 - u) + A[o + 1] * u, c10 = A[o + NX] * (1 - u) + A[o + NX + 1] * u, c01 = A[o + NXY] * (1 - u) + A[o + NXY + 1] * u, c11 = A[o + NXY + NX] * (1 - u) + A[o + NXY + NX + 1] * u;
    return (c00 * (1 - v) + c10 * v) * (1 - w) + (c01 * (1 - v) + c11 * v) * w; };
  return { F, Wd, NX, NY, NZ, X0, Y0, Z0, H, at: (x, y, z) => at(F, x, y, z), ao: (x, y, z) => at(Wd, x, y, z), solid: (x, y, z) => at(F, x, y, z) > .5, thin() { Wd = this.Wd = null; return this; } }; }
/* the surface where the field crosses one half, each triangle given to the cave or left to the island */
function* scNetsG112(fld, emit) { const { F, NX, NY, NZ, X0, Y0, Z0, H } = fld, NXY = NX * NY, iso = .5, CX = NX - 1, CY = NY - 1, CZ = NZ - 1, vid = new Int32Array(CX * CY * CZ).fill(-1), P = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let l = 0; l < CZ; l++) { yield; for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { let m = 0; for (let q = 0; q < 8; q++) { const a = F[(i + (q & 1)) + NX * ((j + (q >> 1 & 1)) + NY * (l + (q >> 2 & 1)))]; v[q] = a; if (a > iso) m |= 1 << q; }
    if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [e0, e1] of E) { const a = v[e0], bb = v[e1]; if ((a > iso) === (bb > iso)) continue; const t = (iso - a) / (bb - a);
      sx += (e0 & 1) + ((e1 & 1) - (e0 & 1)) * t; sy += (e0 >> 1 & 1) + ((e1 >> 1 & 1) - (e0 >> 1 & 1)) * t; sz += (e0 >> 2 & 1) + ((e1 >> 2 & 1) - (e0 >> 2 & 1)) * t; n++; }
    vid[i + CX * (j + CY * l)] = P.length / 3; P.push(i + sx / n, j + sy / n, l + sz / n); } }
  /* each point: where it is, which way it faces (down the slope of the field), how shut in it is */
  const NV = P.length / 3, pos = new Float32Array(NV * 3), nor = new Float32Array(NV * 3), ao = new Float32Array(NV), sw = new Float32Array(NV), g = (i, j, l) => F[Math.max(0, Math.min(NX - 1, i)) + NX * (Math.max(0, Math.min(NY - 1, j)) + NY * Math.max(0, Math.min(NZ - 1, l)))];
  for (let u = 0; u < NV; u++) { if (!(u & 127)) yield; const fx = P[u * 3], fy = P[u * 3 + 1], fz = P[u * 3 + 2], x = X0 + (fx + .5) * H, y = Y0 + (fy + .5) * H, z = Z0 + (fz + .5) * H; pos[u * 3] = x; pos[u * 3 + 1] = y; pos[u * 3 + 2] = z;
    const i = Math.round(fx), j = Math.round(fy), l = Math.round(fz); let gx = 0, gy = 0, gz = 0;
    for (let a = 0; a <= 1; a++) for (let b2 = 0; b2 <= 1; b2++) for (let c2 = 0; c2 <= 1; c2++) { const I = Math.floor(fx) + a, J = Math.floor(fy) + b2, L = Math.floor(fz) + c2, w = (a ? fx - Math.floor(fx) : 1 - fx + Math.floor(fx)) * (b2 ? fy - Math.floor(fy) : 1 - fy + Math.floor(fy)) * (c2 ? fz - Math.floor(fz) : 1 - fz + Math.floor(fz));
      gx += w * (g(I + 1, J, L) - g(I - 1, J, L)); gy += w * (g(I, J + 1, L) - g(I, J - 1, L)); gz += w * (g(I, J, L + 1) - g(I, J, L - 1)); }
    const gl2 = Math.hypot(gx, gy, gz) || 1; nor[u * 3] = -gx / gl2; nor[u * 3 + 1] = -gy / gl2; nor[u * 3 + 2] = -gz / gl2; void i; void j; void l;
    ao[u] = Math.max(.32, Math.min(1, 1.6 - 1.2 * fld.ao(x, y, z)));
    { const bx = Math.floor(x - nor[u * 3] * .3), by = Math.floor(y - nor[u * 3 + 1] * .3), bz = Math.floor(z - nor[u * 3 + 2] * .3); sw[u] = inB(bx, by, bz) && world[IDX(bx, by, bz)] === SAND ? 1 : 0; } }
  const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; emit(a, b, c, pos, nor, ao, sw); emit(a, c, d, pos, nor, ao, sw); };
  for (let l = 1; l < NZ - 1; l++) for (let j = 1; j < NY - 1; j++) { if (!(j & 7)) yield; for (let i = 1; i < NX - 1; i++) { const o = i + NX * (j + NY * l), s0 = F[o] > iso, ci = (a, b, c) => vid[a + CX * (b + CY * c)];
    if (i < NX - 1 && s0 !== (F[o + 1] > iso)) quad(ci(i, j - 1, l - 1), ci(i, j, l - 1), ci(i, j, l), ci(i, j - 1, l));
    if (j < NY - 1 && s0 !== (F[o + NX] > iso)) quad(ci(i - 1, j, l - 1), ci(i, j, l - 1), ci(i, j, l), ci(i - 1, j, l));
    if (l < NZ - 1 && s0 !== (F[o + NXY] > iso)) quad(ci(i - 1, j - 1, l), ci(i, j - 1, l), ci(i, j, l), ci(i - 1, j, l)); } }
  return NV; }
function* scCaveG112(c, rm, M, R) {
  const { x, z, d, g, len } = c, dx = c.dx, dz = c.dz, clamp01 = v => Math.max(0, Math.min(1, v));
  const W = (k, s, y) => scW112(c, k, s, y), kOf = p => dx ? (p[0] - c.mx) * dx : (p[2] - c.mz) * dz, sOf = p => dx ? p[2] - c.mz : p[0] - c.mx;
  const blk = (kk, ss, y) => { const [a, b] = tcCell112(x, z, d, kk, ss); return inB(a, y, b) ? world[IDX(a, y, b)] : STONE; };
  /* only the island's own ground counts as rock: a wall, a house or a tree on the cliff top is not the cliff */
  const air = (kk, ss, y) => !TC_GROUND112.has(blk(kk, ss, y));
  /* the carved space, cell by cell: how wide each way, and the ceiling over each column */
  const cell = [];
  for (let kk = 0; kk <= len; kk++) { const o = { T: {}, sky: {} };
    for (let ss = -3; ss <= 3; ss++) { if (!air(kk, ss, g + 1)) continue; let y = g + 1; while (y < g + 14 && air(kk, ss, y + 1)) y++; o.T[ss] = y + 1; if (y >= g + 14) o.sky[ss] = true; }
    let wl = 0, wr = 0; while (wl < 3 && o.T[-(wl + 1)] !== undefined) wl++; while (wr < 3 && o.T[wr + 1] !== undefined) wr++; o.wl = wl; o.wr = wr; cell.push(o); }
  /* the mouth is where the rock first closes overhead: the cells in front of it are open to the sky (the cliff has fallen back) */
  let kF = 0; while (kF < len - 2 && (cell[kF].T[0] === undefined || cell[kF].sky[0])) kF++; if (cell[kF].T[0] === undefined || cell[kF].sky[0]) return; c.kF = kF;
  const slice = k => { const a = cell[Math.max(0, Math.min(len, Math.floor(k)))], b = cell[Math.max(0, Math.min(len, Math.ceil(k)))], wl = Math.min(a.wl, b.wl), wr = Math.min(a.wr, b.wr);
    const T = ss => { ss = Math.max(-wl, Math.min(wr, ss)); const ta = a.sky[ss] ? g + 6.2 : a.T[ss], tb = b.sky[ss] ? g + 6.2 : b.T[ss]; return Math.min(ta === undefined ? g + 2 : ta, tb === undefined ? g + 2 : tb); };
    const s0 = -(wl + .5), s1 = wr + .5, sc = (s0 + s1) / 2, hw = (s1 - s0) / 2, hs = Math.max(g + 1.7, Math.min(T(-wl), T(wr)) - .4), yc = Math.max(hs + .3, T(Math.round(sc)) - .12);
    const yv = s => Math.min(hs + (yc - hs) * (1 - Math.pow(Math.min(1, Math.abs(s - sc) / hw), 1.5)), T(Math.round(s)) - .06);
    return { s0, s1, sc, hs, yc, yv, T }; };
  /* the liner narrows and lowers smoothly where the space does (a 5 m arch into a 3 m gallery): each half-metre slice takes the
     tightest of the slices within a metre, then they are averaged over half a metre; both keep it inside the open space */
  const ks5 = []; for (let k = kF; k <= len; k += .5) ks5.push(k); ks5.unshift(kF - .5); ks5.push(len + .5);
  const RAW = ks5.map(k => slice(Math.max(kF, Math.min(len, k))));
  const tight = RAW.map((_, i) => { const o = { s0: -1e9, s1: 1e9, hs: 1e9, yc: 1e9 }; for (let j = Math.max(0, i - 2); j <= Math.min(RAW.length - 1, i + 2); j++) { const q = RAW[j]; o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.min(o.yc, q.yc); } return o; });
  const SL = RAW.map((q, i) => { const o = { s0: 0, s1: 0, hs: 0, yc: 0 }; let n = 0; for (let j = Math.max(0, i - 1); j <= Math.min(RAW.length - 1, i + 1); j++) { for (const f in o) o[f] += tight[j][f]; n++; } for (const f in o) o[f] /= n;
    o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.max(o.hs + .3, Math.min(o.yc, q.yc)); return o; });
  /* any k between: the two half-metre slices round it, blended, and kept inside the space there */
  const slAt = k => { let i = 0; while (i + 2 < ks5.length && ks5[i + 1] <= k) i++; const A = SL[i], B = SL[i + 1], t = clamp01((k - ks5[i]) / ((ks5[i + 1] - ks5[i]) || 1)), q = slice(Math.max(kF, Math.min(len, k))), o = {};
    for (const f of ['s0', 's1', 'hs', 'yc']) o[f] = A[f] + (B[f] - A[f]) * t; o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.max(o.hs + .3, Math.min(o.yc, q.yc));
    o.sc = (o.s0 + o.s1) / 2; const hw = (o.s1 - o.s0) / 2; o.yv = sv => Math.min(o.hs + (o.yc - o.hs) * (1 - Math.pow(Math.min(1, Math.abs(sv - o.sc) / hw), 1.5)), q.T(Math.round(sv)) - .06); return o; };
  const front = slAt(kF - .5);
  /* the gully: the strip of sea up one side, from where it meets the ocean to its head under the arch */
  if (c.gully) { let k0 = 1; for (let kk = 1; kk >= -9; kk--) { const [a, b] = tcCell112(x, z, d, kk, c.gully); if (!inB(a, SEA, b) || world[IDX(a, SEA, b)] !== WATER) break; k0 = kk; if (TC112.ocean && TC112.ocean[a + b * SX]) break; } c.gul = { k0: k0 - .5, k1: 1.5, s: c.gully }; } else c.gul = null;
  const gullyAt = (k, side) => c.gully && Math.sign(c.gully) === side && k <= 1.6;
  const NW = 8, NV = 24, prof = (sl, k) => { const P = [], ybL = gullyAt(k, -1) ? SEA - .4 : g + .85, ybR = gullyAt(k, 1) ? SEA - .4 : g + .85;
    /* the walls lean in toward the roof above head height */
    const sh = y => y > g + 2.3 ? .32 * Math.pow(Math.min(1, (y - g - 2.3) / Math.max(.3, sl.hs - g - 2.3)), 1.5) : 0, shH = sh(sl.hs);
    for (let j = 0; j < NW; j++) { const y = ybL + (sl.hs - ybL) * j / NW; P.push([sl.s0 + sh(y), y]); }
    for (let i = 0; i <= NV; i++) { const s = sl.s0 + (sl.s1 - sl.s0) * i / NV, sd = sl.s0 + shH + (sl.s1 - sl.s0 - 2 * shH) * i / NV; P.push([sd, i === 0 || i === NV ? sl.hs : sl.yv(s)]); }
    for (let j = NW - 1; j >= 0; j--) { const y = ybR + (sl.hs - ybR) * j / NW; P.push([sl.s1 - sh(y), y]); } return P; };
  const sky = c.sky ? { k0: len - 1.5, k1: len - .5, s0: -.5, s1: 1.5, k: len - 1, s: .5 } : null;
  /* occlusion: only the close crease where wall meets floor; how much light reaches a point is the openings' business (env) */
  const aoAt = (k, s, y) => .62 + .38 * clamp01((y - g - .9) / 1.4);

  /* ----- what each point sees of the openings, and of the water ----- */
  const mouthO = W(kF - .4, front.sc, g + 1 + (front.yc - g - 1) * .5), mouthA = Math.max(2, (front.s1 - front.s0) * (front.yc - g - 1) * .85);
  const skyO = sky ? W(sky.k, sky.s, slAt(len - 1).hs + .4) : null;
  const gul = c.gul;
  /* playtest (river head cave): the cliff face over a mouth was lit as if it were inside the cave, by the mouth's light alone, and
     stood black against the sunlit rock round it. A point above the mouth's roof that can see the sky up and outward is outside */
  const rock = (X, Y, Z) => { X = Math.floor(X); Y = Math.floor(Y); Z = Math.floor(Z); return inB(X, Y, Z) && TC_GROUND112.has(world[IDX(X, Y, Z)]); };
  const exposed = p => { const lift = clamp01((p[1] - g - 3.4) / 1.2); if (lift <= 0) return 0; let free = 0;
    for (const [h, v] of [[.5, .87], [.71, .71], [.87, .5]]) { let ok = true; for (let t = .45; t < 12 && ok; t += .35) if (rock(p[0] - dx * h * t, p[1] + v * t, p[2] - dz * h * t)) ok = false; if (ok) free++; }
    return lift * free / 3; };
  rm.env = p => { const k = kOf(p), s = sOf(p), out = Math.max(clamp01(((kF - .2) - k) / 1.4), k > kF - 1.8 ? exposed(p) : 0);
    let bx = 0, by = 0, bz = 0, om = 0;
    const add = (o, n, A) => { const vx = o[0] - p[0], vy = o[1] - p[1], vz = o[2] - p[2], d2 = vx * vx + vy * vy + vz * vz, dd = Math.sqrt(d2) || 1, cs = Math.max(0, (vx * n[0] + vy * n[1] + vz * n[2]) / dd), w = A * (.15 + .85 * cs) / (d2 + A * .25);
      bx += vx / dd * w; by += vy / dd * w; bz += vz / dd * w; om += w; };
    add(mouthO, [-dx, 0, -dz], mouthA); if (skyO) add(skyO, [0, 1, 0], 2.2);
    const l = Math.hypot(bx, by, bz) || 1, open = Math.min(1, om / Math.PI * 1.3);
    let ex = bx / l * open * (1 - out), ey = by / l * open * (1 - out) + out, ez = bz / l * open * (1 - out);
    let wat = 0; const hh = p[1] - SEA - .9;
    if (hh > -.5 && hh < 5) { if (gul) { const dk = Math.max(0, k - gul.k1, gul.k0 - k), ds = Math.max(0, Math.abs(s - gul.s) - .5), dh = Math.hypot(dk, ds); wat += Math.exp(-dh * dh / 1.2); }
      if (TC112.ocean) for (const dd of [1, 2.5, 4]) { const X = Math.floor(p[0] - dx * dd), Z = Math.floor(p[2] - dz * dd); if (X >= 0 && Z >= 0 && X < SX && Z < SZ && TC112.ocean[X + Z * SX]) wat += .45 / (1 + dd * .3); }
      wat = Math.min(1, wat) * clamp01(1 - hh / 5); }
    return [ex, ey, ez, wat]; };
  rm.cand = [];

  /* ----- the rock: the headland as one surface (scField112); the island's own faces here are not drawn ----- */
  const fld = yield* scFieldG112(c), solidKS = (k, s, y) => { const w = W(k, s, y); return fld.solid(w[0], w[1], w[2]); };
  { const MK = SC112.mask, lip = scShut112(c), own = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); return X >= 0 && Z >= 0 && X < SX && Z < SZ ? MK[X + Z * SX] : 0; };
    /* the front edge of the tunnel's own rock opens like a bell and goes in behind the lip that 055zzzzzk makes: no slit between the two from any side */
    const bell = p => { if (lip === null) return p; const k = (c.dx ? (p[0] - c.mx) * c.dx : (p[2] - c.mz) * c.dz) - lip; if (k > 2.6) return p; const e = Math.min(1, (2.6 - k) / 1.8), w = .95 * e * e * (3 - 2 * e), i = c.dx ? 2 : 0, s = p[i] - (c.dx ? c.mz : c.mx); p[i] += Math.max(-1, Math.min(1, s / 1.2)) * w; p[1] += Math.max(0, Math.min(1, (p[1] - g - 1.8) / 1.5)) * w; return p; };
    /* the sand of the floor meets the beach where the beach ends (half a metre before the first column of the cave), at the height the beach has there: it lay up to four hands lower and the cut edge of the beach hung over it like a plank (31 Dec 2026) */
    const sill = (p, up) => { if (up < .5 || p[1] > g + 2) return p; const k = c.dx ? (p[0] - c.mx) * c.dx : (p[2] - c.mz) * c.dz; if (k > 1.9) return p; const e = Math.max(0, Math.min(1, (k + .5) / 2.4)), w = 1 - e * e * (3 - 2 * e), kq = Math.min(k, -.52);
      const y = terrainPoint111(c.dx ? c.mx + kq * c.dx : p[0], c.dx ? p[2] : c.mz + kq * c.dz); if (y !== null && Number.isFinite(y) && Math.abs(y - g - 1) < 1.6) p[1] += (y - (k < -.5 ? .06 : .015) - p[1]) * w; return p; };
    const emit = (a, b, cc, pos, nor, ao, sw) => { const at3 = i => sill(bell([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]), nor[i * 3 + 1]), A = at3(a), B = at3(b), C = at3(cc);
      const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
      nx /= l; ny /= l; nz /= l; const flip = nx * (nor[a * 3] + nor[b * 3] + nor[cc * 3]) + ny * (nor[a * 3 + 1] + nor[b * 3 + 1] + nor[cc * 3 + 1]) + nz * (nor[a * 3 + 2] + nor[b * 3 + 2] + nor[cc * 3 + 2]) < 0; if (flip) { nx = -nx; ny = -ny; nz = -nz; }
      const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3, cz = (A[2] + B[2] + C[2]) / 3;
      /* whose is it: the grass on top is the island's, the cave floor and the sand banks are the sand sheet's, the rest is rock */
      if (ny > .7) { const X = Math.floor(cx), Z = Math.floor(cz); if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return; const j = X + Z * SX;
        if (!(MK[j] > 1 && cy < g + 1.4)) { const top = terrainHeights[j] + 1; if (cy > top - .12 && cy < top + .7) return; } }
      const o1 = own(cx - nx * .35, cz - nz * .35), o2 = own(cx + nx * .6, cz + nz * .6); if (!o1 && !o2) return;
      if (lip !== null && !(cy < g + 1.5 && (ny > .6 || sw[a] + sw[b] + sw[cc] > 2))) { const k = c.dx ? (cx - c.mx) * c.dx : (cz - c.mz) * c.dz; if (k < lip + .8 || cy > g + 6.4 && !(c.sky && k > len - 4)) return; }
      if (ny > .4) scHgAdd112(A, B, C);
      const I3 = flip ? [a, cc, b] : [a, b, cc]; rm.triS(flip ? [A, C, B] : [A, B, C], I3.map(u => [nor[u * 3], nor[u * 3 + 1], nor[u * 3 + 2]]), I3.map(u => ao[u]), [nx, ny, nz], I3.map(u => -sw[u])); };
    yield* scNetsG112(fld, emit); }
  /* the skylight: the light shaft's box, and the ladder up it */
  if (sky) { let top = g + 2; for (let kk = len - 2; kk <= len; kk++) for (let ss = -1; ss <= 2; ss++) { const [a, b] = tcCell112(x, z, d, kk, ss); if (inB(a, 0, b)) top = Math.max(top, terrainHeights[a + b * SX] + 1); }
    const ck0 = (sky.k0 + sky.k1) / 2, cs0 = (sky.s0 + sky.s1) / 2, C = W(ck0, cs0, 0);
    c.shaft = { x: C[0], z: C[2], top, floor: g + 1, hk: Math.abs(sky.k1 - sky.k0) * .42, hs: Math.abs(sky.s1 - sky.s0) * .42 };
    /* the ladder: two weathered poles lashed with rungs, its foot on the sand. It leans as far as it can before a pole would meet
       the rock (the rock as drawn, the field), so it rests against the far side of the shaft without passing into it, and rises
       half a metre past the lip */
    const lip = (() => { let h = g + 1; for (const ss of [0, 1]) { const [a, b] = tcCell112(x, z, d, len, ss); if (inB(a, 0, b)) h = Math.max(h, terrainHeights[a + b * SX] + 1); } return h; })();
    const r0 = .06, sR = [.26, .74], yb = g + 1, clear = (kb, t) => { for (let y = yb + .15; y <= lip + .55; y += .1) { const k = kb + (y - yb) * t; for (const s of sR) if (solidKS(k + r0, s, y) || solidKS(k - r0, s, y) || solidKS(k, s - r0, y) || solidKS(k, s + r0, y)) return false; } return true; };
    let best = null;
    for (let kb = len - 3.6; kb <= len - .6; kb += .1) { yield; if (solidKS(kb, .5, yb + .3)) continue; let tOK = -1; for (let t = .06; t <= .8; t += .02) { if (clear(kb, t)) tOK = t; else if (tOK > 0) break; }
      if (tOK > .08 && tOK < .76 && (!best || Math.abs(tOK - .3) < Math.abs(best.t - .3))) best = { kb, t: tOK }; }
    c.ladder = null;
    if (best) { const { kb, t } = best, ax = dx ? [0, 0, 1] : [1, 0, 0], wood = [.43, .33, .23], dark = [.25, .2, .15], yTop = lip + .55, b0 = W(kb, .5, yb - .04), b1 = W(kb + (yTop - yb) * t, .5, yTop);
      c.ladder = { b0, b1, t };
      for (const o of [-.24, .24]) scPole112(M, [b0[0] + ax[0] * o, b0[1], b0[2] + ax[2] * o], [b1[0] + ax[0] * o, b1[1], b1[2] + ax[2] * o], .045, wood);
      const L = Math.hypot(b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]);
      for (let tt = .32; tt < L - .2; tt += .31) { const f = tt / L, p = [b0[0] + (b1[0] - b0[0]) * f, b0[1] + (b1[1] - b0[1]) * f, b0[2] + (b1[2] - b0[2]) * f];
        scPole112(M, [p[0] - ax[0] * .27, p[1], p[2] - ax[2] * .27], [p[0] + ax[0] * .27, p[1], p[2] + ax[2] * .27], .028, tcJit112(wood, .92 + R() * .16));
        for (const o of [-.24, .24]) M.blob(p[0] + ax[0] * o, p[1], p[2] + ax[2] * o, .055, .04, .055, dark, 0, 5); } } }
  const cand = rm.cand; rm.cand = null;
  /* fallen slabs: bedded in the sand (the lowest part of each sits below the ground under it, so none floats), never into a
     wall, the cliff, the ladder's foot or one another, and off the walking line. A slab is of the bed it fell from: the roof
     fails bed by bed, so it is flat and angular, its corners worn */
  /* the foot of the cliff along a line out from the mouth: the first rock met coming in from the sea, at knee height */
  const footK = ss => { for (let k = -10; k <= kF + 1; k += .25) if (solidKS(k, ss, g + 1.3)) return k - .1; return 1e9; };
  const placed = c.ladder ? [{ x: c.ladder.b0[0], z: c.ladder.b0[2], r: .9 }] : [];
  const bedOver = (p) => scBedT112(Math.floor(scBedU112(p[0], g + 2.5 + R() * 3, p[2])));
  const nb = 5 + Math.floor(R() * 3); for (let i = 0, tries = 0; i < nb && tries < 60; tries++) { yield; const inside = i < nb * .55; if (!inside && !c.river) break; /* out on the beach lie the island's own stones (055zzzzzk rubble, the shingle): these had no shade from the cliff and stood there pale as cheese */
    const r = inside ? .25 + R() * .35 : .22 + R() * .38, /* small: a big slab in front of the mouth read as a dome from the sea */ sx = r * (1.1 + R() * .5), sz = r * (.8 + R() * .4), sy = r * (.35 + R() * .25), rh = Math.max(sx, sz) * 1.15;
    let k, s, yaw;
    if (inside) { k = kF + .8 + R() * (len - kF - 1.8); const sl = slAt(Math.max(kF, Math.min(len, k))), side = R() < .5 ? -1 : 1; if (sl.s1 - sl.s0 < 2 * rh + 1.6) continue;
      s = side < 0 ? sl.s0 + rh + .08 : sl.s1 - rh - .08; yaw = (R() - .5) * .5; if (c.gully && Math.sign(s) === Math.sign(c.gully) && k < 1.6) continue; }
    else { k = kF - 1.4 - R() * 5; s = (R() - .5) * 11; if (Math.abs(s) < 1.2 + rh) continue; if (footK(s - rh) < k + rh + .1 || footK(s + rh) < k + rh + .1 || footK(s) < k + rh + .1) continue; yaw = R() * 6.28; }
    const p0 = W(k, s, 0); if (placed.some(q => Math.hypot(q.x - p0[0], q.z - p0[2]) < q.r + rh + .05)) continue;
    /* the ground under it, as drawn: its centre goes in so the block's foot is below the lowest of it */
    let lo = 1e9, hi = -1e9; for (const [ox, oz] of [[0, 0], [rh, 0], [-rh, 0], [0, rh], [0, -rh]]) { const gq = inside ? g + 1 : scGround112(p0[0] + ox, p0[2] + oz, g + 1); lo = Math.min(lo, gq); hi = Math.max(hi, gq); }
    if (lo <= SEA + .55 || hi - lo > sy * 1.2) continue;
    rm.mat = bedOver(p0) + 1; scBlock112(rm, p0[0], lo + sy * .3, p0[2], sx, sy, sz, yaw, inside ? .85 : 1, .3, 5, 5); rm.mat = 0; placed.push({ x: p0[0], z: p0[2], r: rh }); i++; }
  /* cobbles where the sea reaches: rounded and grey, ground smooth by the surf that throws them (they do the scouring) */
  const nc = 30 + Math.floor(R() * 24); for (let i = 0, tries = 0; i < nc && tries < 260; tries++) { if (!(tries & 3)) yield;
    const k = kF - 4.5 + R() * 6.2, s = (R() - .5) * 9, r = .05 + R() * R() * .2, sx = r * (1 + R() * .4), sz = r * (.8 + R() * .3), sy = r * (.55 + R() * .3), rh = Math.max(sx, sz) * 1.1, inside = k > kF - .45, p0 = W(k, s, 0); if (!inside && !c.river) continue;
    if (inside) { const sl = slAt(Math.max(kF, Math.min(len, k))); if (s - rh < sl.s0 + .06 || s + rh > sl.s1 - .06) continue; } else if (footK(s - rh) < k + rh + .05 || footK(s + rh) < k + rh + .05) continue;
    const nearGully = gul && Math.abs(s - gul.s) < 1.7 && k < gul.k1 + .8;
    let lo = 1e9, hi = -1e9; for (const [ox, oz] of [[0, 0], [rh, 0], [-rh, 0], [0, rh], [0, -rh]]) { const gq = inside ? g + 1 : scGround112(p0[0] + ox, p0[2] + oz, g + 1); lo = Math.min(lo, gq); hi = Math.max(hi, gq); }
    if (lo < SEA + .78 || (lo > SEA + 2.1 && !nearGully) || hi - lo > sy * 1.1) continue;
    if (placed.some(q => Math.hypot(q.x - p0[0], q.z - p0[2]) < q.r + rh)) continue;
    rm.mat = 1; scBlock112(rm, p0[0], lo + sy * .4, p0[2], sx, sy, sz, R() * 6.28, .8, .86, 5); rm.mat = 0; placed.push({ x: p0[0], z: p0[2], r: rh }); i++; }
  /* limpets at the waterline, on the wet rock as drawn: each a low cone, its rim pressed to the rock */
  if (!c.river) for (let i = 0, n = Math.min(cand.length, 26); i < n; i++) { const q = cand[Math.floor(R() * cand.length)], rr = .018 + R() * .014, hgt = rr * (.55 + R() * .2);
    scLimpet112(M, q, rr, hgt, R); }
  /* the log at the tide line was a square pale beam that nothing could move: what the sea leaves on a beach is 055zzzzzzzzk7's now (31 Dec 2026) */
  if (c.river) yield* rhLip113(c,rm);
  rm.env = null;
}
/* the ground as it is drawn and walked; at generation, before it can be asked, the top of the blocks */
function scGround112(x, z, fb) { try { const v = surfY(x, z); if (Number.isFinite(v)) return v; } catch (_) {} const X = Math.floor(x), Z = Math.floor(z); return X >= 0 && Z >= 0 && X < SX && Z < SZ ? terrainHeights[X + Z * SX] + 1 : fb; }
/* hanging grass: a few blades from a point on an edge, falling out and down; they sway (aE < 0) */
function scGrass112(M, x, y, z, ox, oz, R, n) { const l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l;
  for (let i = 0; i < n; i++) { const L = .25 + R() * .55, sx = (R() - .5) * .14, sz = (R() - .5) * .14, col = R() < .3 ? [.55, .5, .25] : tcJit112([.27, .37, .14], .8 + R() * .35), w = .035;
    const a = [x + sx, y + .02, z + sz], b = [x + sx + ox * L * .35, y - L * .2, z + sz + oz * L * .35], cc = [x + sx + ox * L * .45 + (R() - .5) * .1, y - L, z + sz + oz * L * .45 + (R() - .5) * .1];
    M.tri([a[0] - oz * w, a[1], a[2] + ox * w], [a[0] + oz * w, a[1], a[2] - ox * w], b, col, -1); M.tri([a[0] + oz * w, a[1], a[2] - ox * w], b, cc, tcJit112(col, .85), -1); } }
/* a round pole between two points (rails, rungs, driftwood) */
function scPole112(M, a, b, r, col) { const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], L = Math.hypot(ex, ey, ez) || 1, e = [ex / L, ey / L, ez / L];
  const u0 = Math.abs(e[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [e[1] * u0[2] - e[2] * u0[1], e[2] * u0[0] - e[0] * u0[2], e[0] * u0[1] - e[1] * u0[0]]; const ul = Math.hypot(...u); u = u.map(q => q / ul); const v = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]];
  const n = 6; for (let i = 0; i < n; i++) { const t0 = i / n * 6.2832, t1 = (i + 1) / n * 6.2832, o0 = [u[0] * Math.cos(t0) + v[0] * Math.sin(t0), u[1] * Math.cos(t0) + v[1] * Math.sin(t0), u[2] * Math.cos(t0) + v[2] * Math.sin(t0)], o1 = [u[0] * Math.cos(t1) + v[0] * Math.sin(t1), u[1] * Math.cos(t1) + v[1] * Math.sin(t1), u[2] * Math.cos(t1) + v[2] * Math.sin(t1)];
    const nn = [(o0[0] + o1[0]) / 2, (o0[1] + o1[1]) / 2, (o0[2] + o1[2]) / 2], k = .85 + .25 * Math.max(0, nn[1]);
    M.quad([a[0] + o0[0] * r, a[1] + o0[1] * r, a[2] + o0[2] * r], [a[0] + o1[0] * r, a[1] + o1[1] * r, a[2] + o1[2] * r], [b[0] + o1[0] * r, b[1] + o1[1] * r, b[2] + o1[2] * r], [b[0] + o0[0] * r, b[1] + o0[1] * r, b[2] + o0[2] * r], tcJit112(col, k), 0, nn); } }
/* a loose stone: a box whose corners are rounded by `round` (a fallen slab ~.2, a sea-worn cobble ~.8), lumpy, darker toward the
   ground it rests on */
function scBlock112(rm, cx, cy, cz, sx, sy, sz, yaw, aoBase, round, N, cuts) { const ca = Math.cos(yaw), sa = Math.sin(yaw), lump = .24 * (1 - round * .7);
  /* a block broken from a bed is not a box: a few planes cut off at random (the fractures), mostly across its top and sides */
  const CP = []; for (let i = 0; i < (cuts || 0); i++) { const h1 = scHws112(cx * 13.1 + i * 7.7, cy * 3.3 + i, cz * 11.9 - i * 5.3), h2 = scHws112(cz * 9.7 + i * 3.1, cx * 2.9 + i, cy * 7.3 + i * 1.7), h3 = scHws112(cy * 5.5 + i * 4.1, cz * 4.1 - i * 2.3, cx * 6.7 + i);
    const th = h1 * 6.2832, ph = (h2 - .35) * 1.9; CP.push([Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph), .5 + h3 * .35]); }
  const P = (p) => { const l = Math.hypot(...p) || 1, q = [p[0] * (1 - round) + p[0] / l * round, p[1] * (1 - round * .8) + p[1] / l * round * .8, p[2] * (1 - round) + p[2] / l * round];
    for (const cp of CP) { const e = q[0] * cp[0] + q[1] * cp[1] + q[2] * cp[2] - cp[3]; if (e > 0) { q[0] -= cp[0] * e; q[1] -= cp[1] * e; q[2] -= cp[2] * e; } } let X = q[0] * sx, Y = q[1] * sy, Z = q[2] * sz;
    const wx = cx + X * ca - Z * sa, wz = cz + X * sa + Z * ca, m = 1 + lump * (scFbm112(wx * 1.3 / Math.max(.3, sx), cy + Y * 1.3, wz * 1.3 / Math.max(.3, sz)) - .5); return { p: [cx + (X * ca - Z * sa) * m, cy + Y * m, cz + (X * sa + Z * ca) * m], ao: aoBase * (.45 + .55 * Math.min(1, Math.max(0, (p[1] + .7) / 1.3))) }; };
  const faces = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  for (const [ia, ib, ic, sg] of faces) { const G = []; for (let j = 0; j <= N; j++) { const r = []; for (let i = 0; i <= N; i++) { const p = [0, 0, 0]; p[ia] = -1 + 2 * i / N; p[ib] = -1 + 2 * j / N; p[ic] = sg; r.push(P(p)); } G.push(r); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i], m = [(a.p[0] + c.p[0]) / 2 - cx, (a.p[1] + c.p[1]) / 2 - cy, (a.p[2] + c.p[2]) / 2 - cz];
      if (round > .7) { /* what the surf has rounded has no facets: each corner faces out from the heart of the stone (31 Dec 2026) */ const no = v => { const X = (v.p[0] - cx) / (sx * sx), Y = (v.p[1] - cy) / (sy * sy), Z = (v.p[2] - cz) / (sz * sz), l = Math.hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; }, na = no(a), nb = no(b), nc = no(c), nd = no(d), l = Math.hypot(...m) || 1, f = m.map(v => v / l);
        const face = (A, B, C, x, y, z) => { const u = [0, 1, 2].map(e => B.p[e] - A.p[e]), v = [0, 1, 2].map(e => C.p[e] - A.p[e]), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (w[0] * f[0] + w[1] * f[1] + w[2] * f[2] >= 0) rm.triS([A.p, B.p, C.p], [x, y, z], [A.ao, B.ao, C.ao], f); else rm.triS([A.p, C.p, B.p], [x, z, y], [A.ao, C.ao, B.ao], f); };
        face(a, b, c, na, nb, nc); face(a, c, d, na, nc, nd); continue; }
      rm.quad(a.p, b.p, c.p, d.p, [a.ao, b.ao, c.ao, d.ao], m); } }
}
/* a limpet: a ribbed low cone, grey-brown, its rim set a few millimetres into the rock so no gap shows */
function scLimpet112(M, q, r, h, R) { const n = [q[3], q[4], q[5]], u0 = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
  let u = [n[1] * u0[2] - n[2] * u0[1], n[2] * u0[0] - n[0] * u0[2], n[0] * u0[1] - n[1] * u0[0]]; const ul = Math.hypot(...u) || 1; u = u.map(v => v / ul); const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const base = [q[0] - n[0] * .004, q[1] - n[1] * .004, q[2] - n[2] * .004], tip = [q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h], col = tcJit112([.5, .46, .4], .8 + R() * .35), K = 9;
  for (let i = 0; i < K; i++) { const a0 = i / K * 6.2832, a1 = (i + 1) / K * 6.2832, P0 = [base[0] + (u[0] * Math.cos(a0) + v[0] * Math.sin(a0)) * r, base[1] + (u[1] * Math.cos(a0) + v[1] * Math.sin(a0)) * r, base[2] + (u[2] * Math.cos(a0) + v[2] * Math.sin(a0)) * r];
    const P1 = [base[0] + (u[0] * Math.cos(a1) + v[0] * Math.sin(a1)) * r, base[1] + (u[1] * Math.cos(a1) + v[1] * Math.sin(a1)) * r, base[2] + (u[2] * Math.cos(a1) + v[2] * Math.sin(a1)) * r];
    M.tri(P0, P1, tip, [col, tcJit112(col, .75), tcJit112(col, 1.15)], 0); } }

/* ---------- build every sea cave once per island: a part per cave, drawn only when near ---------- */
function scBuild112() { const k = SEED + ':' + TC112.caves.length + ':' + TC112.caves.map(c => c.closed ? 0 : 1).join(''); if (SC112.key === k) return; SC112.key = k;
  for (const pt of SC112.parts) for (const b of [pt.rock, pt.prop, pt.sbuf]) if (b) gl.deleteBuffer(b); SC112.parts = []; SC112.job = SC112.part = SC112.wait = null; SC112.hg.clear();
  TC112.caves.forEach((c, i) => { if (!c.closed && c.sea) SC112.parts.push({ c, i, vis: null, built: false }); }); }
/* a cave's meshes, made before it comes near (a quarter of a second or so for the field and its surface, in small steps: scMake112) */
/* The watch's two sleeping places. Built once with the cave scenery.
   Narrow, uneven ends, a thread of ochre and a hollow rim catch side light.
   See docs/SEA-CAVES.md. */
function scWatch112(c,M) {
  const side=c.gul?.s>0?-1:1, floor=c.g+1;
  const rush=[.54,.39,.21],worn=[.43,.30,.16],ochre=[.49,.16,.075],rim=[.72,.43,.25],dark=[.13,.065,.038];
  for(let i=0;i<2;i++){
    const k=c.len-2-i*2;
    const [x,z]=tcCell112(c.x,c.z,c.d,k,side);
    if(!standOK(x,floor,z)||waterAt(x+.5,floor+.1,z+.5))continue;
    const point=(u,v,h)=>{
      const X=x+.5+c.dx*u+Math.abs(c.dz)*v,Z=z+.5+c.dz*u+Math.abs(c.dx)*v;
      const y=scFloor112(X,Z,floor);
      return [X,(y!==null&&Math.abs(y-floor)<.25?y:floor)+h,Z];
    };
    for(let j=0;j<22;j++){
      const u=-.825+j*.075, v=side*.04*u+.014*Math.sin(j*7+i);
      const band=j===2||j===19||j===4+i;
      const a=v-.38+.018*Math.sin(j*3),b=v+.38+.021*Math.cos(j*2);
      M.quad(point(u,a,.023),point(u,b,.023),point(u+.075,b,.024),point(u+.075,a,.024),band?ochre:j%3?rush:worn);
    }
    // A dark well below the lip reads as an opening even in deep shade.
    const p=point(.64,-side*.25,.028);
    const edge=(j,r,h)=>[p[0]+r*Math.cos(j*Math.PI/5),p[1]+h,p[2]+r*Math.sin(j*Math.PI/5)];
    for(let j=0;j<10;j++){
      M.quad(edge(j,.075,0),edge(j,.15,.11),edge(j+1,.15,.11),edge(j+1,.075,0),ochre);
      M.quad(edge(j,.15,.11),edge(j,.126,.115),edge(j+1,.126,.115),edge(j+1,.15,.11),rim);
      M.tri(edge(j,.126,.115),p,edge(j+1,.126,.115),dark);
    }
  }
}
function* scPartG112(pt) { const c = pt.c; pt.built = true; let sd = ((SEED | 0) ^ 0x5ea112 ^ (pt.i * 7919)) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const t0 = performance.now(), rm = scRM112(), M = tcMB112(); try { yield* scCaveG112(c, rm, M, R); } catch (e) { tcErr112('seacave', e); return; } if (!rm.V.length) return;
  const up = arr => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return b; };
  pt.baseN=M.V.length/10;
  if(c===TC112.caves.find(q=>q.sea&&!q.closed&&q.len>=6))scWatch112(c,M);
  const ra = new Float32Array(rm.V), pa = new Float32Array(M.V), n = ra.length / 12;
  /* the points the sun is traced from: one per distinct position (to 5 cm), with the mean of the normals there */
  const vi = new Uint32Array(n), map = new Map(), U = [];
  for (let i = 0; i < n; i++) { if (!(i & 1023)) yield; const o = i * 12, kk = (Math.round(ra[o] * 20) * 8192 + Math.round(ra[o + 2] * 20)) * 2048 + Math.round(ra[o + 1] * 20); let u = map.get(kk);
    if (u === undefined) { u = U.length / 6; map.set(kk, u); U.push(ra[o], ra[o + 1], ra[o + 2], 0, 0, 0); } U[u * 6 + 3] += ra[o + 3]; U[u * 6 + 4] += ra[o + 4]; U[u * 6 + 5] += ra[o + 5]; vi[i] = u; }
  const Uf = new Float32Array(U); for (let u = 0; u < Uf.length; u += 6) { const l = Math.hypot(Uf[u + 3], Uf[u + 4], Uf[u + 5]) || 1; Uf[u + 3] /= l; Uf[u + 4] /= l; Uf[u + 5] /= l; }
  let ymax = 0; for (let a = -18; a <= 18; a++) for (let b = -18; b <= 18; b++) { const X = Math.floor(c.mx) + a, Z = Math.floor(c.mz) + b; if (X >= 0 && Z >= 0 && X < SX && Z < SZ) ymax = Math.max(ymax, terrainHeights[X + Z * SX] + 1); }
  /* the sun on it, before it is seen: scSunTick112 would trace all of it in the picture it comes near */
  const s0 = sunDir(), sl = Math.hypot(s0[0], s0[1], s0[2]) || 1, s = [s0[0] / sl, s0[1] / sl, s0[2] / sl], nU = Uf.length / 6, v = new Float32Array(nU); Object.assign(pt, { U: Uf, nU, ymax: ymax + 6 });
  for (let u = 0; u < nU; u += 200) { yield; scSunRun112(pt, s, v, u, Math.min(nU, u + 200)); }
  if (!SC112.parts.includes(pt)) return;   /* another island by now */
  Object.assign(pt, { rock: up(ra), rockN: n, prop: pa.length ? up(pa) : null, propN: pa.length / 10, vi, vis: v, sDone: s, sbuf: gl.createBuffer(), ms: Math.round(performance.now() - t0) }); scSunUp112(pt); }
/* the next cave is begun well before it can be seen and made a little in every picture. One that is in sight already (a game loaded beside it, a cut to it) is finished at once, one cave a picture, as it always was */
const SC_AHEAD112 = 75, SC_SIGHT112 = 14;   /* m beyond the end of sight; the island's own ground is drawn to 14 m beyond it */
function scMake112(ff) { let J = SC112.part; const far = pt => Math.hypot(pt.c.mx - camEx, pt.c.mz - camEz);
  if (J && far(J.pt) > ff + SC_SIGHT112) for (const pt of SC112.parts) if (!pt.built && far(pt) <= ff + SC_SIGHT112) { SC112.wait = J; J = SC112.part = null; break; }   /* one that can be seen goes before one that cannot */
  if (!J) { let best = null, bd = ff + SC_AHEAD112; for (const pt of SC112.parts) if (!pt.built) { const d = far(pt); if (d < bd) { bd = d; best = pt; } } if (best && (!SC112.wait || bd <= ff + SC_SIGHT112)) J = { pt: best, run: scPartG112(best) }; else { J = SC112.wait; SC112.wait = null; } if (!J) return; SC112.part = J; }
  const d = far(J.pt), end = performance.now() + (d < ff + 30 ? 8 : S.phone1202 === true ? 2 : 3); do if (J.run.next().done) { SC112.part = null; return; } while (d <= ff + SC_SIGHT112 || performance.now() < end); }
/* is there rock (or a tree) between this point and the sun? Ground stops the light; leaves let some through */
function scSunRun112(pt, s, out, from, to) { const U = pt.U, ym = pt.ymax;
  for (let u = from; u < to; u++) { const o = u * 6, nx = U[o + 3], ny = U[o + 4], nz = U[o + 5]; if (nx * s[0] + ny * s[1] + nz * s[2] < -.3) { out[u] = 0; continue; }
    const x = U[o] + nx * .12, y = U[o + 1] + ny * .12, z = U[o + 2] + nz * .12; let v = 1;
    /* the smoothed face lies a little inside the blocks it smooths: a ray that starts in rock counts only once it has been in the open */
    let open = false; for (let t = .35; t < 34; t += .3) { const Y = Math.floor(y + s[1] * t); if (Y > ym) break; const X = Math.floor(x + s[0] * t), Z = Math.floor(z + s[2] * t); if (X < 0 || Z < 0 || X >= SX || Z >= SZ || Y < 0) break;
      const b = world[IDX(X, Y, Z)]; if (TC_GROUND112.has(b) || b === LOG) { if (!open && t < 1.1) continue; v = 0; break; } open = true; if (b === LEAVES) { v *= .6; if (v < .2) { v = 0; break; } } }
    out[u] = v; } }
function scSunUp112(pt) { const a = new Float32Array(pt.rockN), vi = pt.vi, vis = pt.vis; for (let i = 0; i < a.length; i++) a[i] = vis[vi[i]]; gl.bindBuffer(gl.ARRAY_BUFFER, pt.sbuf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); }
/* traced again as the sun moves (over a degree), a few thousand points a frame; a cave come into view is traced at once */
function scSunTick112(s) {
  for (const pt of SC112.parts) if (pt.near && !pt.vis) { const v = new Float32Array(pt.nU); scSunRun112(pt, s, v, 0, pt.nU); pt.vis = v; pt.sDone = s.slice(); scSunUp112(pt); }
  let job = SC112.job;
  if (!job) { let best = null; for (const pt of SC112.parts) { if (!pt.near || !pt.sDone) continue; const dd = 1 - (pt.sDone[0] * s[0] + pt.sDone[1] * s[1] + pt.sDone[2] * s[2]); if (dd > 2e-4 && (!best || dd > best.dd)) best = { pt, dd }; }
    if (best) job = SC112.job = { pt: best.pt, s: s.slice(), u: 0, out: new Float32Array(best.pt.nU) }; }
  if (!job) return; const pt = job.pt, n = Math.min(pt.nU, job.u + 3500); scSunRun112(pt, job.s, job.out, job.u, n); job.u = n;
  if (n >= pt.nU) { pt.vis = job.out; pt.sDone = job.s; scSunUp112(pt); SC112.job = null; } }

/* the cliff blocks the face covers are drawn as blocks, not smoothed into a ramp in front of it; they are stood on as blocks too */
function scRockCols112() { TC112.floorAt.clear(); SC112.key = '';
  for (const c of TC112.caves) if (!c.closed && c.sea) {
    /* the mouth: the first cell in from the sea with rock overhead (the lens and the creatures need it before the cave is drawn) */
    const air = (kk, ss, y) => { const [a, b] = tcCell112(c.x, c.z, c.d, kk, ss); return inB(a, y, b) && !TC_GROUND112.has(world[IDX(a, y, b)]); };
    const roofed = kk => { if (!air(kk, 0, c.g + 1)) return false; let y = c.g + 1; while (y < c.g + 14 && air(kk, 0, y + 1)) y++; return y < c.g + 14; };
    let kF = 0; while (kF < c.len - 2 && !roofed(kF)) kF++; if (roofed(kF)) c.kF = kF;
    for (let kk = 0; kk <= c.len; kk++) for (let ss = -3; ss <= 3; ss++) { const [a, b] = tcCell112(c.x, c.z, c.d, kk, ss); if (inB(a, c.g + 1, b) && world[IDX(a, c.g + 1, b)] === AIR && world[IDX(a, c.g, b)] !== AIR && world[IDX(a, c.g, b)] !== WATER) TC112.floorAt.set(a + b * SX, c.g + 1); } }
  scMask112(); }
{ const old = generate; generate = function () { SC112.mask = null; const r = old.apply(this, arguments); try { scRockCols112(); } catch (e) { tcErr112('seacols', e); } return r; }; }
/* playtest (river head cave): the check at the start of the game clears a mouth's headroom again, after the rock was measured; the
   island then hid its faces by the old rock while the cave drew the new, and the sky showed between them. Measure it again */
{ const old = tcCheck112; tcCheck112 = function () { const r = old.apply(this, arguments); try { if (TC112.caves.some(c => c.reopened && c.sea && !c.closed)) scRockCols112(); } catch (e) { tcErr112('seacheck', e); } return r; }; }

/* ---------- the rock shader ---------- */
function scProg112() { if (SC112.prog) return SC112.prog;
  const der = !!gl.getExtension('OES_standard_derivatives');
  SC112.prog = mkProg(`attribute vec3 aPos,aNor,aB;attribute float aAO,aW,aM,aS;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vP,vN,vB;varying float vAO,vD,vW,vM,vS;
void main(){vP=aPos;vN=aNor;vB=aB;vAO=aAO;vW=aW;vM=aM;vS=aS;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
(der ? '#extension GL_OES_standard_derivatives : enable\n' : '') + `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uSkyCol,uCam;uniform float uSkyLevel,uAmb,uSea,uT,uExp,uDry;uniform vec4 uRkSun;varying vec3 vP,vN,vB;varying float vAO,vD,vW,vM,vS;${FOGF}
float FW;
/* the island ground's own grass (38, g9grass): the same noise and the same greens, so the headland's grass meets it unseen */
float scgh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float scgn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(scgh(i),scgh(i+vec2(1.,0.)),f.x),mix(scgh(i+vec2(0.,1.)),scgh(i+vec2(1.,1.)),f.x),f.y);}
float scgf(vec2 p){return scgn(p)*.55+scgn(p*2.13+3.1)*.3+scgn(p*4.7+7.3)*.15;}
float hws(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hws(i),hws(i+vec3(1,0,0)),f.x),mix(hws(i+vec3(0,1,0)),hws(i+vec3(1,1,0)),f.x),f.y),mix(mix(hws(i+vec3(0,0,1)),hws(i+vec3(1,0,1)),f.x),mix(hws(i+vec3(0,1,1)),hws(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float q){return 1.-smoothstep(.18,.5,FW*q);}
float cell(vec3 p,out vec3 d1,out float f2){vec3 i=floor(p),f=fract(p);float m1=8.,m2=8.;d1=vec3(0.);
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 o=vec3(float(x),float(y),float(z)),c=i+o;vec3 r=o+vec3(hws(c),hws(c+17.3),hws(c+41.9))*.8+.1-f;float q=dot(r,r);if(q<m1){m2=m1;m1=q;d1=r;}else if(q<m2)m2=q;}
 f2=sqrt(m2);return sqrt(m1);}
vec2 vor2(vec2 p){vec2 i=floor(p),f=fract(p);float m1=8.,m2=8.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=i+o;vec2 r=o+vec2(hws(vec3(c,7.)),hws(vec3(c,13.)))*.8+.1-f;float q=dot(r,r);if(q<m1){m2=m1;m1=q;id=hws(vec3(c,29.));}else if(q<m2)m2=q;}return vec2(sqrt(m2)-sqrt(m1),id);}
float warp(vec2 q){return .45*sin(q.x*.11+sin(q.y*.07)*1.7)+.3*sin(q.y*.13-q.x*.05)+.12*sin((q.x+q.y)*.37)+.1*sin(q.x*1.1+q.y*.3)+.07*sin(q.y*1.7-q.x*.8);}
float bedU(vec3 p){float t=(p.y+warp(p.xz))*.95;return t+.4*sin(t*1.3);}
float bedT(float b){float h=fract(.6180339*b+.0137*b*b+.31);return h<.80?0.:1.;}
/* light off moving water gathers into bright lines that shift: two scales of a cell network moving through time */
float caus(vec3 p,float t){vec3 d;float f2;float f1=cell(vec3(p.x*1.2+p.y*.35,p.z*1.2-p.y*.25,t*.5),d,f2);float a=1.-smoothstep(0.,.07,f2-f1);
 f1=cell(vec3(p.x*2.1-p.y*.2+5.,p.z*2.1+p.y*.3,t*.7+3.),d,f2);return max(a,.6*(1.-smoothstep(0.,.08,f2-f1)));}
void main(){vec3 p=vP,n=normalize(vN);
 FW=${der ? 'max(length(fwidth(p)),vD*.0006)' : 'vD*.0022'};
 float hh=p.y-uSea,surf=clamp((hh-.7)/1.2,0.,1.);
 float u=bedU(p),bi=floor(u),bf=fract(u),ty=vM>.5?floor(vM-.5):bedT(bi);
 float O=length(vB),life=clamp(O*1.4,0.,1.),pao=1.,wet=0.;
 /* how far the sea reaches: all of the open face; inside, only near the water (the back of a cave is dry) */
 float reach=clamp(smoothstep(.72,.95,O)+vW*1.8,0.,1.);
 vec3 c,n0=n;float sdw=ty>3.5?1.:clamp(-vM,0.,1.);if(ty>3.5)ty=bedT(bi);
 if(ty<.5){ /* basalt: dark grey-brown, rusty where it weathers; its columns each a little different, the joints between them
    recessed (strongest on the upright faces, where they run up the wall); gas bubbles only in the bubbly tops of the flows */
  c=mix(vec3(.142,.137,.132),vec3(.235,.22,.2),hws(vec3(bi,3.,9.)))*(.82+.40*vn(p*vec3(.9,2.2,.9)));c=mix(c,vec3(.27,.215,.152),.5*smoothstep(.5,.85,vn(p*.6+5.)));
  if(vM<.5){vec2 jv=vor2(p.xz*1.6);float jw=pow(1.-abs(n.y),2.);c*=mix(1.,(.86+.26*jv.y)*mix(.6,1.,smoothstep(0.,.04,jv.x)),aa(8.)*jw);}
  vec3 d;float f2;float v1=cell(p*13.,d,f2);float ves=smoothstep(.5,.72,vn(p*vec3(.6,1.6,.6)+11.));c*=1.-.5*(1.-smoothstep(.07,.15,v1))*aa(13.)*ves;
 }else{ /* 31 Dec 2026: what lies between two flows, instead of yellow tuff and pink ignimbrite with a brick-red line, which stood in the black cliff like a painted sign. [S] A lava flow drags its own broken crust under it: a bed of
    clinker, fist-sized and smaller, brown to dull rust where air reached it hot (docs/research/SEA-CAVE-MOUTHS.md). The same browns as the loose beds of the cliff outside (rkCliff, 038) */
  /* and it is a rubble, not a pavement (the same day): pieces from a fist to a head lie here and there in small stuff and dust, no two alike, edges broken; before, one size of cell with a black joint round each and brick orange */
  vec3 w3=vec3(vn(p*3.3),vn(p*3.3+7.),vn(p*3.3+13.))-.5,q=p*vec3(4.1,5.4,4.1)+w3*1.3,q2=p*vec3(14.,18.,14.)+w3*2.,d,d2;float f2,g2;
  float e1=-cell(q,d,f2);e1+=f2;float e2=-cell(q2,d2,g2);e2+=g2;float k1=hws(floor(q+d)+9.1),k2=hws(floor(q2+d2)+3.7),big=smoothstep(.03,.17,e1+(vn(p*17.)-.5)*.14)*step(.42,k1);
  c=mix(vec3(.128,.118,.108),vec3(.176,.128,.102),smoothstep(.4,.8,vn(p*vec3(.35,.5,.35)+bi)));
  c*=mix((.58+.5*k2*aa(12.)+.2*(1.-aa(12.)))*(1.-.4*(1.-smoothstep(0.,.14,e2))*aa(14.)),.72+.62*fract(k1*7.3),big);c=mix(c,c*vec3(1.16,.98,.86),fract(k1*13.7)*.5*big);
  c*=.86+.28*vn(p*31.)*aa(31.);pao*=1.-.42*(1.-big)*smoothstep(.16,.0,e1)*aa(4.);
  vec3 t=mix((d2-n*dot(d2,n))*.5*aa(14.),(d-n*dot(d,n))*.62*aa(4.),big);n=normalize(n-t);
 }
 if(sdw<.999){
 if(vM<.5){float gr=smoothstep(0.,.025,bf)*smoothstep(1.,.975,bf);c*=mix(1.,mix(.75,1.,gr),aa(30.));}
 c*=.92+.16*vn(p*4.)*aa(4.)+.1*(vn(p*11.)-.5)*aa(11.);
 /* honeycomb and tafoni, in the tuff above the surf: hollows with steep walls and a shaded floor, thin lit ribs between them */
 if(ty>1.5){/* only a fallen block of tuff could still be this */float mask=smoothstep(.55,.8,vn(p*.4+3.))*surf;
  if(mask>.01){vec3 d1;float f2;vec3 qs=p*vec3(6.,7.5,6.)*(1.+.35*vn(p*.3));float f1=cell(qs,d1,f2);float rid=f2-f1,dv=hws(floor(qs+d1)+3.1),a=aa(7.)*mask*(.12+.88*dv*dv);
   float wl=smoothstep(0.,.06,rid)*(1.-smoothstep(.08,.22,rid));vec3 t=d1-n*dot(d1,n);n=normalize(n+normalize(t+vec3(1e-5))*.9*wl*a);
   pao=1.-.62*smoothstep(.06,.32,rid)*a;c=mix(c,min(c*1.2+.03,vec3(1.)),(1.-smoothstep(0.,.03,rid))*a*.8);}}
 /* rough at every scale: the normal bent by the slope of the noise */
 {float e=.05;vec3 q=p*2.6;float b0=vn(q),bx=vn(q+vec3(e,0,0)),by=vn(q+vec3(0,e,0)),bz=vn(q+vec3(0,0,e));vec3 gq=vec3(bx-b0,by-b0,bz-b0)/e;n=normalize(n-.12*aa(2.6)*(gq-n*dot(gq,n)));
  q=p*11.;b0=vn(q);gq=vec3(vn(q+vec3(e,0,0))-b0,vn(q+vec3(0,e,0))-b0,vn(q+vec3(0,0,e))-b0)/e;n=normalize(n-.06*aa(11.)*(gq-n*dot(gq,n)));
  q=p*29.+7.;b0=vn(q);gq=vec3(vn(q+vec3(e,0,0))-b0,vn(q+vec3(0,e,0))-b0,vn(q+vec3(0,0,e))-b0)/e;n=normalize(n-.045*aa(29.)*(gq-n*dot(gq,n)));}
 float st=vn(vec3((p.x+p.z)*1.1,p.y*.07,(p.x-p.z)*.5));c*=1.-.14*smoothstep(.62,.92,st)*(1.-abs(n.y));
 /* the bands of the shore, by height over the sea, only where the sea reaches; the living ones fade with the light into the cave */
 float rag=(vn(p*vec3(1.1,.3,1.1))-.5)*.7;
 wet=(1.-smoothstep(.9,1.6,hh+rag*.5))*reach;c=mix(c,c*vec3(.42,.43,.45),wet*.85);
 float low=(1.-smoothstep(.15,.5,hh+rag*.3))*reach;
 c=mix(c,vec3(.58,.38,.42),low*smoothstep(.35,.6,vn(p*2.3))*.75*life);
 c=mix(c,vec3(.24,.22,.10),low*smoothstep(.55,.75,vn(p*3.1+4.))*.8*smoothstep(.6,.9,life));
 float bar=smoothstep(.15,.3,hh+rag*.3)*(1.-smoothstep(.85,1.1,hh+rag*.4))*reach;
 c=mix(c,vec3(.66,.66,.62),bar*smoothstep(.7,.78,vn(p*26.))*aa(26.)*.85*(.5+.5*life));
 float blk=smoothstep(.8,1.,hh+rag)*(1.-smoothstep(1.8+.6*life,2.1+.6*life,hh+rag*1.2))*reach;
 c=mix(c,vec3(.075,.075,.07),blk*smoothstep(.1,.3,vn(p*2.7+1.))*.88*(.45+.55*life));
 float salt=smoothstep(1.8,2.1,hh)*(1.-smoothstep(2.6,3.4,hh))*reach;c=mix(c,min(c*1.16+.06,vec3(1.)),salt*.4*vn(p*3.5));
 float sunny=clamp((vB.y-.6)*3.,0.,1.)*smoothstep(.85,1.,O);
 float org=smoothstep(2.2,2.8,hh)*(1.-smoothstep(4.5,6.,hh))*sunny;
 c=mix(c,vec3(.86,.5,.13),org*(smoothstep(.58,.7,vn(p*19.))*aa(19.)+.35*smoothstep(.6,.8,vn(p*4.3)))*smoothstep(.4,.65,vn(p*.8+2.))*.9);
 float gry=smoothstep(4.,5.,hh)*sunny;c=mix(c,vec3(.74,.75,.69),gry*smoothstep(.6,.72,vn(p*17.+6.))*aa(17.)*smoothstep(.45,.7,vn(p*.9+4.))*.7);
 c=mix(c,vec3(.24,.30,.14),smoothstep(.6,.95,n.y)*smoothstep(.55,.8,vn(p*1.7+9.))*.55*(1.-wet)*sunny);
 /* grass over the headland: wherever the surface lies back enough to hold soil, above the shore bands and out in the open,
    the rock is under turf, as on every headland here; the edge where it gives way to bare rock is ragged, not a line */
 {float gk=smoothstep(.5,.82,n.y)*smoothstep(2.4,3.6,hh)*smoothstep(.8,.97,O)*(1.-wet)*step(vM,.5);gk=smoothstep(.28,.62,gk+(scgf(p.xz*.6)-.5)*.45);
  if(gk>.001){float dry=clamp(.16+uDry*.6+(scgf(p.xz*.12)-.5)*.35,0.,.72);
   vec3 gc=mix(mix(vec3(.17,.31,.09),vec3(.3,.4,.13),scgn(p.xz*.33)),mix(vec3(.35,.37,.2),vec3(.29,.29,.17),scgn(p.xz*.4)),dry);gc*=.82+.3*scgf(p.xz*1.1);
   c=mix(c,gc,gk);}}
 }
 if(sdw>.001){ /* the sand floor: black basalt sand like the beach before it, coarse, with green grains of olivine and bits of shell (it was gold-grey until 31 Dec 2026; the islands' yellow beaches were shipped in, docs/SHORE.md); darker and glossy where the swash
    has wet it, rippled across the run of the water, a line of drift weed where the highest waves stopped */
  vec2 wd=normalize(vB.xz+vec2(1e-4,0.));vec3 nS=n0,cs;float wS;
  cs=mix(vec3(.080,.077,.075),vec3(.106,.099,.092),vn(p*vec3(.7,0.,.7)))*(.86+.2*vn(p*vec3(1.3,0.,1.3)))*(.94+.08*vn(p*vec3(6.,0.,6.)));
  cs=mix(cs,vec3(.048,.046,.046),smoothstep(.5,.78,vn(p*61.))*aa(61.)*.6);cs=mix(cs,vec3(.20,.25,.12),smoothstep(.86,.92,vn(p*37.+9.))*aa(37.)*.5);
  cs=mix(cs,vec3(.50,.47,.42),smoothstep(.88,.93,vn(p*43.+5.))*aa(43.)*.4);
  float ph=dot(p.xz,wd)*78.+vn(p*vec3(3.,0.,3.))*6.,rp=smoothstep(.05,.4,vW)*aa(13.);
  nS=normalize(nS+vec3(wd.x,0.,wd.y)*cos(ph)*.28*rp);cs*=1.-.05*sin(ph)*rp;
  float dl=(1.-smoothstep(.0,.05,abs(vW-.16+(vn(p*1.3)-.5)*.08)))*smoothstep(.45,.65,vn(p*9.+2.));dl*=smoothstep(.55,.7,vn(p*vec3(23.,3.,31.)))*aa(27.);cs=mix(cs,vec3(.062,.05,.036),dl*.85);
  wS=smoothstep(.12,.45,vW+(vn(p*2.)-.5)*.25);cs=mix(cs,cs*vec3(.55,.53,.5),wS*.9);
  c=mix(c,cs,sdw);n=normalize(mix(n,nS,sdw));wet=mix(wet,wS,sdw);pao=mix(pao,1.,sdw);}
 /* light: the sky through the openings, light passed on from wall to wall, the sun where it
    gets in, light off the sunlit sand (dark basalt sand gives little back), blue-green light off the water; then the eye's own adjustment to the dark */
 vec3 Ld=O>1e-4?vB/O:vec3(0.,1.,0.);vec3 sky=max(uSkyCol*uSkyLevel,vec3(.80,.88,1.)*uAmb);float sw=uRkSun.w;
 vec3 E=sky*(O*(.4+.6*max(dot(n,Ld),0.))+.035);
 E+=sky*vec3(1.,.97,.93)*.3*sqrt(O)*(1.-O);
 float ndl=max(dot(n,uRkSun.xyz),0.)*sw*vS;E+=vec3(1.,.93,.8)*uSkyLevel*ndl*.95;
 E+=vec3(.55,.5,.45)*uSkyLevel*sw*O*.12*clamp(.3-.7*n.y,0.,1.);
 if(vW>.01){float ca=caus(p,uT)*aa(2.);E+=vec3(.32,.62,.64)*uSkyLevel*sw*vW*clamp(.2-.8*n.y,0.,1.)*(.3+1.6*ca)*.5;}
 E*=vAO*pao;vec3 col=c*E;
 vec3 V=normalize(uCam-p),H=normalize(V+uRkSun.xyz);col+=vec3(1.,.95,.85)*pow(max(dot(n,H),0.),40.)*wet*ndl*.6+sky*wet*O*.05*pow(1.-max(dot(n,V),0.),3.);
 /* the eye opens to what is dark; the sunlit sill keeps the light it has outside (it turned white, and met the beach along a line; 31 Dec 2026) */
 gl_FragColor=vec4(post(col*mix(uExp,1.,smoothstep(.1,.5,O)),vD),1.);}`);
  return SC112.prog; }
/* the shaft of sun through the skylight: added light, brightest at the top, motes drifting */
function scShaftProg112() { if (SC112.sprog) return SC112.sprog;
  SC112.sprog = mkProg(`attribute vec3 aPos;attribute float aA;uniform mat4 uVP;uniform vec3 uCam;varying float vA,vD;varying vec3 vP;void main(){vA=aA;vP=aPos;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;uniform vec3 uCol;uniform float uT,uFar;varying float vA,vD;varying vec3 vP;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec3 q=vP*vec3(7.,5.,7.)+vec3(0.,uT*.35,uT*.12);float m=step(.992,h3(floor(q)))*.9;float f=(1.-smoothstep(uFar*.5,uFar,vD))*smoothstep(1.,3.,vD);gl_FragColor=vec4(uCol*vA*(.82+m)*f,1.);}`);
  return SC112.sprog; }
function scShaftMesh112() { const s = sunDir(), day = clamp(skyDay(), 0, 1); if (s[1] < .12 || day < .15) return 0; const V = [];
  for (const c of TC112.caves) { const S = c.shaft; if (!S || c.closed) continue; const H = S.top - S.floor, ox = clamp(-s[0] / s[1] * H, -2.2, 2.2), oz = clamp(-s[2] / s[1] * H, -2.2, 2.2);
    for (const [w, a0, a1] of [[1, .025, .012], [.62, .05, .022], [.3, .06, .03]]) { const hx = S.hk * w + .05, hz = S.hs * w + .05, ax = c.dx ? hx : hz, az = c.dx ? hz : hx;
      const T = [[S.x - ax, S.top, S.z - az], [S.x + ax, S.top, S.z - az], [S.x + ax, S.top, S.z + az], [S.x - ax, S.top, S.z + az]], Bt = T.map(p => [p[0] + ox, S.floor + .05, p[2] + oz]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; V.push(...T[i], a0 * day, ...T[j], a0 * day, ...Bt[j], a1 * day, ...T[i], a0 * day, ...Bt[j], a1 * day, ...Bt[i], a1 * day); } }
    /* the pool of sun on the sand */
    const cx = S.x + ox, cz = S.z + oz, r = Math.max(S.hk, S.hs) + .4; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, b = (i + 1) / 14 * 6.2832; V.push(cx, S.floor + .06, cz, .1 * day, cx + Math.cos(a) * r, S.floor + .06, cz + Math.sin(a) * r * .8, 0, cx + Math.cos(b) * r, S.floor + .06, cz + Math.sin(b) * r * .8, 0); } }
  const arr = new Float32Array(V); if (!SC112.sbuf) SC112.sbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.sbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); return arr.length / 4; }

/* ---------- drawing: in the world, and in a vision of the island's other times ---------- */
/* the eye in the dark: a few steps into a cave it opens up (the photographs are exposed the same way), and closes again going out.
   About a second each way: the first, fast part of the eye's own adjustment */
function scExpo112() { const now = performance.now() / 1000, dt = Math.min(.25, Math.max(0, now - (SC112.et || now))); SC112.et = now; let inside = 0;
  for (const c of TC112.caves) { if (!c.sea || c.closed || c.kF === undefined) continue; const k = c.dx ? (camEx - c.mx) * c.dx : (camEz - c.mz) * c.dz, s = c.dx ? camEz - c.mz : camEx - c.mx;
    if (Math.abs(s) < 3.5 && camEy < c.g + 6 && k > c.kF - 1.5 && k < c.len + 1.5) inside = Math.max(inside, Math.min(1, Math.max(0, (k - c.kF + 1) / 3))); }
  const tgt = 1 + 1.3 * inside, e = SC112.ex || 1; SC112.ex = e + (tgt - e) * Math.min(1, dt * 1.6); return SC112.ex; }
function scDraw112(sk, amb, fn, ff, fc, vision) {
  if (!TC112.caves.some(c => c.sea && !c.closed)) return; scBuild112(); if (!SC112.parts.length) return;
  scMake112(ff); let any = false; for (const pt of SC112.parts) { pt.near = !!pt.rock && Math.hypot(pt.c.mx - camEx, pt.c.mz - camEz) < ff + 30; any = any || pt.near; } if (!any) return;
  const s0 = sunDir(), sl = Math.hypot(s0[0], s0[1], s0[2]) || 1, s = [s0[0] / sl, s0[1] / sl, s0[2] / sl];
  try { scSunTick112(s); } catch (e) { tcErr112('seasun', e); }
  const fog = vision ? tcFogU112 : setFogU, w = clamp((s[1] - .05) * 4, 0, 1) * clamp(skyDay() * 1.4, 0, 1), ex = scExpo112();
  { const pr = scProg112(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aAO, pr.a.aB, pr.a.aW, pr.a.aM, pr.a.aS);
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSea, SEA + .88); gl.uniform1f(pr.u.uExp, ex); if (pr.u.uDry) gl.uniform1f(pr.u.uDry, typeof g119Dry === 'function' ? g119Dry() : 0);
    gl.uniform1f(pr.u.uT, (performance.now() / 1000) % 1000); gl.uniform4f(pr.u.uRkSun, s[0], s[1], s[2], w); fog(pr, fn, ff, fc); gl.disable(gl.CULL_FACE);
    for (const pt of SC112.parts) { if (!pt.near || !pt.vis) continue; gl.bindBuffer(gl.ARRAY_BUFFER, pt.rock);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(pr.a.aAO, 1, gl.FLOAT, false, 48, 24);
      gl.vertexAttribPointer(pr.a.aB, 3, gl.FLOAT, false, 48, 28); gl.vertexAttribPointer(pr.a.aW, 1, gl.FLOAT, false, 48, 40); gl.vertexAttribPointer(pr.a.aM, 1, gl.FLOAT, false, 48, 44);
      gl.bindBuffer(gl.ARRAY_BUFFER, pt.sbuf); gl.vertexAttribPointer(pr.a.aS, 1, gl.FLOAT, false, 4, 0); gl.drawArrays(gl.TRIANGLES, 0, pt.rockN); } }
  { const pr = hsProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aE);
    { const uw = gl.getUniformLocation(pr.p, 'uTmV'); if (uw) gl.uniform1f(uw, (performance.now() / 1000) % 1000); }
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl * ex); gl.uniform1f(pr.u.uAmb, amb * ex); gl.uniform1f(pr.u.uSunF, 1); gl.uniform1f(pr.u.uGlow, 0); fog(pr, fn, ff, fc);
    for (const pt of SC112.parts) { if (!pt.near || !pt.propN) continue; gl.bindBuffer(gl.ARRAY_BUFFER, pt.prop);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(pr.a.aE, 1, gl.FLOAT, false, 40, 36);
      gl.drawArrays(gl.TRIANGLES, 0, !vision && CAVE_WATCH.site()===pt.c && phOn() ? pt.propN : pt.baseN); } }
  gl.enable(gl.CULL_FACE);
  { const n = scShaftMesh112(); if (n) { const pr = scShaftProg112(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aA); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.sbuf);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(pr.a.aA, 1, gl.FLOAT, false, 16, 12); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz);
      gl.uniform3f(pr.u.uCol, Math.min(1.5, ex), .9 * Math.min(1.5, ex), .72 * Math.min(1.5, ex)); gl.uniform1f(pr.u.uT, performance.now() / 1000 % 1000); gl.uniform1f(pr.u.uFar, ff);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, n); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); } }
}
{ const old = drawHouses; drawHouses = function (sk, amb, fogNear, fogFar, fogCol) { const r = old.apply(this, arguments); try { if (!TC112.vis) scDraw112(sk, amb, fogNear, fogFar, fogCol, false); } catch (e) { tcErr112('seadraw', e); } return r; }; }

/* ---------- the sea in the gully ---------- */
/* the swell: a wave every 9.5 s, in groups (every fifth or sixth the big one); in the gully each runs in as a bore at about
   sqrt(g x depth) plus its own height, slams into the head, throws spray and drains back */
function scSurge112(c, t) { const g = c.gul, L = g.k1 - g.k0, T = 9.5, tt = t + tcHash112(c.x, c.z, 9) * T, n = Math.floor(tt / T), tr = tt - n * T;
  const env = Math.pow(.5 + .5 * Math.sin(n * 1.047 + c.x), 2), A = .16 + .56 * env * (.7 + .6 * tcHash112(n, c.x, 5)), v = 2.6 + 2.2 * A, tHit = L / v;
  return { L, n, A, front: Math.min(L, tr * v), th: tr - tHit }; }
function scWaterProg112() { if (SC112.wprog) return SC112.wprog;
  SC112.wprog = mkProg(`attribute vec3 aPos;attribute vec3 aF;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vF,vP;varying float vD;void main(){vF=aF;vP=aPos;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uT,uCaveSunStrength;varying vec3 vF,vP;varying float vD;${FOGF}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float foam=vF.x,eta=vF.y,al=vF.z;vec2 q=vec2(al*2.2,vP.x*3.1+vP.z*3.1);
 float str=smoothstep(.35,.75,n2(q*vec2(1.,1.3)+vec2(uT*.3,0.))*.6+n2(q*3.+vec2(0.,uT*.5))*.4);
 float fo=clamp(foam*(.45+.75*str),0.,1.);
 vec3 lv=max(uSkyCol*uSkyLevel,vec3(.8,.88,1.)*uAmb);vec3 wc=vec3(.10,.30,.31)*(.35+.65*lv)+vec3(.05,.12,.1)*uCaveSunStrength;vec3 fc=vec3(.93,.95,.95)*(.3+.7*lv)*(.85+.15*uCaveSunStrength);
 float a=clamp(fo*.95+clamp(eta/.12,0.,1.)*.5,0.,1.);if(a<.01)discard;gl_FragColor=vec4(post(mix(wc,fc,fo),vD),a);}`);
  return SC112.wprog; }
function scSprayProg112() { if (SC112.fprog) return SC112.fprog;
  SC112.fprog = mkProg(`attribute vec4 aP;attribute float aA;uniform mat4 uVP;uniform float uPx;varying float vA;void main(){vec4 q=uVP*vec4(aP.xyz,1.);gl_Position=q;gl_PointSize=clamp(aP.w*uPx/max(q.w,.1),1.,90.);vA=aA;}`,
`precision mediump float;uniform vec3 uCol;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;float a=(1.-r)*vA;if(a<=.004)discard;gl_FragColor=vec4(uCol,a);}`);
  return SC112.fprog; }
/* the boom of a big wave sealing the head of the gully: a low thud more felt than heard, the crash, then the hiss of the spray */
function scBoom112(dist, A, big) { if (!AC || !master || !(S.volume > 0)) return; const v = Math.min(.5, A * .75 / (1 + dist / 7)); if (v < .008) return;
  try { const t = AC.currentTime;
    if (big) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(29, t + .6);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.exponentialRampToValueAtTime(.0008, t + 1.4); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.5); }
    if (noiseBuffer) { const n1 = AC.createBufferSource(), f1 = AC.createBiquadFilter(), g1 = AC.createGain(); n1.buffer = noiseBuffer; f1.type = 'lowpass'; f1.frequency.value = big ? 300 : 700;
      g1.gain.setValueAtTime(0, t); g1.gain.linearRampToValueAtTime(v * (big ? .9 : .5), t + .03); g1.gain.exponentialRampToValueAtTime(.0008, t + (big ? 1 : .7)); n1.connect(f1); f1.connect(g1); g1.connect(master); n1.start(t); n1.stop(t + 1.1);
      const n2 = AC.createBufferSource(), f2 = AC.createBiquadFilter(), g2 = AC.createGain(); n2.buffer = noiseBuffer; f2.type = 'highpass'; f2.frequency.value = 2400;
      g2.gain.setValueAtTime(0, t + .05); g2.gain.linearRampToValueAtTime(v * .35, t + .25); g2.gain.exponentialRampToValueAtTime(.0008, t + 2.2); n2.connect(f2); f2.connect(g2); g2.connect(master); n2.start(t + .05); n2.stop(t + 2.4); } }
  catch (e) { tcErr112('boom', e); } }
/* the sea in the gully stands where the island's tide has it ([TIDE v1.12.5]) */
const scTide112 = () => { try { return typeof tideOff1125 === 'function' ? tideOff1125() : 0; } catch (_) { return 0; } };
function scHit112(c, A, dist) { if (A < .26) return; const g = c.gul, head = scW112(c, g.k1 - .2, g.s, SEA + .95 + scTide112()), roofed = g.k1 > (c.kF || 0) - .5, top = roofed ? c.g + 3.2 : 1e9;
  const N = Math.round(24 + 170 * (A - .26)); for (let i = 0; i < N; i++) { const ang = Math.random() * 6.2832, sp = .3 + Math.random() * 1.5;
    SC112.fx.push({ x: head[0] + (Math.random() - .5) * .7, y: head[1], z: head[2] + (Math.random() - .5) * .7, vx: Math.cos(ang) * sp - c.dx * Math.random() * 1.2, vy: 1.6 + Math.random() * 7 * A, vz: Math.sin(ang) * sp - c.dz * Math.random() * 1.2, t: 0, life: .8 + Math.random() * 1.1, s: .1 + Math.random() * .3, top }); }
  scBoom112(dist, A, A > .45); }
// A second, lower crest peels off the wall on the same clock as the boom.
// Reuse row storage and the triangle stream across all nearby gullies.
const scRows112 = new Float32Array(24);
let scStream112 = new Float32Array(36*64);
function scRow112(c, surge, tide, a, i) {
  const g=c.gul, behind=surge.front-a, t=surge.th;
  let eta=0, foam=0;
  if (behind>=-1e-6) {
    if (t<0) {
      eta=surge.A*(.55+.45*Math.exp(-behind/1.5));
      foam=Math.max(Math.exp(-behind/.45),.45*Math.exp(-behind/3));
    } else {
      const wake=behind-2.35*t, crest=Math.max(0,1-Math.abs(wake)/1.1);
      const drain=Math.exp(-t/1.6);
      eta=surge.A*drain*(.35+.65*a/surge.L+.47*crest*crest*Math.min(1,t*4));
      foam=Math.exp(-t/2.4)*(.23+.47*crest+.23*Math.max(0,1-Math.abs(wake+.9)/1.8));
    }
  }
  for(let j=0;j<2;j++) {
    const s=g.s+(j?.47:-.47), k=g.k0+a;
    scRows112[i++]=c.mx+c.dx*k+(c.dx?0:s);
    scRows112[i++]=SEA+.93+tide+eta;
    scRows112[i++]=c.mz+c.dz*k+(c.dx?s:0);
    scRows112[i++]=foam; scRows112[i++]=eta; scRows112[i++]=a;
  }
}
function scVertex112(dst,src) {for(let j=0;j<6;j++)scStream112[dst+j]=scRows112[src+j];}
/* drawn after the island's water, so the foam and spray sit on it rather than under it */
function scLate112(sk, amb, fn, ff, fc) { const now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - (SC112.lt || now))); SC112.lt = now;
  const lv = sk.lvl, sunW = clamp(skyDay() * 1.3, 0, 1); let used = 0;
  const tdo = scTide112();
  for (const c of TC112.caves) { if (!c.gul || c.closed) continue; const dist = Math.hypot(c.mx - camEx, c.mz - camEz); if (dist > 80) continue;
    const S2 = scSurge112(c, now), g = c.gul; if (S2.th >= 0 && c.hitN !== S2.n) { c.hitN = S2.n; scHit112(c, S2.A, Math.hypot(c.mx - P.x, c.mz - P.z)); }
    if(!(S2.L>0))continue;
    const needed=used+36*Math.ceil(S2.L*4);
    if(needed>scStream112.length){const next=new Float32Array(needed*2);next.set(scStream112);scStream112=next;}
    let prev=0;
    scRow112(c,S2,tdo,0,prev);
    for(let a=.25;a<=S2.L+1e-6;a+=.25){
      const cur=12-prev;
      scRow112(c,S2,tdo,a,cur);
      scVertex112(used,prev);scVertex112(used+6,prev+6);scVertex112(used+12,cur+6);
      scVertex112(used+18,prev);scVertex112(used+24,cur+6);scVertex112(used+30,cur);
      used+=36;prev=cur;
    }
  }
  if (used) { const pr = scWaterProg112(), arr = scStream112; if (!SC112.wbuf) SC112.wbuf = gl.createBuffer(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aF); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.wbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(pr.a.aF, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, lv); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uT, now % 1000); gl.uniform1f(pr.u.uCaveSunStrength, sunW); setFogU(pr, fn, ff, fc);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, used / 6); }
  /* spray: thrown up, slowed by the air, falling back; what reaches the roof splashes off it */
  const F = SC112.fx; for (const f of F) { f.t += dt; f.vy -= 9.8 * dt; const dr = Math.pow(.35, dt); f.vx *= dr; f.vz *= dr; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.y > f.top) { f.y = f.top; f.vy = -Math.abs(f.vy) * .25; } f.s += dt * .25; }
  let live=0; for(const f of F)if(f.t<f.life && f.y>SEA+.7+tdo)F[live++]=f; F.length=live;
  if (SC112.fx.length) { const pr = scSprayProg112(), A = []; for (const f of SC112.fx) A.push(f.x, f.y, f.z, f.s, Math.min(1, (1 - f.t / f.life) * 1.6) * .55);
    const arr = new Float32Array(A); if (!SC112.fbuf) SC112.fbuf = gl.createBuffer(); gl.useProgram(pr.p); enableAttrs(pr.a.aP, pr.a.aA); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.fbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(pr.a.aP, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(pr.a.aA, 1, gl.FLOAT, false, 20, 16); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform1f(pr.u.uPx, gl.drawingBufferHeight * .75);
    const k = .35 + .65 * Math.max(lv, amb); gl.uniform3f(pr.u.uCol, .92 * k, .95 * k, .96 * k);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, arr.length / 5); }
  gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
{ const old = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) { const now = performance.now();
    if (!TC112.vis && !IN.on && sk && now - SC112.lateT > 4) { SC112.lateT = now; try { scLate112(sk, amb, fogNear, fogFar, fogCol); } catch (e) { tcErr112('sealate', e); } }
    return old.apply(this, arguments); }; }

/* ---------- life in and round the caves (the sea's own creatures, [SEA v119]) ---------- */
/* under a roof the sea's creatures stand on the cave floor, not on the cliff top over it */
if (typeof sea119Bed === 'function') { const old = sea119Bed; sea119Bed = function (x, z) { if (TC112.floorAt.size) { const f = TC112.floorAt.get(Math.floor(x) + Math.floor(z) * SX); if (f !== undefined) return f; } return old(x, z); }; }
/* the crabs are drawn and moved by 054l (rock crabs); a seal startled inside a cave humps out along it to the mouth, not
   through the rock; out of it, the sea's own code takes it to the water */
if (typeof sea119Live === 'function') { const old = sea119Live; sea119Live = function (dt) { const A = SEA119.agents || [];
    for (const a of A) { if (!a.cave112 || a.type !== 'seal') continue; const inC = TC112.floorAt.has(Math.floor(a.x) + Math.floor(a.z) * SX);
      if (a.st === 'flee' && inC) a.st = 'cflee';
      if (a.st === 'cflee') { if (!inC) { a.st = 'flee'; continue; } const st = (dt || 0) * 1.3; a.yaw = Math.atan2(a.cdir[0], a.cdir[1]); a.x += a.cdir[0] * st; a.z += a.cdir[1] * st; a.y = sea119Bed(a.x, a.z); a.f = 1.4; a.am = 1; a.t = (a.t || 0) + (dt || 0); } }
    return old.apply(this, arguments); }; }
function scLife112() { const A = SEA119.agents; if (!A) return; const era = sea119Era(); let sd = ((SEED | 0) ^ 0xc4ab) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  for (let i = A.length - 1; i >= 0; i--) if (A[i].cave112) A.splice(i, 1);
  const caves = TC112.caves.filter(c => c.sea && !c.river && !c.closed && c.kF !== undefined); /* the river head's cave (055ze) is fresh water: no crabs or seals */
  for (const c of caves) { const n = 3 + Math.floor(R() * 3);
    for (let i = 0, tries = 0; i < n && tries < 30; tries++) { const k = c.kF - 2.5 + R() * 4, s = (R() < .5 ? -1 : 1) * (.8 + R() * 2.8), p = scW112(c, k, s, 0), y = sea119Bed(p[0], p[2]);
      if (y < SEA + .95 || y > c.g + 1.5) continue; const red = R() < .12; A.push(sea119Agent(red ? 'crabR' : 'crab', p[0], y, p[2], { home: [p[0], p[2]], scale: red ? 1.25 + R() * .25 : .85 + R() * .35, still: 1, red, cave112: 1 })); i++; } }
  /* the seals: in the Originals' time they lie on the open beaches; once the colony hunts them, the few left haul out in a sea
     cave (as the species does now, wherever it is persecuted); in the heir's time there are none */
  if (era === 1) { const cv = caves.filter(c => c.len - c.kF >= 4).sort((a, b) => (b.len - b.kF) - (a.len - a.kF))[0];
    if (cv) { for (let i = A.length - 1; i >= 0; i--) if (A[i].type === 'seal') A.splice(i, 1);
      for (let i = 0; i < 2 + Math.floor(R() * 2); i++) { const k = cv.kF + 1.3 + i * 1.5, s = i % 2 ? .6 : -.6, p = scW112(cv, k, s, 0);
        A.push(sea119Agent('seal', p[0], sea119Bed(p[0], p[2]), p[2], { home: [p[0], p[2]], scale: 2.1 + R() * .4, f: .25, am: .4, st: 'haul', yaw: Math.atan2(-cv.dx, -cv.dz) + (R() - .5) * .6, cdir: [-cv.dx, -cv.dz], cave112: 1 })); } } } }
if (typeof sea119Spawn === 'function') { const old = sea119Spawn; sea119Spawn = function () { const r = old.apply(this, arguments); try { scLife112(); } catch (e) { tcErr112('life', e); } return r; }; }
/* Standing up out of a swim onto an underwater step. A swimmer floats with the feet about 1.5 m under the surface, and
   swimming has no step-up, so wherever the sea floor rises by a block from 2 m deep to 1 m (the shelf under a cave's
   mouth, and any gently shelving shore) a swimmer pushing at it stopped dead: the climb-out (sc3Tick, 041) only takes
   ledges above the water. Pushing into a step whose top is still under water and at most .9 m above your feet, you put
   your feet down and stand on it, and wade on. */
if (typeof sc3Tick === 'function') { const old = sc3Tick; sc3Tick = function (dt) { try {
      if (running && !inMenu && !SC3.on && typeof SW119 !== 'undefined' && SW119.swim && !P.flying) { const [kx, kz] = kbMove(), ix = inp.mx + kx, iz = inp.mz + kz;
        if (Math.hypot(ix, iz) >= .4) { const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw); let dx = -sy * iz + cy * ix, dz = -cy * iz - sy * ix; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
          const ax = Math.floor(P.x + dx * (P.hw + .45)), az = Math.floor(P.z + dz * (P.hw + .45)), fy = Math.floor(P.y + .05), top = fy + 1;
          if (solidAt(ax, fy, az) && !solidAt(ax, top, az) && !solidAt(ax, top + 1, az) && world[IDX(ax, top, az)] === WATER && top - P.y > 0 && top - P.y <= .9) {
            SC3.step112 = (SC3.step112 || 0) + dt;
            if (SC3.step112 > .15) { const bx = ax + .5 - dx * .2, bz = az + .5 - dz * .2; SC3.step112 = 0;
              if (!coll(bx, top + .02, bz, P.hw, P.h)) { SC3.on = { t: 0, dur: .45, a: [P.x, P.y, P.z], b: [bx, top + .02, bz] }; SC3.push = 0; return; } } }
          else SC3.step112 = 0; } } } catch (e) { tcErr112('step', e); }
    return old.apply(this, arguments); }; }
