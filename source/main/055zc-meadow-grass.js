/* ===================== [MEADOW GRASS v1.13.1] =====================
   "Make the little grass triangles and flowers more realistic, it's off-putting how 2d they look ... either animate them
   to be prettier or take them out". The triangles were the first grass in the game: each blade one flat triangle, each
   flower six flat triangles lying on the ground, all in one flat colour. They are gone (the chunk builder in 000 no
   longer makes them). In their place, over open grass everywhere on the island:
   - grass tufts made of real blades: 20 to 34 thin, tapering, curving blades per tuft, each with its own length, lean and
     colour, dark at the base where the tuft shades itself and lighter to the tip, a share of them dry straw, and on some
     tufts seed stalks with their heads. Same olive palette as the grass ground (038), so they sit in it instead of on it.
   - wildflowers: the island flowers of the grass edges (031): white daisies, yellow and violet heads on stems, petals
     and centres, with their leaves at the foot.
   Both sway in the wind and part when you walk through them, like the rest of the plants. The grass-edge tufts get the
   same finer blades. They are kept in the grass-edge cells and drawn within about 46 m (32 m on Balanced, none on
   Performance), so the cost is a few hundred small instanced meshes near you. */
const MEAD113 = { on: true, n: 0, err: null };

function meadTuft113(s, v, edge, lite) {
  const n = lite ? 11 + v * 2 : edge ? 16 + v * 3 : 18 + v * 4, dry = [.18, .3, .12, .24][v];
  for (let i = 0; i < n; i++) {
    const h = k => hash81(i, v + (edge ? 11 : 0), 1300 + k), a = i * 2.39996 + v * .7, r = .012 + .09 * h(1) * h(1);
    const lean = .12 + .62 * h(2) * (i % 4 === 0 ? 1.3 : 1), len = (.2 + .36 * h(3)) * (1 - .35 * (r / .1)), straw = h(4) < dry;
    const tip = straw ? mix82([.72, .66, .42], [.84, .76, .5], h(5)) : mix82([.58, .66, .3], [.72, .76, .38], h(5));
    const mid = straw ? mix82([.58, .55, .34], tip, .3) : mix82([.4, .52, .19], [.48, .58, .23], h(6));
    const base = [.24, .31, .11];
    blade82(s, { p: [Math.cos(a) * r, 0, Math.sin(a) * r], d: nrm82([Math.cos(a) * lean, 1, Math.sin(a) * lean]), len, w: (.013 + .01 * h(7)) * (lite ? 1.25 : 1), seg: lite ? 3 : 4, droop: .15 + .45 * h(8) * lean,
      roll: (h(9) - .5) * 1.1, upN: 1.1, cf: t => t < .45 ? mix82(base, mid, t / .45) : mix82(mid, tip, (t - .45) / .55) });
  }
  /* seed stalks: a fine stem standing above the leaves with a narrow head of spikelets, straw-coloured when ripe */
  const heads = lite ? (v === 2 ? 1 : 0) : edge ? (v === 2 ? 2 : 0) : [0, 2, 3, 1][v];
  for (let i = 0; i < heads; i++) {
    const h = k => hash81(i, v, 1400 + k), a = i * 2.6 + v, hx = Math.cos(a) * .05, hz = Math.sin(a) * .05, ht = .42 + .2 * h(1);
    const d = nrm82([hx * 2.2, 1, hz * 2.2]), ripe = h(2) < .6, hc = ripe ? [.66, .58, .36] : [.42, .48, .24];
    blade82(s, { p: [hx * .2, 0, hz * .2], d, len: ht, w: .0035, seg: 3, droop: .06, c0: [.24, .3, .12], c1: ripe ? [.62, .56, .36] : [.42, .5, .22] });
    const top = [hx * .2 + d[0] * ht, d[1] * ht - .06 * ht, hz * .2 + d[2] * ht];
    for (let k = 0; k < 5; k++) { const t = k / 4, sa = k * 2.4 + h(3) * 6;
      blade82(s, { p: [top[0] - d[0] * .07 * t, top[1] - .07 * t, top[2] - d[2] * .07 * t], d: nrm82([Math.cos(sa) * .5 + d[0], .9, Math.sin(sa) * .5 + d[2]]), len: .03 - .01 * t, w: .009, seg: 2, shape: 'leaf', upN: .9, c0: hc.map(c => c * .85), c1: hc }); }
  }
}

/* a wildflower clump: a rosette of leaves at the foot and a few heads on short, slightly bowed stems, held just above the
   grass the way meadow flowers are, not on tall pins. White daisy, yellow and violet, as on the grass edges. */
const MEADPET113 = [[.96, .95, .9], [.98, .8, .22], [.62, .45, .86]], MEADEYE113 = [[.95, .74, .16], [.86, .5, .12], [.98, .9, .55]];
function meadFlower113(s, v, lite) {
  for (let i = 0; i < (lite ? 6 : 10); i++) { const h = k => hash81(i, v, 1600 + k), a = i * 2.39996 + v, r = .015 + .05 * h(1);
    blade82(s, { p: [Math.cos(a) * r, 0, Math.sin(a) * r], d: nrm82([Math.cos(a) * .9, .8, Math.sin(a) * .9]), len: .09 + .08 * h(2), w: .022 + .012 * h(3), seg: 3, shape: 'leaf', droop: .35, upN: 1, c0: [.2, .3, .11], c1: [.38, .5, .2] }); }
  const heads = lite ? 2 + v : 3 + v, pc = MEADPET113[v];
  for (let i = 0; i < heads; i++) { const h = k => hash81(i, v, 1700 + k), a = i * 2.39996 + v * 1.3, r = .03 + .08 * h(1), ht = .12 + .12 * h(2), hx = Math.cos(a) * r, hz = Math.sin(a) * r;
    const d = nrm82([hx * 1.4 / ht, 1, hz * 1.4 / ht]);
    blade82(s, { p: [hx * .3, 0, hz * .3], d, len: ht, w: .006, seg: 3, droop: .04, c0: [.24, .34, .13], c1: [.36, .48, .2] });
    const cx = hx * .3 + d[0] * ht, cy = d[1] * ht - .04 * ht, cz = hz * .3 + d[2] * ht, np = v === 0 ? (lite ? 9 : 12) : (lite ? 6 : 7);
    /* the head faces up and a little out, toward the light */
    for (let k = 0; k < np; k++) { const b = k / np * 6.2832 + h(3) * 3, sh = .9 + .16 * hash81(i, k, 1800 + v);
      blade82(s, { p: [cx, cy, cz], d: nrm82([Math.cos(b), .25 + .1 * d[0], Math.sin(b)]), len: v === 0 ? .036 : .032, w: v === 0 ? .011 : .02, seg: 2, shape: 'leaf', droop: .12, upN: 1.4, c0: pc.map(c => c * sh * .88), c1: pc.map(c => Math.min(1, c * sh * 1.05)) }); }
    lump82(s, { x: cx, y: cy + .004, z: cz, rx: v === 0 ? .011 : .01, ry: .007, rz: v === 0 ? .011 : .01, seg: 6, ring: 3, col: () => MEADEYE113[v] }); }
}

/* the creeping mats on the grass edges were big flat lime ovals: now low cushions of many small leaves, olive like the grass */
function meadMat113(s) {
  for (let i = 0; i < 4; i++) { const a = i * 1.9, r = i ? .13 : 0; lump82(s, { x: Math.cos(a) * r, y: .015, z: Math.sin(a) * r, rx: .13, ry: .035, rz: .11, seg: 8, ring: 4, rough: .4, seed: i * 3, flat: .2,
    col: (q, n) => { const k = vn82(q[0] * 14 + i, q[1] * 14, q[2] * 14); return mix82([.13, .2, .07], [.27, .36, .13], Math.max(0, n[1]) * .4 + k * .6); } }); }
  for (let i = 0; i < 40; i++) { const h = k => hash81(i, 7, 1900 + k), a = i * 2.39996, r = .04 + .24 * Math.sqrt(h(1));
    blade82(s, { p: [Math.cos(a) * r, .02 + .03 * h(3), Math.sin(a) * r], d: nrm82([Math.cos(a + h(4) - .5), .5 + .3 * h(5), Math.sin(a + h(4) - .5)]), len: .04 + .04 * h(2), w: .018 + .01 * h(6), seg: 2, shape: 'leaf', droop: .2, upN: 1,
      c0: [.2, .29, .1], c1: mix82([.32, .42, .16], [.44, .5, .22], h(7)) }); }
}

function meadDefs113() {
  const push = [.3, .7, .5, .35];
  if (!IB82.M.edgeg116m0) for (let v = 0; v < 4; v++) ib82Def('edgeg116m' + v, s => meadTuft113(s, v, false), { sway: .12, H: .55, yaw: true, push });
  if (!IB82.M.edgef116m0) for (let v = 0; v < 3; v++) ib82Def('edgef116m' + v, s => meadFlower113(s, v), { sway: .12, H: .3, yaw: true, push });
  /* the edge tufts get the same finer blades (their mesh is built the first time it is drawn) */
  for (let v = 0; v < 3; v++) { const M = IB82.M['edgeg116' + v]; if (M && !M.buf) M.build = s => meadTuft113(s, v, true); const F = IB82.M['edgef116' + v]; if (F && !F.buf) F.build = s => meadFlower113(s, v); }
  { const M = IB82.M.edgem116; if (M && !M.buf) M.build = meadMat113; }
  /* the village scatter (012) used the same kind of tuft and pin flowers: same new meshes */
  for (let v = 0; v < 3; v++) { const T = IB82.M['tuft82' + v]; if (T && !T.buf) T.build = s => meadTuft113(s, v + 1, false, true); const F = IB82.M['flw82' + v]; if (F && !F.buf) F.build = s => meadFlower113(s, v, true); }
}

/* scatter over open grass: added into the grass-edge cells each time they are rebuilt */
if (typeof l116EdgeBuild === 'function') { const old = l116EdgeBuild; l116EdgeBuild = function () {
  const r = old.apply(this, arguments);
  if (!MEAD113.on) return r;
  try {
    meadDefs113();
    MEAD113.n = 0; const q = S.quality ?? 1, dens = q >= 2 ? .2 : .12;
    const put = (x, z, m, sc) => { let y = null; try { y = terrainPoint111(x, z); } catch (_) {} if (y == null) y = groundY(Math.floor(x), Math.floor(z)) + 1; const k = (x >> 4) + ',' + (z >> 4);
      let c = EDGE116.cells.get(k); if (!c) { c = { x: (Math.floor(x / 16) + .5) * 16, z: (Math.floor(z / 16) + .5) * 16, y, it: [] }; EDGE116.cells.set(k, c); } c.it.push([m, x, y - .02, z, sc]); EDGE116.n++; MEAD113.n++; };
    /* the village already has its own scatter (012) out to 95 m: the meadow starts beyond it */
    let vc = null; try { vc = valeCentre82(); } catch (_) {}
    for (let z = 2; z < SZ - 2; z++) for (let x = 2; x < SX - 2; x++) {
      const h0 = hash81(x, z, 1500); if (h0 > dens) continue;
      if (vc && Math.hypot(x + .5 - vc.x, z + .5 - vc.z) < 88) continue;
      const g = groundY(x, z); if (g < SEA + 1 || world[IDX(x, g, z)] !== GRASS || get(x, g + 1, z)) continue;
      if (typeof roadG !== 'undefined' && roadG[x + z * SX]) continue;
      if (typeof lotAt !== 'undefined' && lotAt[x + z * SX] > 0) continue;
      /* not on steep ground, where the tuft would hang off the slope */
      if (Math.abs(groundY(x + 1, z) - g) > 1 || Math.abs(groundY(x, z + 1) - g) > 1) continue;
      const h = k => hash81(x * 3 + k, z * 7, 1510 + k), fx = x + .15 + .7 * h(1), fz = z + .15 + .7 * h(2);
      /* flowers come in patches, not evenly: a slow noise picks where they grow */
      const patch = hash81(x >> 3, z >> 3, 1520), flw = h(3) < (patch > .6 ? .45 : .08);
      put(fx, fz, flw ? 'edgef116m' + Math.floor(h(4) * 3) : 'edgeg116m' + Math.floor(h(5) * 4), flw ? .8 + .4 * h(6) : .75 + .55 * h(6));
      /* tufts often grow in twos and threes */
      if (!flw && h(7) < .35) put(fx + (h(8) - .5) * .6, fz + (h(9) - .5) * .6, 'edgeg116m' + Math.floor(h(10) * 4), .6 + .4 * h(11));
    }
  } catch (err) { MEAD113.err = String(err && err.message || err); }
  return r; }; }
try { meadDefs113(); } catch (err) { MEAD113.err = String(err && err.message || err); }
window.__mead113 = { n: () => MEAD113.n, err: () => MEAD113.err, on: () => MEAD113.on };
/* ===================== [MEADOW GRASS v1.13.1] END ===================== */
